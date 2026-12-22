import { featured } from "./server-copy";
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
  (typeof featured)[number]["art"],
  Omit<PortfolioProject, "name" | "alt">
>;
export const portfolioProjects = featured.map(({ art, ...project }) => ({
  ...project,
  ...artwork[art],
}));

const laptopImage = {
  src: "/images/landing/laptop.webp",
  width: 1160,
  height: 653,
  // Align the laptop with the other slides. Its display extends past this frame.
  cardBounds: [224, 52, 936, 601],
  wide: true,
} as const;

function website(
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
): PortfolioProject {
  return {
    name,
    alt: name,
    image: laptopImage,
    preview: { url, poster: `/images/projects/${poster}`, background, video },
    logo,
    color,
    leftColor,
  };
}

export const inshopa = {
  name: "Inshopa",
  logo: {
    asset: "logo-inshopa.svg",
    width: 3114,
    height: 889,
    symbolWidth: 890,
  },
};

export const socialPuppy = {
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

export const webPortfolioProjects = [
  website(
    socialPuppy.name,
    "https://social-puppy.com/",
    "social-puppy-preview.jpg",
    socialPuppy.logo,
    socialPuppy.color,
    { background: "white", leftColor: socialPuppy.leftColor },
  ),
  website(
    "Milan",
    "https://milanco.ca/",
    "milan-preview.jpg",
    artwork.milan.logo,
    artwork.milan.color,
  ),
  website(
    "Feronex",
    "https://www.feronexsteel.com/",
    "feronex-preview.jpg",
    {
      asset: "logo-feronex.svg",
      width: 1036,
      height: 122,
      symbolLeft: 874,
      symbolWidth: 162,
    },
    "#C99191",
  ),
  website(
    inshopa.name,
    "https://inshopa.ir/",
    "inshopa-preview.jpg",
    inshopa.logo,
    "#91C9A0",
  ),
  website(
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
] as const;
