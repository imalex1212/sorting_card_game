/****************************Constance and Configuration*************************************/
const config = {
  columns: 8,
  cardsPerSuit: 13,
  suits: ["a", "b", "c", "d"],
  decks: 2,
  initialHiddenCard: 2,
  initialVisiableCard: 2,
  cardVertialOffset: 30,
  kingValue: 13,
  aceValue: 1,
  completeSequanceLength: 13,
};

const selectors = {
  container: "#container",
  columns: "#container .col",
  completePanel: "#complete",
  openCardBtn: "#openCards",
};

/**************************** GAME STATE *****************************/
class GameState {
  constructor() {
    this.cardTemplate = [];
    this.deck = [];
    this.dragState = {
      isMoving: false,
      element: null,
      offsetX: 0,
      offsetY: 0,
      sourceColumn: null,
    };
  }

  // Helper method to clean up after a drag operation
  resetDragState() {
    if (this.dragState.element) {
      this.dragState.element.remove();
    }
    this.dragState = {
      isMoving: false,
      element: null,
      offsetX: 0,
      offsetY: 0,
      sourceColumn: null,
    };
  }
}

const gameState = new GameState();

/**************************** Card Utilities *****************************/
function initializeCardTemplate() {
  gameState.cardTemplate = [];

  for (let rank = 1; rank <= config.cardsPerSuit; rank++) {
    config.suits.forEach((suit) => {
      gameState.cardTemplate.push(`${rank}_${suit}.png`);
    });
  }
}

function createShuffleDeck() {
  gameState.deck = [];
  for (let i = 1; i <= config.decks; i++) {
    const tempDeck = [...gameState.cardTemplate];
    //console.log(tempDeck);

    while (tempDeck.length > 0) {
      const randomIndex = Math.floor(Math.random() * tempDeck.length);
      gameState.deck.push(tempDeck.splice(randomIndex, 1)[0]);
    }
  }
  //console.log(gameState.deck);
}

function createHiddenCard(top) {
  const img = document.createElement("img");
  img.src = "images/hidden.png";
  img.alt = "Hidden Card";
  img.style.top = `${top}px`;
  img.draggable = false;
  img.dataset.score = 0;

  return img;
}

function parseCard(filename) {
  const [rankText, suitPng] = filename.split("_");

  return {
    rank: parseInt(rankText),
    suit: suitPng.replace(".png", ""),
    filename,
  };
}

function createCardElement(filename, top) {
  const card = parseCard(filename);
  const img = document.createElement("img");

  img.src = `images/${filename}`;
  img.alt = `${card.rank} of ${card.suit}`;
  img.draggable = false;
  img.dataset.score = card.rank;
  img.style.top = `${top}px`;

  return img;
}

function findTargetColumn() {
  const columns = document.querySelectorAll(selectors.columns);

  // postion of current mouse(moving container)
  const { element } = gameState.dragState;
  const dropX = parseInt(element.style.left);
  const dropY = parseInt(element.style.top);

  for (let column of columns) {
    // position of column
    const columnTop = column.offsetTop + column.lastElementChild.offsetTop;
    const columnLeft = column.offsetLeft + column.lastElementChild.offsetLeft;

    if (Math.abs(dropX - columnLeft) < 30 && Math.abs(dropY - columnTop) < 60) {
      return column;
    }
  }

  return null;
}

function moveCardToColumn(column) {
  // last card of column that want to move to
  const lastCard = column.lastElementChild;
  let topPosition = lastCard
    ? parseInt(lastCard.style.top) + config.cardVertialOffset
    : 0;

  Array.from(gameState.dragState.element.children).forEach((card) => {
    card.style.top = `${topPosition}px`;
    column.appendChild(card);
    topPosition += config.cardVertialOffset;
  });

  gameState.resetDragState();
}

/**************************** Game Initialize  *****************************/
function initializeGameBoard() {
  const container = document.querySelector(selectors.container);
  container.innerHTML = "";

  for (let col = 0; col < config.columns; col++) {
    const column = document.createElement("div");
    column.className = "col";

    // Hidden Cards (2)
    for (let hidden = 0; hidden < config.initialHiddenCard; hidden++) {
      column.appendChild(createHiddenCard(hidden * 30));
    }

    // Visible Cards (2)
    for (let i = 0; i < config.initialVisiableCard; i++) {
      const cardElement = gameState.deck.pop();

      column.appendChild(createCardElement(cardElement, 60 + i * 30));
    }
    container.appendChild(column);
  }
}
/**************************** Move Validation   *****************************/
function canMoveCard(movingCard) {
  const rank = parseInt(movingCard.dataset.score);

  // Hidden card: false (invalid)
  if (rank === 0) return false;

  // single card
  if (!movingCard.nextElementSibling) return true;

  // Check if cards below form a valid descending sequence
  let currentRank = rank;
  let nextCard = movingCard.nextElementSibling;

  while (nextCard) {
    const nextRank = parseInt(nextCard.dataset.score);
    //console.log("Checking: " + currentRank + " -> " + nextRank);

    if (currentRank !== nextRank + 1) {
      return false; // Sequence is broken
    }

    currentRank = nextRank; // Move to next card in sequence
    nextCard = nextCard.nextElementSibling;
  }

  return true; // All cards form valid descending sequence
}

function isValidMove(movingRank, targetedColumn) {
  const targetedRank = parseInt(targetedColumn.lastElementChild.dataset.score);
  //console.log("target rank: " + targetedRank);

  // empty-column: only King can be placed
  if (targetedColumn.children.length === 0) {
    return movingRank === config.kingValue;
  }

  // non-empty column
  return targetedRank === movingRank + 1;
}

/********************************* Drag and Drop handling *********************************************/
function handleMouseDown(event) {
  const clickElement = event.target;
  //console.log(clickElement);
  //console.log(canMoveCard(clickElement));
  if (clickElement.tagName !== "IMG" || !canMoveCard(clickElement)) return;

  // where user click
  gameState.dragState.isMoving = true;
  gameState.dragState.offsetX = event.offsetX;
  gameState.dragState.offsetY = event.offsetY;
  gameState.dragState.sourceColumn = clickElement.parentElement;

  // Create moving Container to hold the moving cards
  const movingContainer = document.createElement("div");
  movingContainer.style.position = "absolute";
  movingContainer.style.top = `${
    clickElement.parentElement.offsetTop + clickElement.offsetTop
  }px`;
  movingContainer.style.left = `${
    clickElement.parentElement.offsetLeft + clickElement.offsetLeft
  }px`;

  let topOffSet = 0;
  let currentCard = clickElement;
  while (currentCard) {
    const nextCard = currentCard.nextElementSibling;
    currentCard.style.position = "absolute";
    currentCard.style.top = `${topOffSet}px`;
    movingContainer.appendChild(currentCard);

    // update card and postion in moving container
    topOffSet += config.cardVertialOffset;
    currentCard = nextCard;
  }

  gameState.dragState.element = movingContainer;
  document.querySelector(selectors.container).appendChild(movingContainer);
}

function handleMouseMove(event) {
  if (!gameState.dragState.isMoving) return;

  const { element, offsetX, offsetY } = gameState.dragState;
  element.style.left = `${event.clientX - offsetX}px`;
  element.style.top = `${event.clientY - offsetY}px`;
}

function handleMouseUp(event) {
  if (!gameState.dragState.isMoving) return;

  if (!gameState.dragState.element) {
    gameState.dragState.isMoving = false;
    return;
  }

  gameState.dragState.isMoving = false;

  const targetedColumn = findTargetColumn();

  if (targetedColumn) {
    const movingRank = parseInt(
      gameState.dragState.element.firstElementChild.dataset.score
    );
    //console.log("Moving Container: " + gameState.dragState.element);
    //console.log("Moving Rank: " + movingRank);

    //console.log(isValidMove(movingRank, targetedColumn));

    if (isValidMove(movingRank, targetedColumn)) {
      //console.log("run");
      const sourceColumn = gameState.dragState.sourceColumn;
      moveCardToColumn(targetedColumn);
      checkForCompleteSequence(targetedColumn);

      // Only reveal card if we moved to a DIFFERENT column
      if (targetedColumn !== sourceColumn) {
        revealCard(sourceColumn);
      }
    } else {
      moveCardToColumn(gameState.dragState.sourceColumn);
    }
  } else {
    moveCardToColumn(gameState.dragState.sourceColumn);
  }
}

// Check if card was moved outside container

/********************************* game Action *********************************************/
function revealCard(column) {
  // Check if column exists and has cards
  if (!column || column.children.length === 0) return;

  const lastCard = column.lastElementChild;
  //console.log("Checking card:", lastCard);

  // Only reveal if the top card is hidden (score = 0)
  if (!lastCard || parseInt(lastCard.dataset.score) !== 0) {
    return;
  }

  // Check if deck has cards left
  if (gameState.deck.length === 0) {
    return;
  }

  const newCard = gameState.deck.pop();
  console.log(" new card:", newCard);

  const cardData = parseCard(newCard);
  lastCard.src = `images/${newCard}`;
  lastCard.alt = `${cardData.rank} of ${cardData.suit}`;
  lastCard.dataset.score = cardData.rank;
}
function checkForCompleteSequence(column) {
  const cards = Array.from(column.children);

  if (cards.length < config.completeSequanceLength) return;

  const sequenceStart = cards.length - config.completeSequanceLength;

  // check from King (13) to Ace(1)
  for (let i = 0; i < config.completeSequanceLength; i++) {
    const expectedRank = config.kingValue - i; //13,12,11,10,.....,2,1
    const actualRank = parseInt(cards[sequenceStart + i].dataset.score);

    if (actualRank !== expectedRank) return;
  }

  moveSequenceToCompletePanel(column);
}

function moveSequenceToCompletePanel(column) {
  const completePanel = document.querySelector(selectors.completePanel);

  // remove 12 complete cards
  const completeCard = [];
  for (let i = 0; i < config.completeSequanceLength; i++) {
    completeCard.unshift(column.lastElementChild);
    column.removeChild(column.lastElementChild);
  }

  const kingCard = completeCard[0];
  const sequentCount = completePanel.children.length;

  const lastCard = completePanel.lastElementChild;
  const leftPosition = lastCard ? parseInt(lastCard.style.left) + 25 : 0;
  kingCard.style.position = "absolute";
  kingCard.style.left = `${leftPosition}px`;

  completeCard.appendChild(kingCard);

  revealCard(column);
}

function dealSpareCards() {
  if (gameState.deck.length < config.columns) return;

  const columns = document.querySelectorAll(selectors.columns);

  // deal card to each column
  columns.forEach((column) => {
    const newCardFilename = gameState.deck.pop();
    const lastCard = column.lastElementChild;
    const topPosition = lastCard
      ? parseInt(lastCard.style.top) + config.cardVertialOffset
      : 0;
    column.appendChild(createCardElement(newCardFilename, topPosition));
  });

  // count how many hidden card left on game
  const hiddenCardCount = Array.from(
    document.querySelectorAll(`${selectors.columns} img`)
  ).filter((img) => parseInt(img.dataset.score) === 0).length;

  //console.log(hiddenCardCount);
  if (hiddenCardCount === gameState.deck.length) {
    document.querySelector(selectors.openCardBtn).style.display = "none";
  }
}
// ============================================================================
// Event Listeners Setup
// ============================================================================
function setupEventListeners() {
  const containerEle = document.querySelector(selectors.container);

  // Mouse down only on container (to detect card clicks)
  containerEle.addEventListener("mousedown", handleMouseDown);

  // Mouse move and up on document (for global drag and drop)
  document.addEventListener("mousemove", handleMouseMove);
  document.addEventListener("mouseup", handleMouseUp);
  document
    .querySelector(selectors.openCardBtn)
    .addEventListener("click", dealSpareCards);
}

// ============================================================================
// Game Initialization
// ============================================================================

window.addEventListener("load", () => {
  initializeCardTemplate();
  createShuffleDeck();
  initializeGameBoard();
  setupEventListeners();
});
