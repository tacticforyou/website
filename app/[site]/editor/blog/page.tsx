import { Suspense } from "react";
import { join } from "node:path";
import type { Metadata } from "next";
import {
  articleImagePaths,
  type MarkdownArticle,
} from "@/lib/content/article-draft";
import sharp from "sharp";
import { readMarkdownArticles } from "@/lib/content/providers/markdown-articles";
import { ArticleSidebar } from "../../blog/_components/article-sidebar";
import { getServerCopy } from "@/app/_landing/server-copy";
import { SiteHeader } from "@/app/_landing/site-header";
import BlogLayout from "../../blog/layout";
import { getRelatedCards } from "../../blog/_components/article-list";
import { BlogEditor, EditorArticle } from "./blog-editor";
import "./editor.css";

export async function generateMetadata(): Promise<Metadata> {
  const { siteLocale } = await getServerCopy();
  return {
    title: siteLocale === "fa" ? "ویرایشگر بلاگ" : "Blog editor",
    robots: { index: false, follow: false },
  };
}

async function blogImages(articles: MarkdownArticle[]) {
  const paths = new Set(
    articles.flatMap((article) => [
      ...articleImagePaths(article.markdown, article.coverImage),
    ]),
  );
  return Promise.all(
    [...paths].map(async (src) => {
      const { width, height } = await sharp(
        join(process.cwd(), "public", src),
      ).metadata();
      return { src, width, height, alt: "" };
    }),
  );
}

export default async function EditorPage() {
  const { siteLocale } = await getServerCopy();
  const fa = siteLocale === "fa";
  return (
    <Suspense
      fallback={
        <p className="p-8">
          {fa ? "در حال آماده‌سازی ویرایشگر…" : "Loading editor…"}
        </p>
      }
    >
      <EditorContent fa={fa} />
    </Suspense>
  );
}

async function EditorContent({ fa }: { fa: boolean }) {
  const [related, records] = await Promise.all([
    getRelatedCards(),
    readMarkdownArticles(join(process.cwd(), "content/blog"), fa ? "fa" : "en"),
  ]);
  // Filter on the server before building either client prop. Keep all sites
  // on the published records so re-export preserves their front matter.
  const articles = records.filter((record) => record.status === "published");
  const images = await blogImages(articles);
  return (
    <BlogEditor
      articles={articles}
      images={images}
      articlePage={
        <BlogLayout>
          <EditorArticle
            navigation={<SiteHeader path="/blog" />}
            sidebar={<ArticleSidebar />}
            related={related}
          />
        </BlogLayout>
      }
      example={{
        title: fa
          ? "چطور حس خنکی را در عکس ثبت کنیم؟"
          : "How do you photograph a cold drink?",
        slug: "photographing-cold-drinks",
        category: fa ? "عکاسی محصول" : "Product photography",
        description: fa
          ? "از نور پشت شیشه تا قطره‌های ریز روی لیوان، چند انتخاب ساده حس یک عصر تابستانی را به قاب می‌آورد."
          : "Backlight, a few beads of water and a little space between glasses can bring a summer afternoon into the frame.",
        publishedAt: "",
        coverImage: {
          src: "/images/blog/glass.webp",
          width: 1024,
          height: 576,
          alt: fa
            ? "بطری قرمز و دو لیوان نوشیدنی روی زمینهٔ آبی"
            : "A red bottle and two drinks against blue",
        },
        blocks: [
          {
            id: "light",
            kind: "h2",
            text: fa
              ? "از نور پشت لیوان شروع کنید"
              : "Start with light behind the glass",
          },
          {
            id: "intro",
            kind: "paragraph",
            text: fa
              ? "لیوان را کنار پنجره بگذارید و از سمت سایه به آن نگاه کنید. حالا کمی جابه‌جایش کنید تا لبهٔ شیشه روشن شود و رنگ نوشیدنی از دل سایه بیرون بیاید."
              : "Place the glass by a window and look at it from the shaded side. Move it a little until the edge catches the light and the colour of the drink comes through.",
          },
          {
            id: "tip",
            kind: "quote",
            text: fa
              ? "قبل از اضافه کردن یخ، نور و زاویهٔ دوربین را با لیوان خالی امتحان کنید."
              : "Test the light and angle with an empty glass before adding ice.",
          },
        ],
      }}
    />
  );
}
