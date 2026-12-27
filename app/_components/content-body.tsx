import Image from "next/image";
import Markdown from "react-markdown";
import type { ContentBody as Body } from "@/lib/content/types";

export function ContentBody({
  body,
  lineOffset = 0,
  imageUrls,
}: {
  body: Body;
  lineOffset?: number;
  imageUrls?: Map<string, string>;
}) {
  switch (body.format) {
    case "markdown":
      return (
        <Markdown
          skipHtml
          components={{
            h2: ({ node, children }) => (
              <h2
                id={
                  "section-" + (lineOffset + (node?.position?.start.line ?? 1))
                }
              >
                {children}
              </h2>
            ),
            img: ({ src, alt }) =>
              typeof src === "string" &&
              /^\/images\/blog\/[a-z0-9-]+\.webp$/.test(src) ? (
                <Image
                  className="my-10 h-auto w-full rounded-(--studio-radius)"
                  src={imageUrls?.get(src) ?? src}
                  width={1024}
                  height={768}
                  sizes="(max-width:760px) 90vw, 45vw"
                  alt={alt ?? ""}
                />
              ) : null,
          }}
        >
          {body.value}
        </Markdown>
      );
  }
  const format: never = body.format;
  throw new Error(`Unsupported content body format: ${format}`);
}
