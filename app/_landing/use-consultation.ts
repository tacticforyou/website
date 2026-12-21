"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RequestCopy } from "./project-request-copy";

type MiniApp = {
  initData: string;
  ready(): void;
  expand(): void;
  close(): void;
  BackButton?: {
    show(): void;
    hide(): void;
    onClick(callback: () => void): void;
    offClick(callback: () => void): void;
  };
};
declare global {
  interface Window {
    Telegram?: { WebApp?: MiniApp };
    Bale?: { WebApp?: MiniApp };
    tacticMiniAppReady?: Promise<void>;
  }
}
export type FormAnswer = { option_ids?: string[]; text_value?: string };
export type Journey = {
  id: string;
  platform: string;
  form_step: number;
  form_state: string;
  form_locale: string;
  form_version: string;
  origin: string;
  revision: number;
  answers: Record<string, FormAnswer>;
  contact_name: string;
  contact_phone: string;
  contact_email: string;
};
export type ConsultationResult = {
  token?: string;
  request: Journey;
  copy: RequestCopy;
  limits: {
    services?: number;
    description: number;
    name: number;
    email: number;
    phone_min: number;
    phone_max: number;
  };
};
export function useConsultation(
  locale: "fa" | "en",
  open: boolean,
  onRestore: (saved: ConsultationResult) => void,
) {
  const [view, setView] = useState<ConsultationResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const token = useRef("");
  const platform = useRef("website");
  const pending = useRef<{ key: string; id: string } | null>(null);
  const generation = useRef(0);
  const activeGeneration = useRef<number | null>(null);
  const queuedReload = useRef<(() => Promise<void>) | null>(null);
  const app = useRef<MiniApp | null>(null);

  // Keep session traffic serialized. A write may already have reached the Hub
  // when the dialog closes. Only the latest opening needs a fresh read.
  const finish = useCallback(() => {
    activeGeneration.current = null;
    const resume = queuedReload.current;
    queuedReload.current = null;
    if (resume) void resume();
    else setBusy(false);
  }, []);

  const call = useCallback(
    async (action: string, body?: unknown): Promise<ConsultationResult> => {
      const response = await fetch(
        `/api/consultation/${action}?platform=${platform.current}`,
        {
          method: body === undefined ? "GET" : "POST",
          cache: "no-store",
          ...(action === "session" || action === "sessions"
            ? { signal: AbortSignal.timeout(12000) }
            : {}),
          headers: {
            "Content-Type": "application/json",
            "X-Consultation-Session": token.current,
          },
          body: body === undefined ? undefined : JSON.stringify(body),
        },
      );
      const result = await response.json();
      if (!response.ok)
        throw new Error(
          typeof result.error === "string"
            ? result.error
            : "consultation_unavailable",
        );
      if (result.request?.platform !== platform.current)
        throw new Error("identity_mismatch");
      if (
        result.request?.form_locale !== locale ||
        result.request?.origin !== window.location.origin
      )
        throw new Error("session_locale_mismatch");
      if (result.token) {
        token.current = result.token;
        try {
          sessionStorage.setItem(
            `tactic-consultation:${platform.current}`,
            result.token,
          );
        } catch {
          /* The same-origin cookie is also supported. */
        }
      }
      return result;
    },
    [locale],
  );
  const reload = useCallback(async () => {
    if (activeGeneration.current !== null) return;
    const current = generation.current;
    activeGeneration.current = current;
    setBusy(true);
    setError("");
    try {
      const marker = new URLSearchParams(location.search).get("platform");
      if (marker && !["telegram", "bale"].includes(marker))
        throw new Error("unsupported_platform");
      platform.current = marker ?? "website";
      try {
        token.current =
          sessionStorage.getItem(`tactic-consultation:${platform.current}`) ??
          "";
      } catch {
        token.current = "";
      }
      if (platform.current !== "website") {
        if (!window.tacticMiniAppReady) throw new Error("mini_app_unavailable");
        await window.tacticMiniAppReady;
        if (current !== generation.current) return;
        app.current =
          platform.current === "telegram"
            ? (window.Telegram?.WebApp ?? null)
            : (window.Bale?.WebApp ?? null);
        if (!app.current?.initData)
          throw new Error("invalid_mini_app_identity");
        app.current.ready();
        app.current.expand();
      }
      let saved: ConsultationResult | null = null;
      // Mini App drafts resume through the signed sessions endpoint below,
      // which checks the current account before returning a stored draft.
      if (token.current && platform.current === "website") {
        try {
          saved = await call("session");
        } catch (e) {
          if (
            !(e instanceof Error) ||
            !["session_expired", "session_locale_mismatch"].includes(e.message)
          )
            throw e;
          token.current = "";
        }
      }
      if (current !== generation.current) return;
      if (!saved || saved.request.form_state !== "active")
        saved = await call("sessions", {
          platform: platform.current,
          locale,
          init_data: app.current?.initData ?? "",
        });
      if (current !== generation.current) return;
      setView(saved);
      onRestore(saved);
    } catch (e) {
      if (current === generation.current)
        setError(e instanceof Error ? e.message : "consultation_unavailable");
    } finally {
      finish();
    }
  }, [call, finish, locale, onRestore]);
  useEffect(() => {
    if (!open) return;
    if (activeGeneration.current === null) void reload();
    else if (activeGeneration.current !== generation.current)
      queuedReload.current = reload;
    return () => {
      queuedReload.current = null;
    };
  }, [open, reload]);
  const mutate = async (
    action: "step" | "submit" | "cancel",
    values: object,
  ) => {
    if (!view || activeGeneration.current !== null) return null;
    const current = generation.current;
    activeGeneration.current = current;
    setBusy(true);
    setError("");
    const body = { ...values, revision: view.request.revision };
    try {
      // Reusing an operation ID after reconnect is safe only for the same
      // draft, revision and input.
      const key = JSON.stringify({ draft: view.request.id, action, body });
      if (pending.current?.key !== key)
        pending.current = { key, id: crypto.randomUUID() };
      const saved = await call(action, {
        ...body,
        operation_id: pending.current.id,
      });
      pending.current = null;
      if (current !== generation.current) return null;
      setView(action === "cancel" ? null : saved);
      return saved;
    } catch (e) {
      if (current === generation.current)
        setError(e instanceof Error ? e.message : "consultation_unavailable");
      return null;
    } finally {
      finish();
    }
  };
  const bindBack = useCallback((callback: () => void, visible: boolean) => {
    const back = app.current?.BackButton;
    if (!back) return;
    if (visible) {
      back.show();
      back.onClick(callback);
    } else back.hide();
    return () => {
      back.offClick(callback);
      back.hide();
    };
  }, []);
  return {
    copy: view?.copy ?? null,
    limits: view?.limits ?? null,
    journey: view?.request ?? null,
    busy,
    error,
    reload,
    mutate,
    bindBack,
    dismiss: () => {
      generation.current++;
      queuedReload.current = null;
      setView(null);
      setError("");
      app.current?.close();
    },
  };
}
