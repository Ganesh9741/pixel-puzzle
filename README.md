# 8-Puzzle — Pixel Edition

A tiny 2D sliding tile puzzle built with Next.js, styled like an 8-bit arcade cabinet.

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![React](https://img.shields.io/badge/React-19-149eca)
![License](https://img.shields.io/badge/license-MIT-green)

## The game

A 3x3 board holds tiles numbered 1-8 and one empty gap. Slide the tiles
(click one next to the gap, or use the arrow keys) until they read 1 to 8 in
order with the gap at the end.

- Moves counter
- Guaranteed-solvable scrambles (the board is shuffled by legal moves only)
- Blinking win screen with your move count
- Chiptune blips generated with the Web Audio API
- Fully keyboard playable, no images or external fonts

## Controls

| Input | Action |
| --- | --- |
| Click a tile | Slide it into the gap (if adjacent) |
| Arrow keys | Slide a tile in that direction |
| New Game | Scramble a fresh board |
| Reset | Put the tiles back in order |

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

To build for production:

```bash
npm run build
npm start
```

## Project structure

```
app/
  layout.js    Root layout and metadata
  page.js      Renders the game
  Puzzle.js    Game logic and board UI (client component)
  globals.css  Pixel-art styling
```

## How the scramble works

Instead of shuffling the tiles randomly (which can produce unsolvable boards),
the game starts from the solved state and walks the empty square through 250
random legal moves. Every reachable position is solvable, so every generated
board can be finished.
