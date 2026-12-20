import type { ReactNode } from "react";
import { StudioPage } from "./landing";
export default function ContentLayout({ children }: { children: ReactNode }) {
  return <StudioPage showServices>{children}</StudioPage>;
}
