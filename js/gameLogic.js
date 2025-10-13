export function canMoveCard(sourceCard, targetCard) {
  return (
    sourceCard.suit === targetCard.suit &&
    sourceCard.rank === targetCard.rank - 1
  );
}

export function isColumnEmpty(column) {
  return column.length === 0;
}

export function revealTopCard(column) {
  const lastCard = column[column.length - 1];
  return lastCard && lastCard.hidden;
}
