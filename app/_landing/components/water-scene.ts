export function createWaterScene(background: HTMLDivElement) {
  const images = [...background.querySelectorAll("img")];
  if (
    !images.length ||
    images.some((image) => !image.complete || !image.naturalWidth)
  )
    return null;
  const bounds = background.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return null;
  const ratio = window.devicePixelRatio || 1;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(bounds.width * ratio);
  canvas.height = Math.ceil(bounds.height * ratio);
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.scale(ratio, ratio);
  return {
    canvas,
    context,
    bounds,
    ratio,
    images: images.filter((image) => !image.closest(".water-lines")),
    lines: images.filter((image) => image.closest(".water-lines")),
    style: getComputedStyle(background),
  };
}

type WaterScene = NonNullable<ReturnType<typeof createWaterScene>>;

export function createWaterSceneLayer(scene: WaterScene) {
  const canvas = document.createElement("canvas");
  canvas.width = scene.canvas.width;
  canvas.height = scene.canvas.height;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.scale(scene.ratio, scene.ratio);
  return { canvas, context };
}

export function drawWaterSceneImage(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  bounds: DOMRect,
  {
    opacity = 1,
    filter = "none",
    mirror = false,
  }: { opacity?: number; filter?: string; mirror?: boolean } = {},
) {
  const rect = image.getBoundingClientRect();
  const scale = Math.min(
    rect.width / image.naturalWidth,
    rect.height / image.naturalHeight,
  );
  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;
  const x = rect.left - bounds.left + (rect.width - width) / 2;
  const y = rect.top - bounds.top + (rect.height - height) / 2;
  context.save();
  context.globalAlpha = opacity;
  context.filter = filter;
  context.translate(mirror ? x + width : x, y);
  if (mirror) context.scale(-1, 1);
  context.drawImage(image, 0, 0, width, height);
  context.restore();
}

// Match the DOM mask while the active WebGL canvas covers the resting artwork.
export function paintWaterLines(scene: WaterScene) {
  const { context, bounds, lines } = scene;
  if (!lines.length) return;
  const layer = createWaterSceneLayer(scene);
  if (!layer) return;
  const ctx = layer.context;
  for (const image of lines) {
    drawWaterSceneImage(ctx, image, bounds, { mirror: !!image.style.scale });
  }
  ctx.globalCompositeOperation = "destination-out";
  for (const image of scene.images) {
    drawWaterSceneImage(ctx, image, bounds, {
      mirror: !!image.closest(".studio-hero-face-right"),
    });
  }
  ctx.globalCompositeOperation = "destination-in";
  ctx.translate(bounds.width / 2, bounds.height / 2);
  ctx.scale(bounds.width / 2, bounds.height / 2);
  const mask = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.SQRT2);
  mask.addColorStop(0, "transparent");
  mask.addColorStop(1, "white");
  ctx.fillStyle = mask;
  ctx.fillRect(-1, -1, 2, 2);
  context.save();
  context.globalAlpha = Number(
    getComputedStyle(lines[0].parentElement!).opacity,
  );
  context.drawImage(layer.canvas, 0, 0, bounds.width, bounds.height);
  context.restore();
}
