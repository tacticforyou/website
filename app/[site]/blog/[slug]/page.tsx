import { siteSettings } from "@/lib/i18n/locales";
import { getServerCopy } from "@/app/_landing/server-copy";
import Image from "next/image";
import { DetailHero } from "@/app/_landing/components/collection";
import { StudioLockup } from "@/app/_landing/components/studio-wordmark";
import { ServiceCards } from "@/app/_landing/sections/services";
import { ConsultationLink } from "@/app/_landing/components/actions";
import { Art } from "@/app/_landing/components/art";
import { Contents } from "../_components/contents";
import { getPortfolio } from "@/app/_landing/portfolio-projects";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentBody } from "@/app/_components/content-body";
import { getArticleBySlug, getPublishedArticles } from "@/lib/content/articles";
import {
  articleMetadata,
  articleStructuredData,
} from "@/lib/content/article-publication";
import type { Article } from "@/lib/content/types";
import { ArticleDate, ArticleMeta } from "../_components/article-meta";
import { ArticleList } from "../_components/article-list";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams({
  params,
}: {
  params: { site: string };
}) {
  const { siteLocale } = siteSettings(params.site);
  return (await getPublishedArticles(siteLocale)).map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { siteLocale, siteUrl, blogFeedUrl, ui } = await getServerCopy();
  const { slug } = await params;
  const article = await getArticleBySlug(slug, siteLocale);
  if (!article) {
    return { title: ui.notFoundTitle, robots: { index: false, follow: false } };
  }
  return articleMetadata(article, siteUrl, blogFeedUrl);
}

async function ArticleDetails({ article }: { article: Article }) {
  const { siteLocale, blog, sections, ui, siteUrl, seo } =
    await getServerCopy();
  const { portfolioProjects } = await getPortfolio();
  const others = (await getPublishedArticles(siteLocale)).filter(
    (item) => item.slug !== article.slug,
  );
  const fa = siteLocale === "fa";
  return (
    <>
      <article>
        <DetailHero
          path="/blog"
          back="/blog"
          label={article.category}
          title={article.title}
          meta={<ArticleMeta article={article} />}
          cover={
            article.coverImage ? (
              <Image
                {...article.coverImage}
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
            )
          }
        >
          <p className="studio-text mt-5">{article.description}</p>
          <p className="mt-5 text-sm">
            {blog.editorial}{" "}
            {article.updatedAt && (
              <>
                {blog.updated} <ArticleDate date={article.updatedAt} />
              </>
            )}
          </p>
        </DetailHero>
        <div className="studio-shell article-columns">
          <div>
            <Contents
              source={article.body.value}
              title={fa ? "آنچه در این مطلب خواهید خواند" : "In this article"}
            />
            <div id="article-body" className="blog-prose">
              <ContentBody body={article.body} />
            </div>
          </div>
          <aside>
            <div className="sidebar-panel mb-14 text-center">
              <div className="article-lockup relative mx-auto w-[58%] max-w-52 translate-x-[30%]">
                <StudioLockup />
                <Art
                  name="spark.webp"
                  className="absolute -top-[110%] -left-[86%] aspect-[188/155] w-[93%]"
                />
              </div>
              <h2 className="sr-only">{blog.outro}</h2>
              <p className="studio-text article-invite mt-9 mb-[calc(47*var(--u))] text-start">
                {blog.outroDescription}{" "}
                {fa && <strong>چه مسیری منطقی‌تر است.</strong>}
              </p>
              <ConsultationLink />
            </div>
            <div className="article-resources">
              <h2 className="studio-subtitle">
                {fa ? "خدمات تاکتیک" : ui.ourServices}
              </h2>
              <p className="studio-text mt-2 mb-7">
                {fa
                  ? "طراحی وب و اپلیکیشن، برندینگ، هوش مصنوعی و تولید محتوا."
                  : "From the first idea through design and development."}
              </p>
              <ServiceCards compact />
              <h2 className="studio-subtitle mt-12 mb-6">
                {fa ? "پروژه‌های اخیر" : ui.work}
              </h2>
              {fa && (
                <p className="studio-text mb-7">
                  {sections.portfolio.description}
                </p>
              )}
              <Link
                href="/projects"
                className="sidebar-panel grid grid-cols-2 gap-3"
              >
                {portfolioProjects.slice(0, 2).map((p) => (
                  <Image
                    key={p.name}
                    src={p.image.src}
                    width={p.image.width}
                    height={p.image.height}
                    alt={p.alt}
                    className="aspect-4/3 w-full rounded-2xl object-cover p-4"
                    style={{ background: p.color }}
                    sizes="220px"
                  />
                ))}
                <span className="studio-pill col-span-2 w-full">
                  {fa ? "همه نمونه کار ها" : ui.allProjects}
                </span>
              </Link>
            </div>
          </aside>
        </div>
        {siteUrl && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(
                articleStructuredData(article, siteUrl, seo.siteName),
              ).replace(/</g, "\\u003c"),
            }}
          />
        )}
      </article>
      {others.length > 0 && (
        <section className="studio-shell editorial-section">
          <h2 className="studio-title mb-14">
            {fa ? "مطالب مرتبط" : blog.next}
          </h2>
          <ArticleList articles={others} compact />
        </section>
      )}
    </>
  );
}
// Keep the previous page visible until the complete prefetched detail is ready.
export default async function ArticlePage({ params }: Props) {
  const { siteLocale } = await getServerCopy();
  const { slug } = await params;
  const article = await getArticleBySlug(slug, siteLocale);
  if (!article) notFound();
  return <ArticleDetails article={article} />;
}
