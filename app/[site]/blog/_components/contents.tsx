import Markdown from "react-markdown";
export function Contents({ title, source }: { title: string; source: string }) {
  return (
    <nav aria-label={title} className="mb-12 not-has-[li]:hidden">
      <h2 className="studio-subtitle mb-5">{title}</h2>
      <ul className="grid gap-4 text-lg text-studio-sage lg:gap-[30px] lg:text-2xl lg:leading-8">
        <Markdown
          skipHtml
          allowedElements={["h2", "em", "strong", "code"]}
          components={{
            h2: ({ node, children }) => (
              <li>
                <a
                  href={"#section-" + node?.position?.start.line}
                  className="underline-offset-4 hover:underline"
                >
                  {children}
                </a>
              </li>
            ),
          }}
        >
          {source}
        </Markdown>
      </ul>
    </nav>
  );
}
