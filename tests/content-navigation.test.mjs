import assert from "node:assert/strict";
import test from "node:test";
import { firstCard, moveCards } from "../app/_landing/content-navigation.ts";

const counts = [6, 5];
for (const mobile of [false, true]) {
  test(`Content projects wrap in both directions on ${mobile ? "phone" : "desktop"}`, () => {
    const starts = mobile
      ? [
          [0, 1, 2, 3, 4, 5],
          [0, 1, 2, 3, 4],
        ]
      : [
          [0, 2, 3],
          [0, 2],
        ];
    for (const direction of [1, -1]) {
      const positions = starts.flatMap((cards, project) =>
        cards.map((card) => ({
          project,
          card:
            direction === 1 ? card : counts[project] - (mobile ? 1 : 3) - card,
        })),
      );
      for (const [i, position] of positions.entries()) {
        assert.deepEqual(
          moveCards(position, counts, mobile, direction),
          positions[(i + 1) % positions.length],
        );
      }
    }
  });
}

test("Inshopa steps two cards from either edge and keeps the row full", () => {
  const move = (card, direction) =>
    moveCards({ project: 0, card }, counts, false, direction).card;
  assert.equal(move(3, -1), 1);
  assert.equal(move(1, 1), 3);
  assert.equal(move(1, -1), 0);
  assert.equal(move(2, 1), 3);
});

test("Widening the viewport keeps the viewed card in a full row", () => {
  for (const count of counts) {
    for (let card = 0; card < count; card++) {
      const start = firstCard(card, count, false);
      assert.ok(start <= card && card < start + 3 && start + 3 <= count);
    }
  }
});

test("the English post wraps without a second project on phone and desktop", () => {
  for (const mobile of [false, true]) {
    const first = { project: 0, card: 0 };
    const last = { project: 0, card: mobile ? 4 : 2 };
    assert.deepEqual(moveCards(last, [5], mobile, 1), first);
    assert.deepEqual(moveCards(first, [5], mobile, -1), last);
  }
});
