export function animatePress(element: HTMLElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return null;

  const id = "studio-press";
  element
    .getAnimations()
    .find((animation) => animation.id === id)
    ?.cancel();

  const scale = getComputedStyle(element).scale;
  const start = scale === "none" ? "1" : scale;
  return element.animate(
    [
      { scale: start },
      { scale: Number.parseFloat(start) < 0.95 ? ".87" : ".91", offset: 0.2 },
      { scale: "1.045", offset: 0.65 },
      { scale: "1" },
    ],
    { id, duration: 320, easing: "ease-in-out" },
  );
}
