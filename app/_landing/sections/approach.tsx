import { getServerCopy } from "@/app/_landing/server-copy";
import { Art, Portrait } from "../components/art";
import { SectionHeading } from "../components/section-heading";

const processScenes = {
  strategy: [{ name: "process-strategy-mark.svg", layer: "mark" }],
  design: [
    { name: "process-design-mark.svg", layer: "mark" },
    { name: "process-design-grid.svg", layer: "texture" },
  ],
  development: [{ name: "process-development-cube.webp", layer: "mark" }],
};
export async function Approach() {
  const { approaches, sections } = await getServerCopy();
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
              "studio-step-" +
              art +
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
                <div className="studio-step-background">
                  {processScenes[art].map((scene) => (
                    <Art
                      key={scene.layer}
                      name={scene.name}
                      className={"studio-step-" + scene.layer}
                      sizes="(max-width: 640px) 80vw, 40vw"
                    />
                  ))}
                </div>
                {art === "strategy" ? (
                  <Portrait side="right" className="studio-step-figure" />
                ) : (
                  <Art
                    name={
                      art === "design"
                        ? "process-design-hand@2x.webp"
                        : "process-development-hands@2x.webp"
                    }
                    className="studio-step-figure"
                    unoptimized
                  />
                )}
                {art !== "development" && (
                  <div className="studio-step-lights" aria-hidden>
                    <span className="studio-step-light-start" />
                    <span className="studio-step-light-end" />
                  </div>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
