import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { LanguageSwitch } from "@/app/_components/language-switch";
import { blog, ui } from "@/app/_landing/server-copy";
import { blogFeedUrl } from "@/lib/content/blog-site";
import { siteLocale } from "@/lib/i18n/server";

const linkClass =
  "inline-flex min-h-11 items-center rounded-sm text-sm font-semibold underline-offset-4 hover:underline";

export default function BlogLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-white font-studio-body text-studio-ink ltr:[word-spacing:0.06em]">
      <header className="mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 px-6 py-6 md:grid-cols-[1fr_auto_1fr] md:px-10 md:py-9">
        <Link href="/" className="w-fit rounded-sm">
          <Image
            src={
              siteLocale === "en"
                ? "/images/landing/wordmark-en-nav.svg"
                : "/images/landing/wordmark-nav.svg"
            }
            alt={ui.brand}
            width={siteLocale === "en" ? 111 : 112}
            height={26}
            loading="eager"
          />
        </Link>
        <nav
          aria-label={ui.mainNavigation}
          className="col-span-2 row-start-2 flex justify-center gap-8 md:col-span-1 md:col-start-2 md:row-start-1"
        >
          <Link className={linkClass} href="/">
            {ui.home}
          </Link>
          <Link className={linkClass} href="/projects">
            {ui.work}
          </Link>
          <Link
            className={linkClass + " text-studio-focus"}
            href="/blog"
            aria-current="location"
          >
            {blog.title}
          </Link>
        </nav>
        <div className="col-start-2 row-start-1 justify-self-end md:col-start-3">
          <LanguageSwitch path="/blog" />
        </div>
      </header>
      {children}
      <footer className="mx-3 mt-20 rounded-t-[2rem] bg-canvas px-6 py-10 md:mx-5 md:mt-28 md:px-10">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-8 gap-y-4 text-sm text-muted">
          <p>{blog.editorial}</p>
          <nav aria-label={blog.title} className="flex flex-wrap gap-x-6">
            <Link className={linkClass} href="/blog">
              {blog.allArticles}
            </Link>
            {blogFeedUrl && (
              <a className={linkClass} href={blogFeedUrl}>
                {blog.feed}
              </a>
            )}
            <Link className={linkClass} href="/#contact">
              {blog.contact}
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
