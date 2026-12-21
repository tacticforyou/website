import Image, { type StaticImageData } from "next/image";
import { imageQuality } from "@/lib/image-quality";
import heroAi from "@/public/images/landing/hero-ai-art.webp";
import webBackground from "@/public/images/landing/services-web-background.webp";
import portraitRight from "@/public/images/landing/shared-portrait-right.webp";
import portrait from "@/public/images/landing/shared-portrait.webp";
import webPhone from "@/public/images/landing/shared-web-phone.webp";
import teamCenter from "@/public/images/landing/team-portrait-center.webp";
import teamLeft from "@/public/images/landing/team-portrait-left.webp";
import teamRight from "@/public/images/landing/team-portrait-right.webp";
import yearsStars from "@/public/images/landing/years-stars.webp";
import { InitialArtworkImage } from "./initial-artwork-image";

const rasterArtwork: Readonly<Partial<Record<string, StaticImageData>>> = {
  "hero-ai-art.webp": heroAi,
  "services-web-background.webp": webBackground,
  "shared-portrait-right.webp": portraitRight,
  "shared-portrait.webp": portrait,
  "shared-web-phone.webp": webPhone,
  "team-portrait-center.webp": teamCenter,
  "team-portrait-left.webp": teamLeft,
  "team-portrait-right.webp": teamRight,
  "years-stars.webp": yearsStars,
};

export type ArtProps = {
  name: string;
  className?: string;
  imageClassName?: string;
  alt?: string;
  sizes?: string;
  eager?: boolean;
  unoptimized?: boolean;
};

export function Art({
  name,
  className = "",
  imageClassName = "object-contain",
  alt = "",
  sizes = "30vw",
  eager = false,
  unoptimized = false,
  preview,
}: ArtProps & { preview?: `data:image/${string}` }) {
  const image = rasterArtwork[name];

  if (image && preview) {
    return (
      <InitialArtworkImage
        src={image}
        preview={preview}
        className={"studio-art " + className}
        imageClassName={imageClassName}
        alt={alt}
        sizes={sizes}
        unoptimized={unoptimized}
      />
    );
  }

  return (
    <span className={"studio-art " + className}>
      <Image
        src={image ?? "/images/landing/" + name}
        alt={alt}
        fill
        sizes={sizes}
        quality={imageQuality}
        unoptimized={unoptimized}
        loading={eager ? "eager" : undefined}
        className={imageClassName}
      />
    </span>
  );
}

export function Wave({
  name = "edge-wave.svg",
  className = "",
}: {
  name?: string;
  className?: string;
}) {
  return (
    <Art className={"studio-wave " + className} name={name} sizes="360px" />
  );
}

export type PortraitProps = Pick<ArtProps, "className" | "eager"> & {
  side?: "left" | "right";
};

export function portraitProps({
  className,
  eager,
  side = "left",
}: PortraitProps): ArtProps {
  const right = side === "right";
  return {
    name: right ? "shared-portrait-right.webp" : "shared-portrait.webp",
    className: `${right ? "aspect-328/838" : "aspect-4/3"} ${className ?? ""}`,
    sizes: right
      ? "(max-width: 1305px) 270px, (max-width: 1920px) 21vw, 397px"
      : "(max-width: 760px) 1320px, (max-width: 1305px) 1315px, (max-width: 1920px) 101vw, 1934px",
    eager,
  };
}

export function Portrait(props: PortraitProps) {
  return <Art {...portraitProps(props)} />;
}
