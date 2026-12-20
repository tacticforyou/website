export const serviceKeys = ["web", "brand", "ai", "content"] as const;
export type ServiceKey = (typeof serviceKeys)[number];
export function servicePath(key: string) {
  return "/services/" + key;
}
export function navigationPath(href: string) {
  switch (href) {
    case "#top":
      return "/";
    case "#work":
      return "/projects";
    case "#approach":
      return "/#team";
    case "#services":
      return "/#services";
    default:
      return href;
  }
}
