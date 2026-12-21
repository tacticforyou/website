const summaries: Record<string, string> = {
  corporate: "وقتی می‌خواهید کسب‌وکار را با وضوح و اعتبار معرفی کنید",
  shop: "وقتی فروش اولویت اصلی است.",
};

export function WebDescription({
  option,
  children,
}: {
  option?: string;
  children: string;
}) {
  const summary = option && summaries[option];
  if (!summary) return children;
  return (
    <>
      <span className="studio-mobile:hidden">{children}</span>
      <span className="hidden studio-mobile:inline">{summary}</span>
    </>
  );
}
