import { Art, Portrait } from "../components/art";
import { SectionHeading } from "../components/section-heading";
import { approaches, sections } from "../server-copy";

type ProcessLayer =
  | {
      name: string;
      layer: "mark" | "figure" | "texture";
      unoptimized?: boolean;
    }
  | { layer: "figure"; portrait: "right" };

const processScenes: Record<
  (typeof approaches)[number]["art"],
  readonly ProcessLayer[]
> = {
  strategy: [
    { name: "process-strategy-mark.svg", layer: "mark" },
    { layer: "figure", portrait: "right" },
  ],
  design: [
    { name: "process-design-mark.svg", layer: "mark" },
    { name: "process-design-grid.svg", layer: "texture" },
    {
      name: "process-design-hand@2x.webp",
      layer: "figure",
      unoptimized: true,
    },
  ],
  development: [
    { name: "process-development-cube.webp", layer: "mark" },
    {
      name: "process-development-hands@2x.webp",
      layer: "figure",
      unoptimized: true,
    },
  ],
};

const processStepStyles = {
  strategy: "studio-step-strategy",
  design: "studio-step-design",
  development: "studio-step-development",
};

export function Approach() {
  return (
    <section
      id="approach"
      aria-labelledby="approach-title"
      className="studio-shell bg-studio-white pt-[calc(196*var(--u))] pb-[calc(224*var(--u))] studio-mobile:pt-18 studio-mobile:pb-16"
    >
      <SectionHeading id="approach-title" {...sections.approach} stars />
      <ol className="isolate mx-auto mt-[calc(88*var(--u))] grid w-full max-w-[calc(899*var(--u))] gap-[calc(65*var(--u))] studio-mobile:mt-[2.6rem] studio-mobile:max-w-none studio-mobile:gap-[1.3rem]">
        {approaches.map(({ number, title, description, art }) => (
          <li
            key={number}
            className={
              processStepStyles[art] +
              " studio-step grid min-h-[calc(203*var(--u))] gap-[calc(10*var(--u))] studio-mobile:min-h-34"
            }
          >
            <div className="studio-step-label flex items-center justify-between gap-[0.35rem] leading-[1.32] studio-mobile:flex-col studio-mobile:items-start studio-mobile:justify-center">
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
              <span className="text-[clamp(2.7rem,calc(94*var(--u)),5.875rem)] leading-none font-semibold text-[#080908] studio-mobile:order-first studio-mobile:text-4xl">
                {number}
              </span>
              <span
                className="studio-card-wave"
                data-tone={art === "development" ? "rose" : undefined}
                aria-hidden="true"
              />
            </div>
            <div className="studio-step-art">
              <div className="studio-step-scene">
                {processScenes[art].map((scene) =>
                  "portrait" in scene ? (
                    <Portrait
                      key={scene.layer}
                      side={scene.portrait}
                      className="studio-step-figure"
                    />
                  ) : (
                    <Art
                      key={scene.layer}
                      name={scene.name}
                      className={"studio-step-" + scene.layer}
                      sizes="(max-width: 640px) 80vw, 40vw"
                      unoptimized={scene.unoptimized}
                    />
                  ),
                )}
                {art !== "development" && (
                  <>
                    <span className="studio-step-light-start" aria-hidden />
                    <span className="studio-step-light-end" aria-hidden />
                  </>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
