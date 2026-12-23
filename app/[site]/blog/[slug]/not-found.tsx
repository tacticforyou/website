import { getServerCopy } from "@/app/_landing/server-copy";
import Link from "next/link";

export default async function ArticleNotFound() {
  const { blog, ui } = await getServerCopy();
  return (
    <div className="mx-auto max-w-3xl px-6 py-20 md:py-28">
      <p className="text-sm text-muted">404</p>
      <h1 className="mt-5 text-4xl leading-snug font-bold">
        {ui.notFoundTitle}
      </h1>
      <p className="mt-5 text-lg leading-8 text-muted">
        {ui.notFoundDescription}
      </p>
      <Link
        href="/blog"
        className="mt-8 inline-flex min-h-11 items-center rounded-sm font-semibold text-studio-focus underline underline-offset-4"
      >
        {blog.allArticles}
      </Link>
    </div>
  );
}
