// Array to hold full set of cards as a deck of cards
const listCardTemplate = [];

// Array to hold the card (2 decks - 104 cards)
const listCard = [];

let elementMove = null; // DOM element for cards being moved
let isMove = false; // FLag to track if a card is being moved
let moveX, moveY; // Mouse offset for dragging
let columnOld; // Reference to the original column of the moved cards

/*
Initialize the card template array with all card img  filenames
*/
function init() {
  // each card is represenred as (1-13)_(a,b,c,d).png
  for (let i = 1; i <= 13; i++) {
    listCardTemplate.push(i + "_a.png");
    listCardTemplate.push(i + "_b.png");
    listCardTemplate.push(i + "_c.png");
    listCardTemplate.push(i + "_d.png");
  }
}

/*
Suffle and create a deck of 104 cards (54 cards x 2)
Cards are ramdomly picked from the listCardTemplate and added to listCard
*/
function randomCard() {
  for (let i = 1; i <= 2; i++) {
    // Make a copy of orginal (2 decks of cards)
    // slice(start, end) :  return a shadow of copy (without changing the old array)

    const listTemp = listCardTemplate.slice();

    while (true) {
      // Generate random card
      const idx = Math.floor(Math.random() * listTemp.length);
      listCard.push(listTemp.splice(idx, 1)[0]);
      if (listTemp.length === 0) {
        break;
      }
    }
  }
}

window.onload = () => {
  init();
  randomCard();

  let html = "";
  // Create 8 columns, each with 4 cards (2 hidden, 2 visible)
  for (let i = 1; i <= 8; i++) {
    // pop() take the last element in array
    const imgOne = listCard.pop();
    const scoreImgOne = imgOne.split("_")[0];
    const imgTwo = listCard.pop();
    const socreImgTwo = imgTwo.split("_")[0];
    html += `
                    <div class="col">
                        <img src="images/hidden.png" alt="Hidden Card" style="top:0" draggable = "false" data-score = "0">
                        <img src="images/hidden.png" alt="Hidden Card" style="top:15px" draggable = "false" data-score = "0">
                        <img src="images/${imgOne}" alt="${imgOne.replace(
      ".png",
      ""
    )} Card" style="top:30px" draggable = "false" data-score = ${scoreImgOne}>
                        <img src="images/${imgTwo}" alt="${imgTwo.replace(
      ".png",
      ""
    )} Card" style="top:55px" draggable = "false" data-score = ${socreImgTwo}>
                    </div>`;
  }

  // Render column in the container
  const containerEle = document.getElementById("container");
  containerEle.innerHTML = html;
};

/*
  Mouse down event: Start moving a card (and its sequance if valid ) 
*/
const containerEle = document.getElementById("container");
containerEle.addEventListener("mousedown", function (event) {
  let element = event.target;
  if (element.tagName == "IMG") {
    if (checkMove(element) == false) {
      return; //Only allow moving valid sequence
    }
    isMove = true;
    moveX = event.offsetX;
    moveY = event.offsetY;
    columnOld = element.parentElement;

    // Create a Div to hold the moving cards
    elementMove = document.createElement("div");
    elementMove.style.position = "absolute";
    elementMove.style.top =
      element.offsetTop + element.parentElement.offsetTop + "px";
    elementMove.style.left =
      element.offsetLeft + element.parentElement.offsetLeft + "px";

    // Move the selected card and all cards below it
    let nextElement = element.nextElementSibling;
    let top = 25;
    element.style.position = "absolute";
    element.style.top = 0;
    element.style.left = 0;
    elementMove.append(element);

    // Setup top and left for next (below )cards based on the target card
    while (nextElement) {
      element = nextElement;
      nextElement = element.nextElementSibling;
      element.style.position = "absolute";
      element.style.top = top + "px";
      element.style.left = 0;
      top += 25;
      elementMove.append(element);
    }

    this.append(elementMove);
  }
});

/* 
Mouse move event: Move the cards visually with the mouse.
*/
containerEle.addEventListener("mousemove", function (event) {
  if (isMove) {
    // position of mouse where wanna move  (event.clientX: mouse position relative to viewport)
    elementMove.style.left = event.clientX - moveX + "px";
    elementMove.style.top = event.clientY - moveY + "px";
  }
});

/*
Mouse up event: Drop the cards and if the move is valid 
If valid, move to the new column and check for completion
if not: return to the orginal columns
*/
containerEle.addEventListener("mouseup", function (event) {
  if (isMove) {
    isMove = false;

    const lastCards = document.querySelectorAll("#container .col ");
    for (let i = 0; i < lastCards.length; i++) {
      let top, left;
      if (lastCards[i].children.length === 0) {
        // The top and left of the last cards
        top = lastCards[i].offsetTop;
        left = lastCards[i].offsetLeft;
      } else {
        // The top and left of the last cards
        top = lastCards[i].offsetTop + lastCards[i].lastElementChild.offsetTop;
        left =
          lastCards[i].offsetLeft + lastCards[i].lastElementChild.offsetLeft;
      }

      // Check if dropped near the valid column
      if (
        Math.abs(top - parseInt(elementMove.style.top)) < 60 &&
        Math.abs(left - parseInt(elementMove.style.left)) < 30
      ) {
        if (lastCards[i].children.length === 0) {
          // Empty column - only allow King (13) to be placed
          if (parseInt(elementMove.firstElementChild.dataset.score) === 13) {
            moveToColumn(lastCards[i]);
            openCard(columnOld.lastElementChild);
          } else {
            moveToColumn(columnOld);
          }
        } else {
          // Check if the move is valid (target card should be 1 higher than moving card)
          const targetScore = parseInt(
            lastCards[i].lastElementChild.dataset.score
          );
          const movingScore = parseInt(
            elementMove.firstElementChild.dataset.score
          );

          // Valid move: moving card should be 1 less than target card
          // Example: moving 3 onto 4 is valid
          if (targetScore === movingScore + 1) {
            moveToColumn(lastCards[i]);
            checkComplete(lastCards[i]);
            openCard(columnOld.lastElementChild);
          } else {
            moveToColumn(columnOld);
          }
        }
        return;
      }
    }
    moveToColumn(columnOld); //Invalid move, return to original column
  }
});

/*
FIXED: CHECK if the selected card and its sequence can be moved
Allow moving a single card, or a sequence if it's properly descending
*/
function checkMove(element) {
  // Don't allow moving hidden cards
  if (parseInt(element.dataset.score) === 0) {
    return false;
  }

  let nextElement = element.nextElementSibling;
  // Allow moving any single card
  if (!nextElement) return true;

  // If there are cards below, check if they form a valid descending sequence
  let currentScore = parseInt(element.dataset.score);
  while (nextElement) {
    const nextScore = parseInt(nextElement.dataset.score);
    // Each card below should be 1 less than the card above
    if (nextScore === currentScore - 1) {
      currentScore--;
      nextElement = nextElement.nextElementSibling;
    } else {
      // If sequence is broken, only allow moving the single card
      // Remove all cards below from the move
      return false;
    }
  }
  // If all cards below form a valid sequence, allow moving the whole sequence
  return true;
}

/**
Move the dragged card(s) to the target column.
Adjusts the visual position of each card.
 */
function moveToColumn(columnEle) {
  let lastElement = columnEle.lastElementChild;
  let topLast = lastElement ? parseInt(lastElement.style.top) : -25;

  Array.from(elementMove.children).forEach((ele) => {
    topLast += 25;
    ele.style.top = topLast + "px";
    columnEle.appendChild(ele);
  });

  elementMove.remove();
  elementMove = null;
}

/*
Reveal the last hidden card in a column by replacing its image and score.
*/
function openCard(lastElement) {
  if (!lastElement) {
    return;
  }

  if (parseInt(lastElement.dataset.score) === 0) {
    const image = listCard.pop();
    const scoreImg = image.split("_")[0];
    lastElement.src = "images/" + image;
    lastElement.dataset.score = scoreImg;
  }
}

/**
Event handler for the "Open Cards" - Spare Cards.
Adds a new card to each column if there are enough cards left.
Hides the button when all hidden cards are revealed.
 */
document.getElementById("openCards").addEventListener("click", function () {
  if (listCard.length >= 8) {
    const lastColumn = document.querySelectorAll("#container .col");
    for (let i = 0; i < lastColumn.length; i++) {
      const imgElement = document.createElement("img");

      const image = listCard.pop();
      const scoreImg = image.split("_")[0];
      imgElement.src = "images/" + image;

      imgElement.setAttribute("draggable", "false");
      imgElement.setAttribute("data-score", scoreImg);

      let top = 0;
      const lastEle = lastColumn[i].lastElementChild;
      if (lastEle) {
        top = parseInt(lastEle.style.top) + 25;
      }

      imgElement.style.top = top + "px";

      lastColumn[i].appendChild(imgElement);
    }

    // get the hidden cards

    const listElement = document.querySelectorAll("#container .col img");
    const totalHidden = Array.from(listElement).filter(
      (el) => parseInt(el.dataset.score) === 0
    ).length; // Count hidden cards

    // Hide button if all hidden cards are revealed
    if (listCard.length === totalHidden) {
      this.style.display = "none";
      console.log(listCard.length);
    }
  }
});

/**
 Check if a column is complete (contains a full sequence from 1 to 13).
 If complete, remove the sequence and move it to the "complete" panel.
 */
function checkComplete(columnEle) {
  // Get all cards in the column
  const cards = Array.from(columnEle.children);
  if (cards.length >= 13) {
    let score = 1;
    // Check if the last 13 cards form a complete sequence from 1 to 13
    for (let i = cards.length - 13; i < cards.length; i++) {
      if (parseInt(cards[i].dataset.score) !== score) {
        return;
      }
      score++;
    }

    // Collect the completed sequence
    const completedCards = [];
    for (let i = 0; i < 13; i++) {
      completedCards.unshift(columnEle.lastElementChild); // get from end
      columnEle.removeChild(columnEle.lastElementChild);
    }

    // Create a container for the completed sequence
    const seqDiv = document.createElement("div");
    seqDiv.className = "completed-sequence";
    seqDiv.style.position = "absolute";
    const pnComplete = document.getElementById("complete");
    let left = 0;
    if (pnComplete.lastElementChild) {
      left = parseInt(pnComplete.lastElementChild.style.left) + 25;
    }
    seqDiv.style.left = left + "px";

    // Add the completed cards to the container
    let top = 0;
    completedCards.forEach((card) => {
      card.style.position = "absolute";
      card.style.top = top + "px";
      card.style.left = "0px";
      top += 25;
      seqDiv.appendChild(card);
    });

    // Append the completed sequence to the complete panel
    pnComplete.appendChild(seqDiv);
  }
}
