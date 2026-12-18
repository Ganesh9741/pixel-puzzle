"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const SIZE = 3;
const SOLVED = [1, 2, 3, 4, 5, 6, 7, 8, 0];

function rowOf(i) {
  return Math.floor(i / SIZE);
}

function colOf(i) {
  return i % SIZE;
}

function neighborsOf(i) {
  const out = [];
  const r = rowOf(i);
  const c = colOf(i);
  if (r > 0) out.push(i - SIZE);
  if (r < SIZE - 1) out.push(i + SIZE);
  if (c > 0) out.push(i - 1);
  if (c < SIZE - 1) out.push(i + 1);
  return out;
}

function isSolved(tiles) {
  return tiles.every((t, i) => t === SOLVED[i]);
}

/* Shuffle by walking the empty square, so the board is always solvable. */
function scramble() {
  const tiles = SOLVED.slice();
  let empty = SIZE * SIZE - 1;
  let prev = -1;

  for (let step = 0; step < 250; step++) {
    const options = neighborsOf(empty).filter((n) => n !== prev);
    const pick = options[Math.floor(Math.random() * options.length)];
    prev = empty;
    tiles[empty] = tiles[pick];
    tiles[pick] = 0;
    empty = pick;
  }

  return isSolved(tiles) ? scramble() : tiles;
}

export default function Puzzle() {
  const [tiles, setTiles] = useState(SOLVED);
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);
  const [ready, setReady] = useState(false);
  const audioRef = useRef(null);

  const newGame = useCallback(() => {
    setTiles(scramble());
    setMoves(0);
    setWon(false);
    setReady(true);
  }, []);

  useEffect(() => {
    newGame();
  }, [newGame]);

  const blip = useCallback((freq = 320, duration = 0.06) => {
    try {
      if (!audioRef.current) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioRef.current = new Ctx();
      }
      const ctx = audioRef.current;
      if (ctx.state === "suspended") ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        ctx.currentTime + duration
      );
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      /* audio is a nicety, never a requirement */
    }
  }, []);

  const playWin = useCallback(() => {
    [523, 659, 784, 1047].forEach((f, i) => {
      setTimeout(() => blip(f, 0.12), i * 110);
    });
  }, [blip]);

  const moveTile = useCallback(
    (index) => {
      if (won) return;

      const empty = tiles.indexOf(0);
      if (!neighborsOf(empty).includes(index)) return;

      const next = tiles.slice();
      next[empty] = next[index];
      next[index] = 0;

      setTiles(next);
      setMoves((m) => m + 1);
      blip(240 + next[empty] * 40);

      if (isSolved(next)) {
        setWon(true);
        playWin();
      }
    },
    [tiles, won, blip, playWin]
  );

  useEffect(() => {
    function onKeyDown(event) {
      const empty = tiles.indexOf(0);
      const r = rowOf(empty);
      const c = colOf(empty);
      let target = -1;

      switch (event.key) {
        case "ArrowUp":
          if (r < SIZE - 1) target = empty + SIZE;
          break;
        case "ArrowDown":
          if (r > 0) target = empty - SIZE;
          break;
        case "ArrowLeft":
          if (c < SIZE - 1) target = empty + 1;
          break;
        case "ArrowRight":
          if (c > 0) target = empty - 1;
          break;
        default:
          return;
      }

      event.preventDefault();
      if (target !== -1) moveTile(target);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [tiles, moveTile]);

  return (
    <main className="page">
      <header style={{ textAlign: "center" }}>
        <h1 className="title">8-Puzzle</h1>
        <p className="subtitle">Slide the tiles into order</p>
      </header>

      <section className="cabinet" aria-label="Puzzle cabinet">
        <div className="hud">
          <span>
            Moves <strong>{String(moves).padStart(3, "0")}</strong>
          </span>
          <span>{won ? "SOLVED!" : "SCRAMBLED"}</span>
        </div>

        <div className="board-wrap">
          <div
            className="board"
            role="grid"
            aria-label="Sliding tile board, 3 by 3"
          >
            {tiles.map((tile, index) =>
              tile === 0 ? (
                <div key={`empty-${index}`} className="cell" aria-hidden="true" />
              ) : (
                <button
                  key={`tile-${tile}`}
                  type="button"
                  className="tile"
                  aria-label={`Tile ${tile}`}
                  onClick={() => moveTile(index)}
                  style={{ visibility: ready ? "visible" : "hidden" }}
                >
                  {tile}
                </button>
              )
            )}
          </div>

          {won && (
            <div className="win" role="status">
              <div className="win-text">YOU WIN!</div>
              <div className="win-sub">Cleared in {moves} moves</div>
              <button type="button" className="btn primary" onClick={newGame}>
                Play Again
              </button>
            </div>
          )}
        </div>

        <div className="controls">
          <button type="button" className="btn primary" onClick={newGame}>
            New Game
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setTiles(SOLVED.slice());
              setMoves(0);
              setWon(false);
              setReady(true);
            }}
          >
            Reset
          </button>
        </div>
      </section>

      <p className="hint">
        Click a tile next to the gap, or use the arrow keys.
        Order them 1 to 8 with the gap at the end.
      </p>
    </main>
  );
}
