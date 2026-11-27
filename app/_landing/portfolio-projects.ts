import { projectAlts } from "./server-copy";
import { projectArtwork } from "./project-artwork-data";
import type { PortfolioProject } from "./portfolio-project";

export const portfolioProjects: readonly [
  PortfolioProject,
  ...PortfolioProject[],
] = [
  {
    name: "Prevaisor",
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
    alt: projectAlts["Prevaisor"],
    color: "#A0CDF7",
  },
  {
    name: "Doshi",
    scene: projectArtwork.doshi,
    logo: { asset: "logo-doshi.svg", width: 271, height: 57, symbolWidth: 66 },
    image: {
      src: "/images/landing/doshi-project.png",
      width: 2969,
      height: 2217,
      cardBounds: [150, 0, 2969, 2217],
    },
    alt: projectAlts["Doshi"],
    color: "#D4B7AA",
  },
  {
    name: "Radian Robots",
    scene: projectArtwork.radian,
    logo: { asset: "logo-radian.svg", width: 276, height: 62, symbolWidth: 41 },
    image: {
      src: "/images/landing/radian-robots-project.png",
      width: 3232,
      height: 2625,
      cardBounds: [0, 76, 3232, 2625],
    },
    alt: projectAlts["Radian Robots"],
    color: "#A8CFAD",
  },
  {
    name: "Uninect",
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
    alt: projectAlts["Uninect"],
    color: "#A7E7DD",
  },
  {
    name: "Collision Centers",
    scene: projectArtwork.north,
    logo: { asset: "logo-north.svg", width: 281, height: 52, symbolWidth: 52 },
    image: {
      src: "/images/landing/collision-centers-project.png",
      width: 3043,
      height: 2217,
      cardBounds: [88, 0, 2912, 2217],
    },
    alt: projectAlts["Collision Centers"],
    color: "#F1D88D",
  },
  {
    name: "Milan",
    scene: projectArtwork.milan,
    logo: { asset: "logo-milan.svg", width: 206, height: 60, symbolWidth: 60 },
    image: {
      src: "/images/landing/milan-project.png",
      width: 716,
      height: 544,
      cardBounds: [51, 22, 716, 544],
    },
    alt: projectAlts["Milan"],
    color: "#C8CBD1",
  },
  {
    name: "Puressis",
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
    alt: projectAlts["Puressis"],
    color: "#C9D3BE",
  },
] as const;
