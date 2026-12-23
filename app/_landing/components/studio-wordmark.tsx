import { getServerCopy } from "@/app/_landing/server-copy";
import { TacticMark } from "./tactic-mark";
import { Art } from "./art";

export async function StudioLockup({ footer = false }: { footer?: boolean }) {
  const { ui, siteLocale } = await getServerCopy();
  if (footer && siteLocale === "fa") {
    return (
      <span className="footer-signature">
        <span className="sr-only">{ui.brand}</span>
      </span>
    );
  }
  return (
    <span className="flex w-full items-center justify-center gap-[5%]">
      {siteLocale === "fa" && (
        <TacticMark className="aspect-120/162 w-[17%] shrink-0" />
      )}
      <span className="w-full">
        <StudioWordmark variant="footer" />
      </span>
    </span>
  );
}
export async function StudioWordmark({
  variant,
}: {
  variant: "hero" | "footer";
}) {
  const { ui, siteLocale } = await getServerCopy();
  const wordmarks = {
    hero: {
      name: siteLocale === "en" ? "wordmark-hero-en.svg" : "wordmark-hero.svg",
      className: "studio-wordmark studio-hero-mark",
      sizes: "310px",
      eager: true,
    },
    footer: {
      name:
        siteLocale === "en" ? "wordmark-hero-en.svg" : "wordmark-footer.svg",
      className:
        "studio-wordmark " +
        (siteLocale === "en" ? "aspect-404/64" : "aspect-344/91"),
      sizes: "308px",
    },
  };

  return <Art {...wordmarks[variant]} alt={ui.brand} />;
}
