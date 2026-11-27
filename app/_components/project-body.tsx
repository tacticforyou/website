import Markdown from "react-markdown";
import type { ProjectBody as Body } from "@/lib/content/types";

export function ProjectBody({ body }: { body: Body }) {
  switch (body.format) {
    case "markdown":
      return <Markdown skipHtml>{body.value}</Markdown>;
  }
  const format: never = body.format;
  throw new Error(`Unsupported project body format: ${format}`);
}
