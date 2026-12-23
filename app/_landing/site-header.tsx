import { getServerCopy } from "@/app/_landing/server-copy";
import Link from "next/link";
import { ConsultationLink } from "./components/actions";
import { Art, Portrait } from "./components/server-art";
import { HeroWaterBackground } from "./components/hero-water-background";
import { LanguageSwitch } from "@/app/_components/language-switch";
import { HeaderMenu } from "./header-menu";

export async function SiteHeader({ path = "/" }: { path?: string }) {
  const { siteLocale, ui, serviceTitles } = await getServerCopy();
  return (
    <header className="relative z-3 mx-auto grid min-h-[calc(48*var(--u))] w-[min(calc(100%-3rem),calc(1062*var(--u)))] grid-cols-[auto_1fr_auto] items-center gap-4 min-[761px]:ltr:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] studio-condensed:gap-[0.7rem] studio-mobile:w-[calc(100%-2rem)] studio-mobile:grid-cols-[1fr_auto]">
      <Link href="/" className="studio-nav-brand justify-self-start">
        <Art
          className="aspect-112/26 w-[calc(112*var(--u))]"
          name={
            siteLocale === "en" ? "wordmark-en-nav.svg" : "wordmark-nav.svg"
          }
          alt={ui.brand}
          sizes="112px"
          eager
        />
      </Link>
      <HeaderMenu
        serviceTitles={serviceTitles}
        chevron={
          <Art
            className="studio-nav-chevron"
            name="nav-chevron.svg"
            sizes="18px"
            eager
          />
        }
      >
        <div className="flex items-center justify-end gap-2 min-[761px]:justify-self-end studio-mobile:flex-wrap">
          <LanguageSwitch path={path} />
          <ConsultationLink header />
        </div>
      </HeaderMenu>
    </header>
  );
}

export function Faces() {
  return (
    <HeroWaterBackground>
      <Portrait className="studio-hero-face studio-hero-face-left" eager />
      <span className="studio-hero-face studio-hero-face-right">
        <Portrait side="right" className="studio-hero-right-art" eager />
      </span>
    </HeroWaterBackground>
  );
}
