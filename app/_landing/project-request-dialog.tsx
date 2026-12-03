"use client";

import Image from "next/image";
import localFont from "next/font/local";
import { useProjectRequestMotion } from "./project-request-motion";
import {
  useEffect,
  useRef,
  useState,
  useCallback,
  type FormEvent,
} from "react";
import {
  useConsultation,
  type FormAnswer,
  type ConsultationResult,
} from "./use-consultation";
import { useLocale } from "@/app/_components/locale-provider";
import {
  type RequestCopy,
  type FlowCopy,
  type RequestService,
  type RequestFlow,
} from "./project-request-copy";

const requestNumeral = localFont({
  src: "./fonts/peyda-medium.woff2",
  weight: "500",
  display: "swap",
  preload: false,
});

function Arrow({ back = false }: { back?: boolean }) {
  return (
    <Image
      src={`/images/consultation/arrow-${back ? "back" : "next"}.svg`}
      width={85}
      height={24}
      alt=""
      unoptimized
      className="request-arrow"
    />
  );
}
function Indicator() {
  return (
    <span className="request-indicator" aria-hidden="true">
      <Image
        src="/images/consultation/selection-check.svg"
        width={18}
        height={17}
        alt=""
        unoptimized
      />
    </span>
  );
}
function normalisePhone(value: string) {
  return value
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632))
    .replace(/[\s().-]/g, "");
}

export function ProjectRequestDialog() {
  const siteLocale = useLocale();

  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [services, setServices] = useState<RequestService[]>([]);
  const [choice, setChoice] = useState<string | null>(null);
  const [situation, setSituation] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [contact, setContact] = useState({ name: "", phone: "", email: "" });
  const [complete, setComplete] = useState(false);
  const applySaved = useCallback((restored: ConsultationResult) => {
    const saved = restored.request;
    const chosen = (saved.answers.q_services?.option_ids ??
      []) as RequestService[];
    const flow: RequestFlow =
      chosen.length > 1 ? "combined" : (chosen[0] ?? "web");
    const branch = restored.copy.flows[flow];
    setServices(chosen);
    setChoice(saved.answers[branch.questionID]?.option_ids?.[0] ?? null);
    setSituation(saved.answers[branch.situationID]?.option_ids?.[0] ?? null);
    setDescription(saved.answers.q_description?.text_value ?? "");
    setContact({
      name: saved.contact_name,
      phone: saved.contact_phone,
      email: saved.contact_email,
    });
    setStep(saved.form_step);
    setComplete(saved.form_state === "submitted");
    // Only explicit load/resume restores inputs; successful writes do not replace
    // unconfirmed local contact fields.
  }, []);
  const connection = useConsultation(siteLocale, open, applySaved);
  const { bindBack } = connection;
  const locale =
    connection.journey?.form_locale === "fa"
      ? "fa"
      : connection.journey?.form_locale === "en"
        ? "en"
        : siteLocale;
  const emptyBranch: FlowCopy = {
    title: "",
    question: "",
    questionID: "",
    situation: "",
    situationQuestion: "",
    situationID: "",
    choices: [],
    situations: [],
  };
  const copy =
    connection.copy ??
    ({
      title: locale === "fa" ? "در حال اتصال" : "Connecting",
      close: locale === "fa" ? "بستن" : "Close",
      question: "",
      flows: {
        web: emptyBranch,
        brand: emptyBranch,
        ai: emptyBranch,
        combined: emptyBranch,
      },
      services: [],
    } as unknown as RequestCopy);

  const flow: RequestFlow =
    services.length > 1 ? "combined" : (services[0] ?? "web");
  const branch = copy.flows[flow];
  const canAdvance =
    step === 0
      ? services.length > 0
      : step === 1
        ? choice !== null
        : flow === "combined" || situation !== null;
  const title =
    step === 0
      ? copy.title
      : step === 1
        ? branch.title
        : step === 2
          ? branch.situation
          : copy.contact;
  const question =
    step === 0
      ? copy.question
      : step === 1
        ? branch.question
        : step === 2
          ? branch.situationQuestion
          : copy.contactQuestion;

  const { shell, panel, stage, wave, navigation, close } =
    useProjectRequestMotion(dialog, open, step, complete);
  function reset() {
    setStep(0);
    setServices([]);
    setChoice(null);
    setSituation(null);
    setDescription("");
    setContact({ name: "", phone: "", email: "" });
    setComplete(false);
  }
  useEffect(() => {
    const element = dialog.current;
    function launch(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const link =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>('a[href="#consultation"]')
          : null;
      if (!link || !element || element.open) return;
      event.preventDefault();
      opener.current = link;
      element.showModal();
      setOpen(true);
    }
    document.addEventListener("click", launch);
    if (
      element &&
      !element.open &&
      (window.location.hash === "#consultation" ||
        new URLSearchParams(window.location.search).get("consultation") === "1")
    ) {
      element.showModal();
      setOpen(true);
    }
    return () => {
      document.removeEventListener("click", launch);
      element?.close();
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previous;
    };
  }, [open]);
  useEffect(() => {
    if (open) {
      heading.current?.focus({ preventScroll: true });
      dialog.current?.scrollTo(0, 0);
    }
  }, [open, step, complete]);

  function toggleService(id: RequestService) {
    setServices((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
    setChoice(null);
    setSituation(null);
    setDescription("");
  }
  useEffect(
    () =>
      bindBack(
        () => setStep((n) => Math.max(0, n - 1)),
        open && step > 0 && !complete,
      ),
    [bindBack, open, step, complete],
  );
  async function next() {
    if (
      (choice === null && step === 1) ||
      (situation === null && step === 2 && flow !== "combined")
    )
      return;
    const answers: Record<string, FormAnswer> =
      step === 0
        ? { q_services: { option_ids: services } }
        : step === 1
          ? { [branch.questionID]: { option_ids: [choice!] } }
          : {
              q_description: { text_value: description },
              ...(flow !== "combined"
                ? { [branch.situationID]: { option_ids: [situation!] } }
                : {}),
            };
    const result = await connection.mutate("step", { step, answers });
    if (result) {
      const saved = result.request;
      const chosen = (saved.answers.q_services?.option_ids ??
        []) as RequestService[];
      const savedFlow: RequestFlow =
        chosen.length > 1 ? "combined" : (chosen[0] ?? "web");
      const savedBranch = result.copy.flows[savedFlow];
      setServices(chosen);
      setChoice(saved.answers[savedBranch.questionID]?.option_ids?.[0] ?? null);
      setSituation(
        saved.answers[savedBranch.situationID]?.option_ids?.[0] ?? null,
      );
      setDescription(saved.answers.q_description?.text_value ?? "");
      setStep(saved.form_step);
    }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const name = form.elements.namedItem("request-name") as HTMLInputElement;
    const phone = form.elements.namedItem("request-phone") as HTMLInputElement;
    name.setCustomValidity(contact.name.trim() ? "" : copy.invalidName);
    phone.setCustomValidity(
      new RegExp(
        `^\\+?[0-9]{${connection.limits?.phone_min ?? 7},${connection.limits?.phone_max ?? 15}}$`,
      ).test(normalisePhone(contact.phone))
        ? ""
        : copy.invalidPhone,
    );
    if (form.reportValidity()) {
      const saved = await connection.mutate("submit", { contact });
      if (saved) setComplete(saved.request.form_state === "submitted");
    }
  }

  return (
    <dialog
      ref={dialog}
      id="consultation"
      className="project-request"
      dir={locale === "fa" ? "rtl" : "ltr"}
      style={{
        fontFamily: locale === "fa" ? "var(--font-peyda)" : "var(--font-geist)",
      }}
      aria-labelledby="request-title"
      aria-describedby={complete ? "request-thanks" : "request-question"}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClose={() => {
        // Ignore an earlier close event if the native dialog has already reopened.
        if (dialog.current?.open) return;
        setOpen(false);
        reset();
        connection.closeMiniApp();
        opener.current?.focus({ preventScroll: true });
      }}
    >
      {open && (
        <div
          ref={shell}
          data-step={step}
          className={
            complete ? "request-shell request-is-complete" : "request-shell"
          }
        >
          {!complete && (
            <button
              className="request-close"
              type="button"
              aria-label={copy.close}
              onClick={close}
            >
              <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
                <path
                  d="m3 3 22 22M25 3 3 25"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          )}
          <div className="request-surface" aria-hidden="true" />
          <div className="request-viewport">
            <div ref={panel} className={`request-panel request-step-${step}`}>
              <div ref={stage} className="request-stage">
                {!connection.copy ? (
                  <div className="request-connection">
                    <h2 id="request-title" ref={heading} tabIndex={-1}>
                      {copy.title}
                    </h2>
                  </div>
                ) : complete ? (
                  <div className="request-confirmation">
                    <Image
                      className="request-confirmation-art"
                      loading="eager"
                      unoptimized
                      src="/images/consultation/success-art.webp"
                      width={1250}
                      height={406}
                      alt=""
                      sizes="(max-width: 760px) 100vw, 75vw"
                    />
                    <div className="request-confirmation-copy">
                      <Image
                        src="/images/consultation/success-marks.webp"
                        width={178}
                        height={132}
                        alt=""
                        className="request-success-marks"
                        loading="eager"
                        unoptimized
                      />
                      <h2 id="request-title" ref={heading} tabIndex={-1}>
                        {copy.registered}
                      </h2>
                      <p id="request-thanks">{copy.thanks}</p>
                      <button
                        className="request-submit request-finish"
                        type="button"
                        onClick={close}
                      >
                        {copy.close}
                      </button>
                    </div>
                    <Image
                      className="request-success-wave"
                      src="/images/consultation/success.svg"
                      width={351}
                      height={45}
                      alt=""
                    />
                  </div>
                ) : (
                  <>
                    <header className="request-header">
                      <div className="request-heading">
                        <span
                          className={
                            locale === "fa"
                              ? `request-number ${requestNumeral.className}`
                              : "request-number"
                          }
                          aria-hidden="true"
                        >
                          {(step + 1).toLocaleString(
                            locale === "fa" ? "fa-IR" : "en-US",
                          )}
                        </span>
                        <div>
                          <h2 id="request-title" ref={heading} tabIndex={-1}>
                            {title}
                          </h2>
                          <p id="request-question">{question}</p>
                        </div>
                      </div>
                      <ol
                        dir="ltr"
                        className="request-progress"
                        aria-label={copy.progress}
                      >
                        {[0, 1, 2, 3].map((index) => (
                          <li
                            key={index}
                            data-reached={index <= step}
                            aria-current={index === step ? "step" : undefined}
                          >
                            <span className="sr-only">{index + 1}</span>
                          </li>
                        ))}
                      </ol>
                    </header>
                    {step === 0 && (
                      <fieldset
                        disabled={connection.busy}
                        className="request-services"
                      >
                        <legend className="sr-only">{copy.question}</legend>
                        <p className="request-multiple">{copy.multiple}</p>
                        {copy.services.map((service) => (
                          <label
                            key={service.id}
                            className={`request-service request-service-${service.id}`}
                          >
                            <input
                              disabled={connection.busy}
                              type="checkbox"
                              name="request-services"
                              value={service.id}
                              checked={services.includes(service.id)}
                              onChange={() => toggleService(service.id)}
                            />
                            <Image
                              src={`/images/consultation/${service.id}.svg`}
                              width={333}
                              height={service.id === "brand" ? 337 : 321}
                              alt=""
                              className="request-service-art"
                              loading="eager"
                              sizes="(max-width: 760px) 80vw, 24vw"
                              unoptimized
                            />
                            <span className="request-service-copy">
                              <strong>{service.label}</strong>
                              <span>{service.description}</span>
                            </span>
                            <Indicator />
                            <span
                              className="request-option-wave"
                              aria-hidden="true"
                            />
                          </label>
                        ))}
                      </fieldset>
                    )}
                    {step === 1 && (
                      <fieldset
                        disabled={connection.busy}
                        className={
                          flow === "web"
                            ? "request-choices request-web-choices"
                            : "request-choices"
                        }
                      >
                        <legend className="sr-only">{branch.question}</legend>
                        {branch.choices.map((option) => (
                          <label key={option.id} className="request-choice">
                            <input
                              disabled={connection.busy}
                              type="radio"
                              name="request-choice"
                              checked={choice === option.id}
                              onChange={() => setChoice(option.id)}
                            />
                            <Indicator />
                            <span
                              className="request-option-wave"
                              aria-hidden="true"
                            />
                            <strong>{option.label}</strong>
                            {option.description && (
                              <span>{option.description}</span>
                            )}
                          </label>
                        ))}
                      </fieldset>
                    )}
                    {step === 2 && (
                      <div
                        className={
                          flow === "combined"
                            ? "request-project-details"
                            : "request-project-details request-current-stage"
                        }
                      >
                        {flow !== "combined" && (
                          <fieldset
                            disabled={connection.busy}
                            className="request-situations"
                          >
                            <legend className="sr-only">{question}</legend>
                            {branch.situations.map((option) => (
                              <label
                                key={option.id}
                                className="request-choice request-situation"
                              >
                                <input
                                  disabled={connection.busy}
                                  type="radio"
                                  name="request-situation"
                                  checked={situation === option.id}
                                  onChange={() => setSituation(option.id)}
                                />
                                <Indicator />
                                <span
                                  className="request-option-wave"
                                  aria-hidden="true"
                                />
                                <strong>{option.label}</strong>
                              </label>
                            ))}
                          </fieldset>
                        )}
                        <div className="request-description">
                          <label htmlFor="request-description">
                            {copy.description} <small>({copy.optional})</small>
                          </label>
                          <textarea
                            disabled={connection.busy}
                            id="request-description"
                            maxLength={connection.limits?.description ?? 2000}
                            placeholder={copy.placeholder}
                            value={description}
                            onChange={(event) =>
                              setDescription(event.target.value)
                            }
                            rows={5}
                          />
                        </div>
                      </div>
                    )}
                    {step === 3 && (
                      <div className="request-contact">
                        <form className="request-form" onSubmit={submit}>
                          <div className="request-contact-fields">
                            <label htmlFor="request-name">
                              {copy.name}
                              <input
                                disabled={connection.busy}
                                id="request-name"
                                name="request-name"
                                autoComplete="name"
                                required
                                maxLength={connection.limits?.name ?? 120}
                                value={contact.name}
                                onChange={(event) => {
                                  event.target.setCustomValidity("");
                                  setContact({
                                    ...contact,
                                    name: event.target.value,
                                  });
                                }}
                              />
                            </label>
                            <label htmlFor="request-phone">
                              {copy.phone}
                              <input
                                disabled={connection.busy}
                                id="request-phone"
                                name="request-phone"
                                type="tel"
                                inputMode="tel"
                                autoComplete="tel"
                                required
                                maxLength={30}
                                dir="ltr"
                                value={contact.phone}
                                onChange={(event) => {
                                  event.target.setCustomValidity("");
                                  setContact({
                                    ...contact,
                                    phone: event.target.value,
                                  });
                                }}
                              />
                            </label>
                            <label
                              htmlFor="request-email"
                              className="request-email"
                            >
                              <span>
                                {copy.email} <small>({copy.optional})</small>
                              </span>
                              <input
                                disabled={connection.busy}
                                id="request-email"
                                name="request-email"
                                type="email"
                                autoComplete="email"
                                maxLength={connection.limits?.email ?? 254}
                                dir="ltr"
                                value={contact.email}
                                onChange={(event) =>
                                  setContact({
                                    ...contact,
                                    email: event.target.value,
                                  })
                                }
                              />
                            </label>
                          </div>
                          <button
                            disabled={connection.busy}
                            className="request-submit"
                            type="submit"
                          >
                            {copy.submit}
                          </button>
                        </form>
                        <aside
                          className="request-contact-art"
                          aria-hidden="true"
                        >
                          <Image
                            src="/images/consultation/contact.svg"
                            width={346}
                            height={500}
                            alt=""
                            unoptimized
                            sizes="25vw"
                          />
                          <p>{copy.tagline}</p>
                        </aside>
                      </div>
                    )}
                  </>
                )}
                <output className="request-connection" aria-live="polite">
                  {connection.busy && (
                    <span>{locale === "fa" ? "در حال ذخیره…" : "Saving…"}</span>
                  )}
                  {connection.copy && !complete && step > 0 && (
                    <button
                      type="button"
                      className="request-start-over"
                      disabled={connection.busy}
                      onClick={async () => {
                        if (await connection.mutate("cancel", {}))
                          await connection.reload();
                      }}
                    >
                      {locale === "fa" ? "شروع دوباره" : "Start over"}
                    </button>
                  )}
                  {connection.error && (
                    <>
                      <span>
                        {connection.error === "revision_conflict"
                          ? locale === "fa"
                            ? "فرم در پنجره دیگری تغییر کرده است. نسخه ذخیره‌شده را بارگذاری کنید."
                            : "This form changed in another window. Reload the saved progress."
                          : locale === "fa"
                            ? "ارتباط برقرار نشد. اطلاعات شما در این فرم باقی مانده است؛ دوباره تلاش کنید."
                            : "The form could not be saved. Your inputs are still here; please try again."}
                      </span>
                      {(!connection.copy ||
                        connection.error === "revision_conflict" ||
                        connection.error === "session_expired") && (
                        <button
                          type="button"
                          onClick={() => void connection.reload()}
                          disabled={connection.busy}
                        >
                          {locale === "fa"
                            ? "بارگذاری دوباره"
                            : "Reload saved progress"}
                        </button>
                      )}
                    </>
                  )}
                </output>
              </div>
              <span
                ref={wave}
                className="request-hover-wave"
                data-visible="false"
                aria-hidden="true"
              />
            </div>
          </div>
          {!complete && (
            <nav
              ref={navigation}
              className="request-navigation"
              aria-label={copy.progress}
            >
              {step > 0 && (
                <button
                  className="request-nav request-back"
                  disabled={connection.busy}
                  type="button"
                  onClick={() => setStep((current) => current - 1)}
                  aria-label={copy.back}
                >
                  <Arrow back />
                </button>
              )}
              {step < 3 && (
                <button
                  className="request-nav request-next"
                  type="button"
                  disabled={!canAdvance || connection.busy || !connection.copy}
                  onClick={() => void next()}
                  aria-label={copy.next}
                >
                  <Arrow />
                </button>
              )}
            </nav>
          )}
        </div>
      )}
    </dialog>
  );
}
