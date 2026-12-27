import { DetailFrame } from "./detail-frame";
import { getServerCopy } from "@/app/_landing/server-copy";
import { EditorialWaterBackground } from "./water-background";
import Link from "next/link";
import type { ReactNode } from "react";
import { SiteHeader } from "../site-header";
import { ConsultationLink } from "./actions";
import { Wave, Art } from "./art";

export function CollectionHero({
  path,
  title,
  subtitle,
  description,
  children,
}: {
  path: string;
  title: string;
  subtitle: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div id="top" data-section={path} className="studio-band collection-hero">
      <EditorialWaterBackground layout="collection" />
      <SiteHeader path={path} />
      <div className="collection-intro">
        <h1 className="studio-title">
          {title}
          {path === "/projects" && (
            <Art name="spark.webp" className="title-badge" />
          )}
          <span>{subtitle}</span>
        </h1>
        <div className="collection-lead">
          {path === "/projects" && <ConsultationLink />}
          <p>{description}</p>
        </div>
        {children}
      </div>
      <Wave />
    </div>
  );
}
export async function DetailHero({
  path,
  back,
  label,
  meta,
  title,
  subtitle,
  children,
  cover,
}: {
  path: string;
  back: string;
  label: string;
  meta: ReactNode;
  title: string;
  subtitle?: string;
  children?: ReactNode;
  cover: ReactNode;
}) {
  const { siteLocale } = await getServerCopy();
  return (
    <DetailFrame
      path={path}
      navigation={<SiteHeader path={path} />}
      back={
        <Link className="studio-pill" href={back}>
          {siteLocale === "fa" ? "بازگشت" : "Back"}
        </Link>
      }
      label={label}
      title={title}
      subtitle={subtitle}
      meta={meta}
      cover={cover}
    >
      {children}
    </DetailFrame>
  );
}
