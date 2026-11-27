/** Only Markdown is implemented. Never silently substitute it for a requested CMS. */
export function readContentSource(value: string | undefined): "markdown" {
  if (!value || value === "markdown") return "markdown";
  throw new Error(
    "CONTENT_SOURCE must currently be markdown. Sanity and Payload adapters are planned but are not connected.",
  );
}
