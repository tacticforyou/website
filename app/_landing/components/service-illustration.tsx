import { FloatingBadge } from "./hero-brand-card";
import { siteLocale } from "@/lib/i18n/server";
import { Art, Portrait } from "./art";
import { Billboard, SocialPost, StoryPhone } from "./service-art";
const fa = siteLocale === "fa";
// These layers fill an image mask. Free-standing artwork keeps its full silhouette.
const framedLayers = new Set([
  "frames",
  "scene",
  "channel",
  "series",
  "magazine",
  "story",
  "reel",
  "pencils",
  "brush",
]);
const contentArtwork = ["magazine", "story", "reel", "pencils"];
export const scenes = {
  web: {
    hero: ["monitor", "handset", "smartwatch"],
    cards: [["bench"], ["shop", "delivery"], ["display"], ["watch", "traffic"]],
    detail: [],
  },
  content: {
    hero: ["post", "stories", "stickers", "spark"],
    cards: [
      [
        "calendar",
        "calendar-camera.svg",
        "calendar-chat.svg",
        "calendar-video.svg",
      ],
      contentArtwork,
      ["tablet"],
      ["story", "reel", "publish"],
    ],
    detail: contentArtwork,
  },
  brand: {
    hero: ["billboard", "display", "stickers", "shared-web-phone", "spark"],
    cards: [
      ["brand-symbols.svg", "badge-outline.svg", "floating-badge"],
      ["palette", "wordmark-footer.svg"],
      ["cone", "lock", "marker"],
      ["billboard", "display", "stickers", "shared-web-phone"],
    ],
    detail: ["identities"],
  },
  ai: {
    hero: ["face", "ai-orbit.svg", "brain", "floating-badge"],
    cards: [
      ["posters", "deer", "paint"],
      ["frames", "film", "scene"],
      ["automation.svg"],
      ["brush"],
    ],
    detail: ["channel", "series", "channel-mark", "tactic-round.svg"],
  },
};
export function Illustration({
  layers,
  hero = false,
}: {
  layers: string[];
  hero?: boolean;
}) {
  return (
    <div className="scene" data-scene={layers[0]} aria-hidden="true" dir="ltr">
      {layers.map((layer) => {
        switch (layer) {
          case "floating-badge":
            return (
              <FloatingBadge
                className="piece hero-brand-badge"
                key={layer}
                eager={hero}
              />
            );
          case "billboard":
            return (
              <Billboard
                key={layer}
                className="piece billboard"
                eager={hero}
                sizes={
                  hero
                    ? "(max-width:760px) 90vw, 1030px"
                    : "(max-width:760px) 80vw, 520px"
                }
              />
            );
          case "stories":
            return (
              <StoryPhone
                key={layer}
                className="piece stories"
                eager={hero}
                sizes="(max-width:760px) 65vw, 525px"
              />
            );
          case "post":
            return <SocialPost hero key={layer} />;
          case "face":
            return <Portrait className="piece face" key={layer} eager />;
          case "calendar":
            return (
              <div className={"scene-chips " + layer} key={layer}>
                {["12", "11", "13"].map((day) => (
                  <span key={day}>
                    {Number(day).toLocaleString(fa ? "fa" : "en")}
                    <small>{fa ? "مهر" : "Oct"}</small>
                  </span>
                ))}
              </div>
            );
          case "palette":
            return (
              <div className={"scene-chips " + layer} key={layer}>
                {["#BCCAA3", "#949F80", "#1E201A"].map((color) => (
                  <span
                    key={color}
                    style={{
                      background: color,
                      color: color === "#BCCAA3" ? "#1e201a" : "white",
                    }}
                  >
                    {color}
                  </span>
                ))}
              </div>
            );
          case "posters":
            return (
              <div key={layer} className="poster-copy" dir={fa ? "rtl" : "ltr"}>
                <span>{fa ? "هویت بصری نامنسجم" : "Visual identity"}</span>
                <span>
                  {fa ? "رنگ و شکل اول از همه" : "Color and form first"}
                </span>
              </div>
            );
          case "film":
            return (
              <span key={layer} className="piece film">
                <Art
                  name="film.webp"
                  className="film-still"
                  imageClassName="object-cover"
                  sizes="(max-width:760px) 42vw, 290px"
                />
                <span className="film-duration" dir="ltr">
                  {fa ? "۰۰:۴۶" : "00:46"}
                </span>
              </span>
            );
          case "publish":
          case "traffic":
            return (
              <div key={layer} className="scene-chips traffic">
                <span>
                  {layer === "traffic"
                    ? fa
                      ? "+۲M"
                      : "+2M"
                    : fa
                      ? "۱۲K"
                      : "12K"}
                  <small>
                    {layer === "traffic"
                      ? fa
                        ? "کاربران فعال"
                        : "Active users"
                      : fa
                        ? "کاربران جدید"
                        : "New users"}
                  </small>
                </span>
                {layer === "traffic" ? (
                  <span>
                    {fa ? "+۳۰K" : "+30K"}
                    <small>{fa ? "درآمد این ماه" : "Monthly income"}</small>
                  </span>
                ) : (
                  <span>
                    <svg
                      width="48%"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 21V3m-8 8 8-8 8 8" />
                    </svg>
                  </span>
                )}
                {layer === "traffic" && (
                  <Art name="symbol.svg" className="watch-symbol" />
                )}
              </div>
            );
          default:
            return (
              <Art
                className={
                  "piece " +
                  (layer === "scene" ? "desert" : layer.split(".")[0])
                }
                key={layer}
                imageClassName={
                  framedLayers.has(layer) ? "object-cover" : "object-contain"
                }
                name={layer.includes(".") ? layer : layer + ".webp"}
                sizes={
                  hero
                    ? "(max-width:760px) 90vw, 720px"
                    : "(max-width:760px) 80vw, 520px"
                }
                eager={hero}
              />
            );
        }
      })}
    </div>
  );
}
