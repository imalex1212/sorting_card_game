/****************************Constants and Configuration*************************************/
/**
 * Game configuration object containing all game rules and settings
 */
const config = {
  columns: 8, // Number of columns in the game board
  cardsPerSuit: 13, // Number of cards per suit (Ace through King)
  suits: ["a", "b", "c", "d"], // Available suits (representing different card suits)
  decks: 2, // Number of card decks to use
  initialHiddenCard: 2, // Number of hidden cards per column at start
  initialVisiableCard: 2, // Number of visible cards per column at start
  cardVertialOffset: 30, // Vertical spacing between cards in pixels
  kingValue: 13, // Numerical value for King card
  aceValue: 1, // Numerical value for Ace card
  completeSequanceLength: 13, // Length of complete sequence (King to Ace)
};

/**
 * CSS selectors for DOM elements used throughout the game
 */
const selectors = {
  container: "#container", // Main game container
  columns: "#container .col", // Individual card columns
  completePanel: "#complete", // Panel for completed sequences
  openCardBtn: "#openCards", // Button to deal additional cards
};

/**************************** GAME STATE *****************************/
/**
 * GameState class manages the overall state of the card game
 * Includes card templates, deck, and drag operation state
 */
class GameState {
  constructor() {
    this.cardTemplate = []; // Template array of all possible cards
    this.deck = []; // Current shuffled deck of cards
    this.dragState = {
      // State tracking for drag and drop operations
      isMoving: false, // Whether a card is currently being dragged
      element: null, // The DOM element being dragged
      offsetX: 0, // Mouse offset X from element edge
      offsetY: 0, // Mouse offset Y from element edge
      sourceColumn: null, // Original column where drag started
    };
  }

  /**
   * Helper method to clean up after a drag operation
   * Removes the dragging element and resets all drag state
   */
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

// Global game state instance
const gameState = new GameState();

/**************************** Card Utilities *****************************/
/**
 * Initializes the card template array with all possible card combinations
 * Creates cards for each rank (1-13) and suit combination
 */
function initializeCardTemplate() {
  gameState.cardTemplate = [];

  for (let rank = 1; rank <= config.cardsPerSuit; rank++) {
    config.suits.forEach((suit) => {
      gameState.cardTemplate.push(`${rank}_${suit}.png`);
    });
  }
}

/**
 * Creates and shuffles the game deck using multiple deck copies
 * Randomly distributes cards from template into the main deck
 */
function createShuffleDeck() {
  gameState.deck = [];
  for (let i = 1; i <= config.decks; i++) {
    const tempDeck = [...gameState.cardTemplate];
    //console.log(tempDeck);

    // Randomly shuffle cards from temp deck into main deck
    while (tempDeck.length > 0) {
      const randomIndex = Math.floor(Math.random() * tempDeck.length);
      gameState.deck.push(tempDeck.splice(randomIndex, 1)[0]);
    }
  }
  //console.log(gameState.deck);
}

/**
 * Creates a hidden card element (face-down card)
 * @param {number} top - Vertical position in pixels
 * @returns {HTMLImageElement} Hidden card DOM element
 */
function createHiddenCard(top) {
  const img = document.createElement("img");
  img.src = "images/hidden.png";
  img.alt = "Hidden Card";
  img.style.top = `${top}px`;
  img.draggable = false; // Prevent default browser drag behavior
  img.dataset.score = 0; // Score 0 indicates hidden card

  return img;
}

/**
 * Parses a card filename to extract rank and suit information
 * @param {string} filename - Card filename in format "rank_suit.png"
 * @returns {Object} Card object with rank, suit, and filename
 */
function parseCard(filename) {
  const [rankText, suitPng] = filename.split("_");

  return {
    rank: parseInt(rankText),
    suit: suitPng.replace(".png", ""),
    filename,
  };
}

/**
 * Creates a visible card element with proper positioning and data
 * @param {string} filename - Card image filename
 * @param {number} top - Vertical position in pixels
 * @returns {HTMLImageElement} Card DOM element
 */
function createCardElement(filename, top) {
  const card = parseCard(filename);
  const img = document.createElement("img");

  img.src = `images/${filename}`;
  img.alt = `${card.rank} of ${card.suit}`;
  img.draggable = false; // Prevent default browser drag
  img.dataset.score = card.rank; // Store card rank for game logic
  img.style.top = `${top}px`;

  return img;
}

/**
 * Finds the target column for dropping cards based on mouse position
 * Uses proximity detection to determine which column is closest to drop position
 * @returns {HTMLElement|null} Target column element or null if none found
 */
function findTargetColumn() {
  const columns = document.querySelectorAll(selectors.columns);

  // Get position of current dragging element
  const { element } = gameState.dragState;
  const dropX = parseInt(element.style.left);
  const dropY = parseInt(element.style.top);

  // Check each column for proximity to drop position
  for (let column of columns) {
    // Calculate position of column's top card
    const columnTop = column.offsetTop + column.lastElementChild.offsetTop;
    const columnLeft = column.offsetLeft + column.lastElementChild.offsetLeft;

    // Check if drop position is close enough to this column
    if (Math.abs(dropX - columnLeft) < 30 && Math.abs(dropY - columnTop) < 60) {
      return column;
    }
  }

  return null; // No suitable column found
}

/**
 * Moves dragged card(s) to the specified column with proper positioning
 * @param {HTMLElement} column - Target column to move cards to
 */
function moveCardToColumn(column) {
  // Calculate starting position based on last card in target column
  const lastCard = column.lastElementChild;
  let topPosition = lastCard
    ? parseInt(lastCard.style.top) + config.cardVertialOffset
    : 0;

  // Move all cards in the dragging container to the target column
  Array.from(gameState.dragState.element.children).forEach((card) => {
    card.style.top = `${topPosition}px`;
    column.appendChild(card);
    topPosition += config.cardVertialOffset; // Stack cards with offset
  });

  // Clean up drag state after successful move
  gameState.resetDragState();
}

/**************************** Game Initialize *****************************/
/**
 * Initializes the game board with columns, hidden cards, and visible cards
 * Creates the initial layout according to configuration settings
 */
function initializeGameBoard() {
  const container = document.querySelector(selectors.container);
  container.innerHTML = ""; // Clear any existing content

  // Create each column for the game board
  for (let col = 0; col < config.columns; col++) {
    const column = document.createElement("div");
    column.className = "col";

    // Add hidden cards to bottom of column
    for (let hidden = 0; hidden < config.initialHiddenCard; hidden++) {
      column.appendChild(createHiddenCard(hidden * 30));
    }

    // Add visible cards on top of hidden cards
    for (let i = 0; i < config.initialVisiableCard; i++) {
      const cardElement = gameState.deck.pop();
      column.appendChild(createCardElement(cardElement, 60 + i * 30));
    }
    container.appendChild(column);
  }
}
/**************************** Move Validation *****************************/
/**
 * Checks if a card and its sequence below can be moved
 * Validates that hidden cards cannot be moved and sequences are in proper order
 * @param {HTMLElement} movingCard - The card element to check
 * @returns {boolean} True if card can be moved, false otherwise
 */
function canMoveCard(movingCard) {
  const rank = parseInt(movingCard.dataset.score);

  // Hidden cards cannot be moved
  if (rank === 0) return false;

  // Single card can always be moved (if not hidden)
  if (!movingCard.nextElementSibling) return true;

  // For card sequences, check if they form a valid descending order
  let currentRank = rank;
  let nextCard = movingCard.nextElementSibling;

  while (nextCard) {
    const nextRank = parseInt(nextCard.dataset.score);
    //console.log("Checking: " + currentRank + " -> " + nextRank);

    // Each card must be exactly one rank lower than the previous
    if (currentRank !== nextRank + 1) {
      return false; // Sequence is broken
    }

    currentRank = nextRank; // Move to next card in sequence
    nextCard = nextCard.nextElementSibling;
  }

  return true; // All cards form valid descending sequence
}

/**
 * Validates if a card can be legally placed on a target column
 * Follows Spider Solitaire rules: descending order, only Kings on empty columns
 * @param {number} movingRank - Rank of the card being moved
 * @param {HTMLElement} targetedColumn - Column where card would be placed
 * @returns {boolean} True if move is valid, false otherwise
 */
function isValidMove(movingRank, targetedColumn) {
  const targetedRank = parseInt(targetedColumn.lastElementChild.dataset.score);
  //console.log("target rank: " + targetedRank);

  // Empty column: only Kings (value 13) can be placed
  if (targetedColumn.children.length === 0) {
    return movingRank === config.kingValue;
  }

  // Non-empty column: card must be exactly one rank lower than top card
  return targetedRank === movingRank + 1;
}

/********************************* Drag and Drop Handling *********************************************/
/**
 * Handles mouse down events to initiate card dragging
 * Creates a temporary container for the dragged cards and sets up drag state
 * @param {MouseEvent} event - Mouse down event
 */
function handleMouseDown(event) {
  const clickElement = event.target;
  //console.log(clickElement);
  //console.log(canMoveCard(clickElement));

  // Only process clicks on images (cards) that can be moved
  if (clickElement.tagName !== "IMG" || !canMoveCard(clickElement)) return;

  // Set up drag state with click position and source information
  gameState.dragState.isMoving = true;
  gameState.dragState.offsetX = event.offsetX;
  gameState.dragState.offsetY = event.offsetY;
  gameState.dragState.sourceColumn = clickElement.parentElement;

  // Create temporary container to hold all dragged cards
  const movingContainer = document.createElement("div");
  movingContainer.style.position = "absolute";
  movingContainer.style.top = `${
    clickElement.parentElement.offsetTop + clickElement.offsetTop
  }px`;
  movingContainer.style.left = `${
    clickElement.parentElement.offsetLeft + clickElement.offsetLeft
  }px`;

  // Move clicked card and all cards below it to the moving container
  let topOffSet = 0;
  let currentCard = clickElement;
  while (currentCard) {
    const nextCard = currentCard.nextElementSibling;
    currentCard.style.position = "absolute";
    currentCard.style.top = `${topOffSet}px`;
    movingContainer.appendChild(currentCard);

    // Update position for next card in sequence
    topOffSet += config.cardVertialOffset;
    currentCard = nextCard;
  }

  // Add moving container to game and store reference
  gameState.dragState.element = movingContainer;
  document.querySelector(selectors.container).appendChild(movingContainer);
}

/**
 * Handles mouse move events during card dragging
 * Updates the position of the dragged cards to follow the mouse cursor
 * @param {MouseEvent} event - Mouse move event
 */
function handleMouseMove(event) {
  if (!gameState.dragState.isMoving) return;

  // Update dragged element position based on mouse position and initial offset
  const { element, offsetX, offsetY } = gameState.dragState;
  element.style.left = `${event.clientX - offsetX}px`;
  element.style.top = `${event.clientY - offsetY}px`;
}

/**
 * Handles mouse up events to complete card drop operation
 * Validates the drop location and either completes the move or returns cards
 * @param {MouseEvent} event - Mouse up event
 */
function handleMouseUp(event) {
  if (!gameState.dragState.isMoving) return;

  // Safety check for drag element existence
  if (!gameState.dragState.element) {
    gameState.dragState.isMoving = false;
    return;
  }

  gameState.dragState.isMoving = false;

  // Find target column based on current drop position
  const targetedColumn = findTargetColumn();

  if (targetedColumn) {
    // Get rank of the card being moved (first card in sequence)
    const movingRank = parseInt(
      gameState.dragState.element.firstElementChild.dataset.score
    );
    //console.log("Moving Container: " + gameState.dragState.element);
    //console.log("Moving Rank: " + movingRank);

    //console.log(isValidMove(movingRank, targetedColumn));

    // Check if the move is legal according to game rules
    if (isValidMove(movingRank, targetedColumn)) {
      //console.log("run");
      const sourceColumn = gameState.dragState.sourceColumn;
      moveCardToColumn(targetedColumn);
      checkForCompleteSequence(targetedColumn);

      // Only reveal new card if we moved to a DIFFERENT column
      if (targetedColumn !== sourceColumn) {
        revealCard(sourceColumn);
      }
    } else {
      // Invalid move: return cards to original position
      moveCardToColumn(gameState.dragState.sourceColumn);
    }
  } else {
    // No valid target found: return cards to original position
    moveCardToColumn(gameState.dragState.sourceColumn);
  }
}

/********************************* Game Actions *********************************************/
/**
 * Reveals the top hidden card in a column by replacing it with a new card from deck
 * Only works if the top card is hidden and there are cards left in the deck
 * @param {HTMLElement} column - Column to reveal card in
 */
function revealCard(column) {
  // Safety checks: column exists and has cards
  if (!column || column.children.length === 0) return;

  const lastCard = column.lastElementChild;
  //console.log("Checking card:", lastCard);

  // Only reveal if the top card is hidden (score = 0)
  if (!lastCard || parseInt(lastCard.dataset.score) !== 0) {
    return;
  }

  // Check if deck has cards left to draw from
  if (gameState.deck.length === 0) {
    return;
  }

  // Get new card from deck and update the hidden card to show it
  const newCard = gameState.deck.pop();
  console.log(" new card:", newCard);

  const cardData = parseCard(newCard);
  lastCard.src = `images/${newCard}`;
  lastCard.alt = `${cardData.rank} of ${cardData.suit}`;
  lastCard.dataset.score = cardData.rank;
}
/**
 * Checks if a column contains a complete sequence from King (13) to Ace (1)
 * If found, moves the complete sequence to the completion panel
 * @param {HTMLElement} column - Column to check for complete sequence
 */
function checkForCompleteSequence(column) {
  const cards = Array.from(column.children);

  // Need at least 13 cards for a complete sequence
  if (cards.length < config.completeSequanceLength) return;

  // Check the last 13 cards for King-to-Ace sequence
  const sequenceStart = cards.length - config.completeSequanceLength;

  // Verify sequence: King (13) down to Ace (1)
  for (let i = 0; i < config.completeSequanceLength; i++) {
    const expectedRank = config.kingValue - i; // 13,12,11,10,...,2,1
    const actualRank = parseInt(cards[sequenceStart + i].dataset.score);

    if (actualRank !== expectedRank) return;
  }

  // Complete sequence found - move it to completion panel
  moveSequenceToCompletePanel(column);
}

/**
 * Moves a completed card sequence (King to Ace) to the completion panel
 * Removes the 13 cards from the column and adds them to completed sequences
 * @param {HTMLElement} column - Source column containing the complete sequence
 */
function moveSequenceToCompletePanel(column) {
  const completePanel = document.querySelector(selectors.completePanel);

  // Remove the 13 complete cards from the column
  const completeCard = [];
  for (let i = 0; i < config.completeSequanceLength; i++) {
    completeCard.unshift(column.lastElementChild);
    column.removeChild(column.lastElementChild);
  }

  // Position the King card (top of sequence) in the completion panel
  const kingCard = completeCard[0];
  const sequentCount = completePanel.children.length;

  const lastCard = completePanel.lastElementChild;
  const leftPosition = lastCard ? parseInt(lastCard.style.left) + 25 : 0;
  kingCard.style.position = "absolute";
  kingCard.style.left = `${leftPosition}px`;

  completeCard.appendChild(kingCard);

  // Reveal the newly exposed card in the source column
  revealCard(column);
}

/**
 * Deals one spare card to each column from the remaining deck
 * This is triggered when the player clicks the "Deal Cards" button
 * Automatically hides the button when no more deals are possible
 */
function dealSpareCards() {
  // Need at least one card per column to deal
  if (gameState.deck.length < config.columns) return;

  const columns = document.querySelectorAll(selectors.columns);

  // Deal one card to each column
  columns.forEach((column) => {
    const newCardFilename = gameState.deck.pop();
    const lastCard = column.lastElementChild;
    const topPosition = lastCard
      ? parseInt(lastCard.style.top) + config.cardVertialOffset
      : 0;
    column.appendChild(createCardElement(newCardFilename, topPosition));
  });

  // Count remaining hidden cards on the board
  const hiddenCardCount = Array.from(
    document.querySelectorAll(`${selectors.columns} img`)
  ).filter((img) => parseInt(img.dataset.score) === 0).length;

  //console.log(hiddenCardCount);
  // Hide deal button when only hidden cards remain in deck
  if (hiddenCardCount === gameState.deck.length) {
    document.querySelector(selectors.openCardBtn).style.display = "none";
  }
}
// ============================================================================
// Event Listeners Setup
// ============================================================================
/**
 * Sets up all event listeners for the game
 * - Mouse down on container (for card selection)
 * - Mouse move/up on document (for global drag and drop)
 * - Click on deal cards button
 */
function setupEventListeners() {
  const containerEle = document.querySelector(selectors.container);

  // Mouse down only on container (to detect card clicks)
  containerEle.addEventListener("mousedown", handleMouseDown);

  // Mouse move and up on document (for global drag and drop)
  // This allows dragging outside the container without breaking the event
  document.addEventListener("mousemove", handleMouseMove);
  document.addEventListener("mouseup", handleMouseUp);

  // Deal cards button click handler
  document
    .querySelector(selectors.openCardBtn)
    .addEventListener("click", dealSpareCards);
}

// ============================================================================
// Game Initialization
// ============================================================================
/**
 * Main game initialization function
 * Sets up the game when the page loads:
 * 1. Creates the card template with all possible cards
 * 2. Shuffles the deck for random gameplay
 * 3. Initializes the game board layout
 * 4. Sets up all event listeners for user interaction
 */
window.addEventListener("load", () => {
  initializeCardTemplate(); // Create all possible card combinations
  createShuffleDeck(); // Shuffle cards for random gameplay
  initializeGameBoard(); // Set up the initial board layout
  setupEventListeners(); // Enable user interaction
});
