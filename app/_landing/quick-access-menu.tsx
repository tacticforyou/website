"use client";
import Link from "next/link";
import { navigationPath } from "@/lib/services";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { QuickAccessButtonArt } from "./components/quick-access-button-art";
import { useCopy } from "./use-copy";
import { usePortfolioTheme } from "./portfolio-theme";

export function QuickAccessMenu() {
  const { navigation, ui } = useCopy();
  const quickLinks = [
    "#top",
    "#work",
    "#services",
    "#contact",
    "#approach",
  ].map((href) => navigation.find((link) => link.href === href)!);
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const hovered = useRef(false);
  const { color: projectColor, section } = usePortfolioTheme();
  const [overPortfolio, setOverPortfolio] = useState(false);
  const color = section && overPortfolio ? projectColor : undefined;

  useEffect(() => {
    const button = toggleRef.current;
    if (!section || !button) return;

    const controller = new AbortController();
    let observer: IntersectionObserver | undefined;

    const observeButtonPosition = () => {
      observer?.disconnect();
      const bounds = button.getBoundingClientRect();
      if (!bounds.width || !bounds.height) {
        setOverPortfolio(false);
        return;
      }

      const viewport = document.documentElement;
      const x = Math.max(
        0,
        Math.min(viewport.clientWidth - 1, bounds.left + bounds.width / 2),
      );
      const y = Math.max(
        0,
        Math.min(viewport.clientHeight - 1, bounds.top + bounds.height / 2),
      );

      // A one-pixel root tracks the section underneath the button's center.
      observer = new IntersectionObserver(
        ([entry]) => setOverPortfolio(entry.isIntersecting),
        {
          rootMargin: `-${y}px -${viewport.clientWidth - x - 1}px -${viewport.clientHeight - y - 1}px -${x}px`,
        },
      );
      observer.observe(section);
    };

    const resize = new ResizeObserver(observeButtonPosition);
    resize.observe(button);
    window.addEventListener("resize", observeButtonPosition, {
      signal: controller.signal,
    });
    observeButtonPosition();

    return () => {
      controller.abort();
      resize.disconnect();
      observer?.disconnect();
    };
  }, [section]);

  useEffect(() => {
    if (!open) return;

    const controller = new AbortController();
    const { signal } = controller;
    const desktop = window.matchMedia("(width > 960px)");
    const close = () => setOpen(false);

    document.addEventListener(
      "pointerdown",
      (event) => {
        if (
          event.target instanceof Node &&
          !menuRef.current?.contains(event.target)
        ) {
          close();
        }
      },
      { signal },
    );
    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        close();
        toggleRef.current?.focus();
      },
      { signal },
    );
    desktop.addEventListener("change", close, { signal });

    return () => controller.abort();
  }, [open]);

  return (
    <div
      className="studio-quick-access"
      data-open={open}
      data-project-theme={Boolean(color)}
      style={
        color
          ? ({ "--studio-quick-project-color": color } as CSSProperties)
          : undefined
      }
      ref={menuRef}
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        hovered.current = true;
        setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        hovered.current = false;
        if (!event.currentTarget.querySelector(":focus-visible"))
          setOpen(false);
      }}
      onBlur={(event) => {
        if (
          !hovered.current &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          setOpen(false);
      }}
    >
      <button
        className="studio-quick-access-toggle"
        data-preload-scroll-sound=""
        type="button"
        ref={toggleRef}
        aria-label={open ? ui.closeQuickAccess : ui.openQuickAccess}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={(event) => {
          setOpen((event.detail > 0 && hovered.current) || !open);
        }}
      >
        <QuickAccessButtonArt open={open} />
      </button>
      <nav
        className="studio-quick-access-panel"
        id={panelId}
        aria-label={ui.quickAccess}
        inert={!open}
      >
        <ul className="grid">
          {quickLinks.map(({ href, label }) => (
            <li key={href}>
              <Link
                className="studio-quick-access-link"
                href={navigationPath(href)}
                onClick={() => setOpen(false)}
              >
                <span>{label}</span>
              </Link>
            </li>
          ))}
        </ul>
        <a
          className="studio-quick-access-consultation"
          href="#contact"
          onClick={() => setOpen(false)}
        >
          {ui.shortConsultation}
        </a>
      </nav>
    </div>
  );
}
