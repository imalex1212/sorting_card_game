import { canMoveCard, revealTopCard } from "../js/gameLogic.js";

test("move valid sequence and reveal next card", () => {
  const col1 = [{ rank: 7, suit: "a", hidden: false }];
  const col2 = [{ rank: 8, suit: "a", hidden: false }];

  const result = canMoveCard(col1[0], col2[0]);
  expect(result).toBe(true);

  // Simulate reveal
  const col3 = [{ rank: 5, hidden: true }];
  const reveal = revealTopCard(col3);
  expect(reveal).toBe(true);
});
