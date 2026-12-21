"use client";

import Image from "next/image";
import { OverlayScrollbar } from "../_components/overlay-scrollbar";
import { PortfolioArrow } from "./portfolio-arrow";
import { RoundAction } from "./components/back-to-top-link";
import { ServiceArt } from "./components/service-art";
import { WebDescription } from "./components/web-description";
import localFont from "next/font/local";
import {
  useProjectRequestMotion,
  type RequestOrigin,
} from "./project-request-motion";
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
  requestIntro,
  type RequestService,
  type RequestFlow,
} from "./project-request-copy";

const webArtwork: Record<string, string> = {
  corporate: "bench",
  shop: "shop",
  landing: "display",
  platform: "watch",
};

const requestNumeral = localFont({
  src: "./fonts/peyda-medium.woff2",
  weight: "500",
  display: "swap",
  preload: false,
});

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
  const opener = useRef<RequestOrigin | null>(null);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [services, setServices] = useState<RequestService[]>([]);
  const [choice, setChoice] = useState<string | null>(null);
  const [situation, setSituation] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [contact, setContact] = useState({ name: "", phone: "", email: "" });
  const [complete, setComplete] = useState(false);
  const pickedWhileConnecting = useRef(false);
  const applySaved = useCallback((restored: ConsultationResult) => {
    const saved = restored.request;
    const chosen = (saved.answers.q_services?.option_ids ??
      []) as RequestService[];
    const flow: RequestFlow =
      chosen.length > 1 ? "combined" : (chosen[0] ?? "web");
    const branch = restored.copy.flows[flow];
    // A resumed draft always wins. A new, empty session keeps compatible
    // selections the visitor made before the response arrived.
    if (
      pickedWhileConnecting.current &&
      saved.form_step === 0 &&
      !chosen.length &&
      saved.form_state === "active"
    ) {
      setServices((current) =>
        current
          .filter((id) =>
            restored.copy.services.some((service) => service.id === id),
          )
          .slice(0, restored.limits.services ?? restored.copy.services.length),
      );
    } else setServices(chosen);
    pickedWhileConnecting.current = false;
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
  const locale = siteLocale;
  const copy = connection.copy;
  const intro = copy ?? requestIntro[locale];
  const flow: RequestFlow =
    services.length > 1 ? "combined" : (services[0] ?? "web");
  const branch = copy?.flows[flow];
  const serviceLimit =
    connection.limits?.services ?? (copy ? copy.services.length : 3);
  const choices = (branch?.choices ?? []).filter(
    (option) =>
      flow !== "combined" ||
      !intro.services.some((item) => item.id === "content") ||
      option.id === "equal" ||
      services.includes(option.id as RequestService),
  );
  const canAdvance =
    step === 0
      ? services.length > 0
      : step === 1
        ? choice !== null
        : flow === "combined" || situation !== null;
  const title =
    step === 0
      ? intro.title
      : step === 1
        ? branch?.title
        : step === 2
          ? branch?.situation
          : copy?.contact;
  const question =
    step === 0
      ? intro.question
      : step === 1
        ? branch?.question
        : step === 2
          ? branch?.situationQuestion
          : locale === "fa"
            ? "برای ارتباط با شما"
            : copy?.contactQuestion;
  const { shell, panel, stage, navigation, close } = useProjectRequestMotion(
    dialog,
    opener,
    open,
    step,
    complete,
  );
  function reset() {
    pickedWhileConnecting.current = false;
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
      opener.current = { link, bounds: link.getBoundingClientRect() };
      element.showModal();
      setOpen(true);
    }
    // Measure before the mobile menu handles the click and hides the link.
    document.addEventListener("click", launch, true);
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
      document.removeEventListener("click", launch, true);
      element?.close();
    };
  }, []);
  useEffect(() => {
    if (open) {
      heading.current?.focus({ preventScroll: true });
      dialog.current?.scrollTo(0, 0);
    }
  }, [open, step, complete]);

  function toggleService(id: RequestService) {
    if (!copy) pickedWhileConnecting.current = true;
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
    if (!branch) return;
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
    if (!copy) return;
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
      onPointerDownCapture={(event) => {
        event.currentTarget.dataset.pointerFocus = "true";
      }}
      onKeyDownCapture={(event) => {
        if (event.key === "Tab")
          delete event.currentTarget.dataset.pointerFocus;
      }}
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
        if (dialog.current) delete dialog.current.dataset.pointerFocus;
        setOpen(false);
        reset();
        connection.dismiss();
        const link = opener.current?.link;
        const target = link?.getClientRects().length
          ? link
          : link
              ?.closest(".studio-header-links")
              ?.parentElement?.querySelector<HTMLElement>(
                ".studio-menu-toggle",
              );
        target?.focus({ preventScroll: true });
        opener.current = null;
      }}
    >
      {open && (
        <div
          ref={shell}
          data-step={step}
          data-advance={canAdvance}
          className={
            complete ? "request-shell request-is-complete" : "request-shell"
          }
        >
          {!complete && (
            <RoundAction label={intro.close} onClose={close}>
              <svg
                className="request-cross"
                aria-hidden="true"
                viewBox="0 0 28 28"
                fill="none"
              >
                <path
                  d="m3 3 22 22M25 3 3 25"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </RoundAction>
          )}
          <div className="request-surface" aria-hidden="true" />
          <div className="request-viewport">
            <div ref={panel} className={`request-panel request-step-${step}`}>
              <div ref={stage} className="request-stage">
                {complete && copy ? (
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
                        src="/images/landing/process-stars.webp"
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
                        {intro.close}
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
                          <div className="request-title-row">
                            <h2 id="request-title" ref={heading} tabIndex={-1}>
                              {title}
                            </h2>
                            {step === 0 && (
                              <span className="request-multiple">
                                {intro.multiple}
                              </span>
                            )}
                          </div>
                          <p id="request-question">{question}</p>
                        </div>
                      </div>
                      <ol
                        dir="ltr"
                        className="request-progress"
                        aria-label={intro.progress}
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
                        disabled={!!copy && connection.busy}
                        className="request-services"
                      >
                        <legend className="sr-only">{intro.question}</legend>
                        {intro.services.map((service) => (
                          <label
                            key={service.id}
                            className="request-service paper-card"
                            data-service={service.id}
                            data-active={services.includes(service.id)}
                          >
                            <input
                              disabled={
                                (!!copy && connection.busy) ||
                                (!services.includes(service.id) &&
                                  services.length >= serviceLimit)
                              }
                              type="checkbox"
                              name="request-services"
                              value={service.id}
                              checked={services.includes(service.id)}
                              onChange={() => toggleService(service.id)}
                            />
                            <span
                              className="paper-texture"
                              aria-hidden="true"
                            />
                            <ServiceArt service={service.id} consultation />
                            <span className="request-service-copy">
                              <strong>{service.label}</strong>
                            </span>
                            <Indicator />
                          </label>
                        ))}
                      </fieldset>
                    )}
                    {step === 1 && branch && (
                      <fieldset
                        disabled={connection.busy}
                        className={
                          flow === "web"
                            ? "request-choices request-web-choices"
                            : "request-choices"
                        }
                      >
                        <legend className="sr-only">{branch.question}</legend>
                        {choices.map((option) => (
                          <label
                            key={option.id}
                            className="request-choice"
                            data-illustrated={
                              flow === "web" && !!webArtwork[option.id]
                            }
                          >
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
                            {flow === "web" && webArtwork[option.id] && (
                              <Image
                                className="request-choice-art"
                                data-art={option.id}
                                src={
                                  "/images/landing/" +
                                  webArtwork[option.id] +
                                  ".webp"
                                }
                                alt=""
                                width={226}
                                height={180}
                                sizes={
                                  option.id === "landing" ? "480px" : "240px"
                                }
                              />
                            )}
                            {flow === "web" && option.id === "platform" && (
                              <div
                                className="request-watch-metric"
                                aria-hidden="true"
                              >
                                <b dir="ltr">
                                  {locale === "fa" ? "+۲M" : "+2M"}
                                </b>
                                <small>
                                  {locale === "fa"
                                    ? "کاربران فعال"
                                    : "Active users"}
                                </small>
                              </div>
                            )}
                            {flow === "web" && option.id === "shop" && (
                              <Image
                                className="request-choice-art"
                                data-art="delivery"
                                src="/images/landing/delivery.webp"
                                width={220}
                                height={170}
                                alt=""
                                sizes="110px"
                              />
                            )}
                            <strong>{option.label}</strong>
                            {option.description && (
                              <span>
                                <WebDescription
                                  option={
                                    flow === "web" && locale === "fa"
                                      ? option.id
                                      : undefined
                                  }
                                >
                                  {option.description}
                                </WebDescription>
                              </span>
                            )}
                          </label>
                        ))}
                      </fieldset>
                    )}
                    {step === 2 && branch && copy && (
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
                                {flow === "web" && option.id === "shop" && (
                                  <Image
                                    className="request-choice-art"
                                    data-art="delivery"
                                    src="/images/landing/delivery.webp"
                                    width={220}
                                    height={170}
                                    alt=""
                                    sizes="110px"
                                  />
                                )}
                                <strong>{option.label}</strong>
                              </label>
                            ))}
                          </fieldset>
                        )}
                        <div className="request-description">
                          <label htmlFor="request-description">
                            <span
                              className={
                                flow === "combined" &&
                                question === copy.description
                                  ? "sr-only"
                                  : undefined
                              }
                            >
                              {copy.description}
                            </span>{" "}
                            <small>({copy.optional})</small>
                          </label>
                          <span className="request-field">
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
                          </span>
                        </div>
                      </div>
                    )}
                    {step === 3 && copy && (
                      <div className="request-contact">
                        <form
                          id="request-contact-form"
                          className="request-form"
                          onSubmit={submit}
                        >
                          <div className="request-contact-fields">
                            <label htmlFor="request-name">
                              {locale === "fa" ? "نام" : copy.name}
                              <span className="request-field">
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
                              </span>
                            </label>
                            <label htmlFor="request-phone">
                              {copy.phone}
                              <span className="request-field">
                                <input
                                  disabled={connection.busy}
                                  id="request-phone"
                                  name="request-phone"
                                  type="tel"
                                  inputMode="tel"
                                  autoComplete="tel"
                                  placeholder={
                                    locale === "fa"
                                      ? "۰۹۱۲۱۴۸۹۲۹۳"
                                      : "09121489293"
                                  }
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
                              </span>
                            </label>
                            <label
                              htmlFor="request-email"
                              className="request-email"
                            >
                              <span>
                                {copy.email} <small>({copy.optional})</small>
                              </span>
                              <span className="request-field">
                                <input
                                  disabled={connection.busy}
                                  id="request-email"
                                  name="request-email"
                                  type="email"
                                  autoComplete="email"
                                  placeholder="Tacticforyou@gmail.com"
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
                              </span>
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
                            className="request-contact-logo"
                            src={
                              locale === "fa"
                                ? "/images/landing/wordmark-footer.svg"
                                : "/images/landing/wordmark-hero-en.svg"
                            }
                            width={155}
                            height={38}
                            alt=""
                            unoptimized
                          />
                          <Image
                            className="request-contact-tower"
                            src="/images/consultation/contact.webp"
                            width={878}
                            height={1122}
                            alt=""
                            sizes="(max-width:760px) 80vw, 165px"
                          />
                          <p>
                            {copy.tagline
                              .split(/(بزرگ‌تر)/)
                              .map((part, i) =>
                                i % 2 ? <strong key={i}>{part}</strong> : part,
                              )}
                          </p>
                        </aside>
                      </div>
                    )}
                  </>
                )}
                <output className="request-connection" aria-live="polite">
                  {connection.busy && copy && (
                    <span>{locale === "fa" ? "در حال ذخیره…" : "Saving…"}</span>
                  )}
                  {connection.copy && !complete && step > 0 && (
                    <button
                      type="button"
                      className="request-start-over"
                      disabled={connection.busy}
                      onClick={async () => {
                        if (!(await connection.mutate("cancel", {}))) return;
                        reset();
                        await connection.reload();
                      }}
                    >
                      {locale === "fa" ? "شروع دوباره" : "Start over"}
                    </button>
                  )}
                  {connection.error && (
                    <span className="request-error" role="alert">
                      <span>
                        {connection.error === "revision_conflict"
                          ? locale === "fa"
                            ? "فرم در پنجره دیگری تغییر کرده است. نسخه ذخیره‌شده را بارگذاری کنید."
                            : "This form changed in another window. Reload the saved progress."
                          : !copy
                            ? locale === "fa"
                              ? "اتصال به سرویس مشاوره برقرار نشد. انتخاب‌هایتان در این فرم باقی می‌ماند."
                              : "We couldn’t connect. Your selections will stay here while you retry."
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
                          {!copy
                            ? locale === "fa"
                              ? "تلاش دوباره"
                              : "Try again"
                            : locale === "fa"
                              ? "بارگذاری دوباره"
                              : "Reload saved progress"}
                        </button>
                      )}
                    </span>
                  )}
                </output>
              </div>
            </div>
          </div>
          {!complete && (
            <nav
              ref={navigation}
              className="request-navigation"
              aria-label={intro.progress}
            >
              {copy && (
                <PortfolioArrow
                  step="back"
                  direction={locale === "fa" ? "right" : "left"}
                  label={locale === "fa" ? "قبلی" : copy.back}
                  disabled={step === 0 || connection.busy}
                  onSelect={() =>
                    setStep((current) => Math.max(0, current - 1))
                  }
                />
              )}
              {step < 3 && (
                <PortfolioArrow
                  step="next"
                  direction={locale === "fa" ? "left" : "right"}
                  label={locale === "fa" ? "بعدی" : intro.next}
                  disabled={!canAdvance || connection.busy || !copy}
                  onSelect={() => void next()}
                />
              )}
              {step === 3 && copy && (
                <button
                  className="request-submit mobile-submit"
                  disabled={connection.busy}
                  type="submit"
                  form="request-contact-form"
                >
                  {copy.submit}
                </button>
              )}
            </nav>
          )}
        </div>
      )}
      {open && (
        <OverlayScrollbar
          controls="consultation"
          label={locale === "fa" ? "پیمایش فرم" : "Form scroll"}
        />
      )}
    </dialog>
  );
}
