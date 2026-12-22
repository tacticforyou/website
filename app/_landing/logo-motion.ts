// Keep both stages running across target changes so reversals retain momentum.
export function followLogo(
  initial: number,
  getTarget: () => number,
  render: (position: number) => void,
  precision: number,
) {
  let previousTime = performance.now();
  let follow = initial;
  let position = initial;
  const tick = (now: number) => {
    const elapsed = Math.min(50, Math.max(0, now - previousTime));
    previousTime = now;
    const target = getTarget();
    if (position !== target || follow !== target) {
      follow += (target - follow) * (1 - Math.exp(-elapsed / 80));
      position += (follow - position) * (1 - Math.exp(-elapsed / 135));
      if (
        Math.abs(target - follow) < precision &&
        Math.abs(target - position) < precision
      ) {
        position = follow = target;
      }
      render(position);
    }
    frame = requestAnimationFrame(tick);
  };
  let frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}
