import { ui } from "../server-copy";
import { Art } from "./art";
import { siteLocale } from "@/lib/i18n/server";

const wordmarks = {
  hero: {
    name: siteLocale === "en" ? "wordmark-hero-en.svg" : "wordmark-hero.svg",
    className: "studio-wordmark studio-hero-mark",
    sizes: "310px",
    eager: true,
  },
  footer: {
    name: siteLocale === "en" ? "wordmark-hero-en.svg" : "wordmark-footer.svg",
    className:
      "studio-wordmark " +
      (siteLocale === "en" ? "aspect-404/64" : "aspect-344/91"),
    sizes: "308px",
  },
};

export function StudioWordmark({
  variant,
}: {
  variant: keyof typeof wordmarks;
}) {
  return <Art {...wordmarks[variant]} alt={ui.brand} />;
}
