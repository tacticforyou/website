import { projectsForSite, type PortfolioSlug } from "@/content/portfolio";
import { cache } from "react";
import { getServerCopy } from "./server-copy";
import { projectArtwork } from "./project-artwork-data";
import type { PortfolioProject, Walkthrough } from "./portfolio-project";

const artwork = {
  prevaisor: {
    scene: projectArtwork.prevaisor,
    logo: {
      asset: "logo-previsore.svg",
      width: 277.772,
      height: 60.043,
      symbolWidth: 49,
    },
    image: {
      src: "/images/landing/previsore-project@2x.webp",
      width: 1388,
      height: 1092,
      cardBounds: [0, 1, 1387, 1092],
    },
    color: "#A0CDF7",
  },
  doshi: {
    scene: projectArtwork.doshi,
    logo: { asset: "logo-doshi.svg", width: 271, height: 57, symbolWidth: 66 },
    image: {
      src: "/images/landing/doshi-project.png",
      width: 2969,
      height: 2217,
      cardBounds: [150, 0, 2969, 2217],
    },
    color: "#D4B7AA",
  },
  radian: {
    scene: projectArtwork.radian,
    logo: { asset: "logo-radian.svg", width: 276, height: 62, symbolWidth: 41 },
    image: {
      src: "/images/landing/radian-robots-project.png",
      width: 3232,
      height: 2625,
      cardBounds: [0, 76, 3232, 2625],
    },
    color: "#A8CFAD",
  },
  uninect: {
    scene: projectArtwork.uninect,
    logo: {
      asset: "logo-uninect.svg",
      width: 787,
      height: 148.48,
      symbolWidth: 149,
    },
    image: {
      src: projectArtwork.uninect.poster.src,
      width: projectArtwork.uninect.poster.width,
      height: projectArtwork.uninect.poster.height,
      cardBounds: [
        0,
        0,
        projectArtwork.uninect.poster.width,
        projectArtwork.uninect.poster.height,
      ],
    },
    color: "#A7E7DD",
  },
  north: {
    scene: projectArtwork.north,
    logo: { asset: "logo-north.svg", width: 281, height: 52, symbolWidth: 52 },
    image: {
      src: "/images/landing/collision-centers-project.png",
      width: 3043,
      height: 2217,
      cardBounds: [88, 0, 2912, 2217],
    },
    color: "#F1D88D",
  },
  milan: {
    scene: projectArtwork.milan,
    logo: { asset: "logo-milan.svg", width: 206, height: 60, symbolWidth: 60 },
    image: {
      src: "/images/landing/milan-project.png",
      width: 716,
      height: 544,
      cardBounds: [51, 22, 716, 544],
    },
    color: "#C8CBD1",
  },
  puressis: {
    scene: projectArtwork.puressis,
    logo: {
      asset: "logo-puressis.svg",
      width: 271,
      height: 82,
      symbolWidth: 64,
    },
    image: {
      src: "/images/landing/puressis-project.png",
      width: 712,
      height: 492,
      cardBounds: [39, 0, 712, 492],
    },
    color: "#C9D3BE",
  },
} as const satisfies Record<
  Awaited<ReturnType<typeof getServerCopy>>["featured"][number]["art"],
  Omit<PortfolioProject, "name" | "alt">
>;
const laptopImage = {
  src: "/images/landing/laptop.webp",
  width: 1160,
  height: 653,
  // Align the laptop with the other slides. Its display extends past this frame.
  cardBounds: [224, 52, 936, 601],
  wide: true,
} as const;

function website(
  slug: PortfolioSlug,
  name: string,
  url: string,
  poster: string,
  logo: PortfolioProject["logo"],
  color: string,
  {
    background = "black",
    leftColor,
    video,
  }: { background?: string; leftColor?: string; video?: Walkthrough } = {},
) {
  return {
    slug,
    name,
    alt: name,
    image: laptopImage,
    preview: { url, poster: `/images/projects/${poster}`, background, video },
    logo,
    color,
    leftColor,
  } satisfies PortfolioProject & { slug: PortfolioSlug };
}

export const inshopa = {
  slug: "inshopa" as const,
  name: "Inshopa",
  logo: {
    asset: "logo-inshopa.svg",
    width: 3114,
    height: 889,
    symbolWidth: 890,
  },
};

export const socialPuppy = {
  slug: "social-puppy" as const,
  name: "Social Puppy",
  logo: {
    asset: "logo-social-puppy.svg",
    width: 161,
    height: 43,
    symbolWidth: 36,
  },
  color: "#8CD9CB",
  leftColor: "#FDA7A6",
};

const feronex = {
  slug: "feronex" as const,
  name: "Feronex",
  logo: {
    asset: "logo-feronex.svg",
    width: 1036,
    height: 122,
    symbolLeft: 874,
    symbolWidth: 162,
  },
  color: "#C99191",
};

export const getPortfolio = cache(async () => {
  const { featured, siteLocale } = await getServerCopy();
  const portfolioProjects = projectsForSite(
    featured.map(({ art, ...project }) => ({
      slug: art,
      ...project,
      ...artwork[art],
    })),
    siteLocale,
  );

  // Center wide brand applications in the illustrated projects’ frame.
  const brandImages = [
    {
      ...socialPuppy,
      alt:
        siteLocale === "fa"
          ? "هویت بصری سوشال پاپی روی گوشی و ماگ"
          : "Social Puppy’s paw print on a phone and mug",
      image: {
        src: "/images/projects/social-puppy-branding.webp",
        width: 1600,
        height: 798,
        cardBounds: [0, -230, 1600, 1028],
      },
    },
    {
      ...feronex,
      alt:
        siteLocale === "fa"
          ? "نشان و رنگ‌های هویت بصری فرونکس در صفحه اصلی وب‌سایت"
          : "Feronex wordmark and red and black identity on its homepage",
      image: {
        src: "/images/projects/feronex-preview.jpg",
        width: 1440,
        height: 900,
        cardBounds: [0, -116, 1440, 1016],
      },
    },
  ] satisfies (PortfolioProject & { slug: PortfolioSlug })[];

  const brandPortfolioProjects = projectsForSite(
    [...portfolioProjects, ...brandImages],
    siteLocale,
    "brand",
  );

  const webPortfolioProjects = projectsForSite(
    [
      website(
        socialPuppy.slug,
        socialPuppy.name,
        "https://social-puppy.com/",
        "social-puppy-preview.jpg",
        socialPuppy.logo,
        socialPuppy.color,
        { background: "white", leftColor: socialPuppy.leftColor },
      ),
      website(
        "milan",
        "Milan",
        "https://milanco.ca/",
        "milan-preview.jpg",
        artwork.milan.logo,
        artwork.milan.color,
      ),
      website(
        feronex.slug,
        feronex.name,
        "https://www.feronexsteel.com/",
        "feronex-preview.jpg",
        feronex.logo,
        feronex.color,
      ),
      website(
        inshopa.slug,
        inshopa.name,
        "https://inshopa.ir/",
        "inshopa-preview.jpg",
        inshopa.logo,
        "#91C9A0",
      ),
      website(
        "joseph-law",
        "Joseph Law",
        "https://forthetimes.law/",
        "forthetimes-preview.jpg",
        {
          asset: "logo-forthetimes.svg",
          width: 185,
          height: 53,
          symbolWidth: 47.24,
        },
        "#7D8989",
        // The site only permits framing from its own origin.
        {
          video: {
            src: "/images/projects/forthetimes-preview.mp4",
            hero: "/images/projects/forthetimes-hero.mp4",
            loopStart: 1.25,
          },
        },
      ),
    ],
    siteLocale,
    "web",
  );

  return { portfolioProjects, brandPortfolioProjects, webPortfolioProjects };
});
