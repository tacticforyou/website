import Markdown from "react-markdown";
import type { ContentBody as Body } from "@/lib/content/types";

export function ContentBody({ body }: { body: Body }) {
  switch (body.format) {
    case "markdown":
      return <Markdown skipHtml>{body.value}</Markdown>;
  }
  const format: never = body.format;
  throw new Error(`Unsupported content body format: ${format}`);
}
