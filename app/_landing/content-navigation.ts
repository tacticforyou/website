export type ContentPosition = { project: number; card: number };

// Keep the current card in view when changing from a phone to a wider layout.
export function firstCard(card: number, count: number, mobile: boolean) {
  if (mobile) return card;
  return Math.min(card, count - 3);
}

export function moveCards(
  position: ContentPosition,
  counts: readonly number[],
  mobile: boolean,
  direction: 1 | -1,
): ContentPosition {
  const { project, card } = position;
  const count = counts[project];
  const start = firstCard(card, count, mobile);
  const visible = mobile ? 1 : 3;
  const target = start + direction * (mobile ? 1 : 2);
  const nextCard = Math.max(0, Math.min(target, count - visible));
  if (nextCard !== start) return { project, card: nextCard };
  const next = (project + direction + counts.length) % counts.length;
  return { project: next, card: direction === 1 ? 0 : counts[next] - visible };
}
