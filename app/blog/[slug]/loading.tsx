import { blog } from "@/app/_landing/server-copy";

export default function ArticleLoading() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-20 md:px-10">
      <output className="block text-lg">{blog.loading}</output>
    </main>
  );
}
