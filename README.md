# Sorting Card Game 
A web-based card sorting game built with vanilla HTML, CSS, and JavaScript. The objective is to create complete sequences of cards from King (13) down to Ace (1) in descending order.

##  Game Overview

This is a Spider Solitaire-inspired card game where players must organize cards into complete sequences. The game uses two full decks of cards (104 cards total) and features drag-and-drop gameplay with automatic sequence completion detection.

##  Features

- **Drag & Drop Interface**: Intuitive mouse-based card movement
- **Smart Move Validation**: Only valid moves are allowed according to Solitaire rules
- **Automatic Card Reveal**: Hidden cards are automatically revealed when accessible
- **Sequence Completion**: Complete sequences (K-Q-J-10-9-8-7-6-5-4-3-2-A) are automatically moved to the foundation
- **Spare Card Distribution**: Deal additional cards when needed
- **Visual Feedback**: Cards visually follow the mouse during dragging

##  How to Play

### Objective
Create 8 complete sequences of 13 cards each, running from King (13) down to Ace (1).

### Game Rules
1. **Valid Moves**: Cards can only be placed on other cards that are one rank higher
   - Example: A 7 can be placed on an 8
   - Example: A Queen can be placed on a King

2. **Empty Columns**: Only Kings can be placed in empty columns

3. **Moving Sequences**: You can move sequences of cards if they are in proper descending order

4. **Hidden Cards**: Cards are automatically revealed when they become the top card of a pile

5. **Spare Cards**: Click the spare card pile to deal one additional card to each column

6. **Winning**: Complete all 8 sequences to win the game

### Controls
- **Mouse Down**: Select a card or sequence to move
- **Mouse Drag**: Move the selected cards visually
- **Mouse Up**: Drop cards in the target location
- **Click Spare Cards**: Distribute additional cards to all columns

## Project Structure


##  Installation & Setup

1. **Clone or Download** the project files
2. **Ensure Image Assets**: Make sure all card images are in the `images/` folder
   - Card naming convention: `{number}_{suit}.png`
   - Numbers: 1-13 (1=Ace, 11=Jack, 12=Queen, 13=King)
   - Suits: a=Spades, b=Hearts, c=Diamonds, d=Clubs
   - Hidden card: `hidden.png`
3. **Open**: Open `index.html` in any modern web browser
4. **Play**: Start playing immediately!

##  Technical Details

### Technologies Used
- **HTML5**: Game structure and layout
- **CSS3**: Styling, positioning, and visual effects
- **Vanilla JavaScript**: Game logic, drag & drop functionality, DOM manipulation

### Key JavaScript Functions
- `init()`: Initialize card template array
- `randomCard()`: Shuffle and create 104-card deck
- `checkMove()`: Validate if a card/sequence can be moved
- `moveToColumn()`: Handle card placement in columns
- `checkComplete()`: Detect and handle complete sequences
- `openCard()`: Reveal hidden cards

### Browser Compatibility
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

##  Customization

### Changing Card Images
Replace images in the `images/` folder following the naming convention:
- `{rank}_{suit}.png` where rank is 1-13 and suit is a/b/c/d

### Styling Modifications
Edit `css/style.css` to customize:
- Card dimensions and spacing
- Background colors and themes
- Animation effects
- Layout positioning

### Game Rules
Modify `js/script.js` to adjust:
- Number of columns (currently 8)
- Deck composition (currently 2 full decks)
- Move validation rules
- Winning conditions

##  Known Issues & Limitations

- Cards must be properly positioned manually in columns
- No undo functionality
- No save/load game state
- No difficulty levels or variations
- Limited mobile responsiveness

## Future Enhancements

- [ ] Add undo/redo functionality
- [ ] Implement different difficulty levels
- [ ] Add game statistics and scoring
- [ ] Improve mobile responsiveness
- [ ] Add sound effects and animations
- [ ] Implement game state persistence
- [ ] Add different card themes
- [ ] Create tutorial/help system

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -am 'Add new feature'`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Create a Pull Request


## Acknowledgments

- Inspired by classic Spider Solitaire
- Card game mechanics based on traditional Solitaire rules
- Built as a learning project for web development


