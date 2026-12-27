import type { ReactNode } from "react";
import { EditorialWaterBackground } from "./water-background";

export function DetailFrame({
  path,
  navigation,
  back,
  label,
  meta,
  title,
  subtitle,
  children,
  cover,
}: {
  path: string;
  navigation?: ReactNode;
  back?: ReactNode;
  label: ReactNode;
  meta: ReactNode;
  title: ReactNode;
  subtitle?: string;
  children?: ReactNode;
  cover: ReactNode;
}) {
  return (
    <div id="top" className="detail-hero" data-section={path}>
      <EditorialWaterBackground layout="detail" />
      {navigation}
      <header className="studio-shell detail-intro">
        <div>
          <div className="detail-meta flex flex-wrap items-center gap-x-6 gap-y-3">
            {back}
            <span>{label}</span>
            {meta}
          </div>
          <h1 className="studio-title">
            {title}
            {subtitle && <span>{subtitle}</span>}
          </h1>
          {children}
        </div>
        <div className="detail-cover">{cover}</div>
      </header>
    </div>
  );
}
