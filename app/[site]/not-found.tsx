import { getServerCopy } from "@/app/_landing/server-copy";
import Link from "next/link";
import { LanguageSwitch } from "@/app/_components/language-switch";

export default async function NotFound() {
  const { ui } = await getServerCopy();
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 px-6 py-12 font-studio-body">
      <p className="text-sm text-muted">404</p>
      <h1 className="text-4xl leading-tight font-bold">{ui.notFoundTitle}</h1>
      <p className="text-lg text-muted">{ui.notFoundDescription}</p>
      <div className="flex flex-wrap items-center gap-4">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center text-accent underline underline-offset-4"
        >
          {ui.backHome}
        </Link>
        <LanguageSwitch />
      </div>
    </main>
  );
}
