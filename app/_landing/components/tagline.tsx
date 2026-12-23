import { getServerCopy } from "@/app/_landing/server-copy";
import { Art } from "./art";

export async function Tagline() {
  const { ui } = await getServerCopy();
  return (
    <p className="text-[max(0.79rem,calc(17*var(--u)))] leading-[1.6] font-light studio-mobile:text-balance">
      {ui.taglinePrefix}{" "}
      <strong className="relative mx-[0.12em] inline-block font-studio-display text-[1.32em] font-bold [font-synthesis:none]">
        {ui.taglineEmphasis}
        <Art
          className="studio-tagline-underline"
          name="tagline-hero-brush.svg"
        />
      </strong>{" "}
      <span className="whitespace-nowrap">{ui.taglineSuffix}</span>
    </p>
  );
}
