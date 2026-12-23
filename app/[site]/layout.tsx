import Script from "next/script";
import type { Metadata } from "next";
import { OverlayScrollbar } from "@/app/_components/overlay-scrollbar";
import { Clarity } from "@/app/_components/clarity";
import localFont from "next/font/local";
import { getServerCopy } from "@/app/_landing/server-copy";
import "../globals.css";
import { LocaleProvider } from "@/app/_components/locale-provider";
import { getSite } from "@/lib/i18n/server";
import { localeSettings, sites } from "@/lib/i18n/locales";

const peyda = localFont({
  src: [
    { path: "../_landing/fonts/peyda-light.woff2", weight: "300" },
    { path: "../_landing/fonts/peyda-regular.woff2", weight: "400" },
    { path: "../_landing/fonts/peyda-semibold.woff2", weight: "600" },
    { path: "../_landing/fonts/peyda-bold.woff2", weight: "700" },
    { path: "../_landing/fonts/peyda-black.woff2", weight: "900" },
  ],
  variable: "--font-peyda",
  display: "swap",
  preload: true,
  adjustFontFallback: "Arial",
});

const yekan = localFont({
  src: "../_landing/fonts/yekan-bakh-fanum.woff2",
  variable: "--font-yekan",
  display: "swap",
  preload: true,
  adjustFontFallback: "Arial",
});

const geist = localFont({
  src: [
    { path: "../_landing/fonts/geist-normal.woff2", style: "normal" },
    { path: "../_landing/fonts/geist-italic.woff2", style: "italic" },
  ],
  weight: "100 900",
  variable: "--font-geist",
  display: "swap",
  preload: true,
});

export function generateStaticParams() {
  return sites.map((site) => ({ site }));
}

export async function generateMetadata(): Promise<Metadata> {
  const { siteUrl, seo } = await getServerCopy();
  return {
    metadataBase: siteUrl,
    title: { default: seo.siteName, template: `%s | ${seo.siteName}` },
    description: seo.homeDescription,
    robots: siteUrl ? undefined : { index: false, follow: false },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/[site]">) {
  const { siteLocale } = await getSite();
  return (
    <html
      lang={siteLocale}
      dir={localeSettings[siteLocale].direction}
      className={`${peyda.variable} ${yekan.variable} ${geist.variable}`}
      data-scroll-behavior="smooth"
    >
      <head>
        <Script src="/consultation-bootstrap.js" strategy="beforeInteractive" />
      </head>
      <body id="site-page">
        <LocaleProvider locale={siteLocale}>{children}</LocaleProvider>
        <Clarity />
        <OverlayScrollbar
          controls="site-page"
          label={siteLocale === "fa" ? "پیمایش صفحه" : "Page scroll"}
        />
      </body>
    </html>
  );
}
