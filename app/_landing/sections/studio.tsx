import { getServerCopy } from "@/app/_landing/server-copy";
import { TacticMark } from "../components/tactic-mark";
import { FloatingBadge } from "../components/hero-brand-card";
import type { ServiceKey } from "@/lib/services";
import { Art, Wave } from "../components/art";
import { ConsultationLink, StudioButton } from "../components/actions";

const invitation = {
  web: "وب‌سایت یا اپلیکیشن",
  brand: "هویت بصری یا برندتان",
  content: "محتوای شبکه‌های اجتماعی‌تان",
  ai: "استفاده از هوش مصنوعی در محتوا، ویدیو یا فرآیند کسب‌وکارتان",
};
export async function NextStep({ service }: { service?: ServiceKey }) {
  const { siteLocale } = await getServerCopy();
  const fa = siteLocale === "fa";
  return (
    <section className="studio-shell studio-next" data-service={service}>
      <h2 className="studio-title flex items-center justify-center gap-3">
        {fa ? "قدم بعدی" : "The next step"}
        <Art
          name="next-step.svg"
          className="aspect-square w-[1.4em]"
          sizes="96px"
        />
      </h2>
      <p>
        {fa
          ? "اگر ایده‌ای برای " +
            (service ? invitation[service] : "اجرا") +
            " دارید، حتی اگر هنوز کامل و دقیق نباشد،"
          : "Have an idea, even if it’s still taking shape?"}
        {fa && service ? " " : <br />}
        {fa ? (
          <>
            بیایید با هم بررسی کنیم و ببینیم{" "}
            <strong>چه مسیری منطقی‌تر است.</strong>
          </>
        ) : (
          "Let’s explore what would work best together."
        )}
      </p>
      <ConsultationLink />
    </section>
  );
}

export async function Team() {
  const { siteLocale } = await getServerCopy();
  const fa = siteLocale === "fa";
  return (
    <section id="team" className="studio-band studio-team">
      <div className="studio-shell text-center">
        <h2 className="studio-title">{fa ? "تیم تاکتیک" : "Team Tactic"}</h2>
        <p className="studio-text mx-auto mt-7 max-w-[calc(842*var(--u))]">
          {fa
            ? "تیم تاکتیک متشکل از متخصصان ارشد در حوزه‌های طراحی و توسعه وب، برندینگ، دیجیتال مارکتینگ، سئو و مارکتینگ است. ما طراحی، توسعه و استراتژی را در یک تیم و یک مسیر پیش می‌بریم تا بین ایده و اجرا فاصله نیفتد. تمرکز روی وضوح تصمیم‌ها و کیفیت جزئیات است، نه حجم کار. به همین دلیل تیم کوچک و متخصص مانده‌ایم."
            : "Our small team brings together senior designers, developers, brand strategists and search specialists. We plan and make things together so the details that matter at the start still work in the finished product."}
        </p>
        <div className="team-scene" aria-hidden="true">
          <Art
            className="team-group"
            name="team.webp"
            unoptimized
            sizes="(max-width:760px) 90vw, 1100px"
          />
          <TacticMark className="team-symbol" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <span className={"team-avatar person-" + i} key={i} />
          ))}
        </div>
      </div>
      <Wave />
    </section>
  );
}

function emphasize(text: string) {
  return text
    .split(
      /(بیش از [۰-۹]+(?= سال)|[۰-۹]+(?= پروژه)|[0-9]+ (?:years|projects)|AURA EEG|Exilex|Social Puppy|Magny|گروه فولادی فرونکس|وایبمون|دوشی|اینشاپا)/,
    )
    .map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}
export async function Difference({
  experience,
  focus,
}: {
  experience?: string;
  focus?: string;
}) {
  const { siteLocale } = await getServerCopy();
  const fa = siteLocale === "fa";
  return (
    <section className="studio-band studio-difference">
      <Wave className="studio-wave-top" />
      <div className="studio-shell">
        <Art
          className="summit"
          name="summit.webp"
          sizes="(max-width:760px) 125vw, 1160px"
        />
        <FloatingBadge className="floating-badge" />
        <div className="difference-copy">
          <h2 className="studio-title">
            {fa ? "تفاوت کار با تاکتیک" : "Working with Tactic"}
          </h2>
          <p className="studio-text">
            {fa
              ? "طراحی، توسعه و نگاه استراتژیک در یک تیم و یک مسیر پیش می‌رود. لازم نیست چند مجموعه جداگانه را هماهنگ کنید یا بین ایده و اجرا فاصله بیفتد."
              : "One team plans the strategy, designs the experience and builds the product."}
            <br />
            {focus ??
              (fa
                ? "تمرکز ما روی وضوح تصمیم‌ها و نتیجه برای کسب‌وکار شماست، نه فقط تحویل یک خروجی. هر مرحله هدف مشخصی دارد و جزئیات مهم جدی گرفته می‌شوند."
                : "You work with the people making each decision, from the first sketch to the last interaction.")}
          </p>
          <h3>
            <strong>
              {fa ? "تجربه" : "Experience"}
              <Art
                className="studio-tagline-underline"
                name="tagline-hero-brush.svg"
              />
            </strong>{" "}
            {fa ? (
              <Art
                name="guides.svg"
                className="guides-script"
                alt="نقش راه ماست"
              />
            ) : (
              "guides our choices"
            )}
            {!experience && (
              <Art name="spark.webp" className="title-badge" />
            )}{" "}
          </h3>
          <p className="studio-text">
            {emphasize(
              experience ??
                (fa
                  ? "بیش از ۱۳ سال است که کنار کسب‌وکارهای مختلف کار می‌کنیم و تا حالا ۲۱۰ پروژه (وب‌سایت شرکتی، فروشگاهی، وب‌اپلیکیشن و اپلیکیشن موبایل) اجرا کرده‌ایم. از کسب‌وکارهای ایرانی تا پروژه‌هایی در کانادا، آمریکا، استرالیا و انگلستان. این تجربه کمک می‌کند سریع‌تر بفهمیم کجا باید ساده پیش برویم و کجا نیاز به عمق بیشتر است. نمونه‌هایی مثل گروه فولادی فرونکس، AURA EEG، Exilex، Social Puppy و Magny."
                  : "Over 13 years, our team has worked on 210 projects, from company sites and stores to mobile apps. Work with businesses in Iran, Canada, the US, Australia and the UK has taught us where to keep things simple and which details deserve a closer look."),
            )}
          </p>
          <StudioButton tone="sage" href="/#team">
            {fa ? "درباره تاکتیک" : "About Tactic"}
          </StudioButton>
        </div>
      </div>
      <Wave />
    </section>
  );
}
