import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { DetailFrame } from "@/app/_landing/components/detail-frame";
import { ContentBody } from "@/app/_components/content-body";
import type { Article } from "@/lib/content/types";
import { getCopy } from "@/lib/i18n/messages";
import { ArticleDate, ArticleMeta } from "./article-meta";
import { Gallery } from "@/app/_landing/components/gallery";
import { Contents } from "./contents";

type ArticleFields = Pick<
  Article,
  | "slug"
  | "title"
  | "description"
  | "category"
  | "coverImage"
  | "publishedAt"
  | "updatedAt"
  | "locale"
  | "body"
>;

export function ArticleView({
  article,
  navigation,
  sidebar,
  related,
  maskDraft,
  imageUrls,
  fields,
  children,
}: {
  article: ArticleFields;
  navigation: ReactNode;
  sidebar: ReactNode;
  related: { slug: string; card: ReactNode }[];
  children?: ReactNode;
  maskDraft?: boolean;
  imageUrls?: Map<string, string>;
  fields?: {
    title: ReactNode;
    category: ReactNode;
    description: ReactNode;
    date: ReactNode;
    cover: ReactNode;
    body: ReactNode;
  };
}) {
  const { locale, body, coverImage } = article;
  const { blog } = getCopy(locale);
  const fa = locale === "fa";
  const others = related.filter((item) => item.slug !== article.slug);
  return (
    <>
      <article
        data-editing={fields ? true : undefined}
        data-clarity-mask={maskDraft || undefined}
      >
        <DetailFrame
          path="/blog"
          navigation={navigation}
          back={
            <Link className="studio-pill" href="/blog">
              {fa ? "بازگشت" : "Back"}
            </Link>
          }
          label={fields?.category ?? article.category}
          title={fields?.title ?? article.title}
          meta={
            <ArticleMeta
              locale={locale}
              body={body.value}
              date={
                fields?.date ?? (
                  <ArticleDate locale={locale} date={article.publishedAt} />
                )
              }
            />
          }
          cover={
            fields?.cover ??
            (coverImage ? (
              <Image
                {...coverImage}
                src={imageUrls?.get(coverImage.src) ?? coverImage.src}
                loading="eager"
                sizes="(max-width:760px) 90vw, 42vw"
              />
            ) : (
              <Image
                src="/images/social/tactic-studio.png"
                width={1200}
                height={630}
                alt=""
              />
            ))
          }
        >
          <p className="studio-text mt-5">
            {fields?.description ?? article.description}
          </p>
          <p className="mt-5 text-sm">
            {blog.editorial}{" "}
            {article.updatedAt && (
              <>
                {blog.updated}{" "}
                <ArticleDate locale={locale} date={article.updatedAt} />
              </>
            )}
          </p>
        </DetailFrame>
        <div className="studio-shell article-columns">
          <div>
            <Contents
              source={body.value}
              title={fa ? "آنچه در این مطلب خواهید خواند" : "In this article"}
            />
            <div id="article-body" className="blog-prose">
              {fields?.body ?? (
                <ContentBody body={body} imageUrls={imageUrls} />
              )}
            </div>
          </div>
          {sidebar}
        </div>
        {children}
      </article>
      {others.length > 0 && (
        <section className="studio-shell editorial-section">
          <h2 className="studio-title mb-14">
            {fa ? "مطالب مرتبط" : blog.next}
          </h2>
          <Gallery label={blog.next}>{others.map(({ card }) => card)}</Gallery>
        </section>
      )}
    </>
  );
}
