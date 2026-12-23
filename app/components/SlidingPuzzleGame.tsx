"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BellIcon,
  CandyCaneIcon,
  GiftIcon,
  SnowflakeIcon,
  StarIcon,
  StockingIcon,
  TreeIcon,
  WreathIcon,
} from "./FestiveIcons";

interface SlidingPuzzleGameProps {
  onWin: () => void;
}

const SOLVED_BOARD = [1, 2, 3, 4, 5, 6, 7, 8, 0];

function isSolved(board: number[]): boolean {
  return board.every((val, idx) => val === SOLVED_BOARD[idx]);
}

function getNeighbors(emptyIdx: number): number[] {
  const row = Math.floor(emptyIdx / 3);
  const col = emptyIdx % 3;
  const neighbors: number[] = [];
  if (row > 0) neighbors.push(emptyIdx - 3);
  if (row < 2) neighbors.push(emptyIdx + 3);
  if (col > 0) neighbors.push(emptyIdx - 1);
  if (col < 2) neighbors.push(emptyIdx + 1);
  return neighbors;
}

function createShuffledBoard(): number[] {
  const board = [...SOLVED_BOARD];
  let emptyIdx = 8;
  let prevEmptyIdx = -1;

  for (let i = 0; i < 85; i++) {
    const candidates = getNeighbors(emptyIdx).filter((idx) => idx !== prevEmptyIdx);
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    board[emptyIdx] = board[pick];
    board[pick] = 0;
    prevEmptyIdx = emptyIdx;
    emptyIdx = pick;
  }

  if (isSolved(board)) {
    // Ensure it never starts already solved
    board[8] = board[7];
    board[7] = 0;
  }
  return board;
}

function TileOrnament({ tile }: { tile: number }) {
  const cls = "w-5 h-5 opacity-80";
  switch (tile) {
    case 1:
      return <TreeIcon className={cls} />;
    case 2:
      return <GiftIcon className={cls} />;
    case 3:
      return <BellIcon className={cls} />;
    case 4:
      return <StarIcon className={cls} />;
    case 5:
      return <SnowflakeIcon className={cls} />;
    case 6:
      return <CandyCaneIcon className={cls} />;
    case 7:
      return <StockingIcon className={cls} />;
    default:
      return <WreathIcon className={cls} />;
  }
}

export function SlidingPuzzleGame({ onWin }: SlidingPuzzleGameProps) {
  const [board, setBoard] = useState<number[]>(() => createShuffledBoard());
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);

  const moveTile = useCallback(
    (tileIdx: number) => {
      if (won) return;
      const emptyIdx = board.indexOf(0);
      const validNeighbors = getNeighbors(emptyIdx);
      if (!validNeighbors.includes(tileIdx)) return;

      const next = [...board];
      next[emptyIdx] = next[tileIdx];
      next[tileIdx] = 0;

      setBoard(next);
      setMoves((m) => m + 1);

      if (isSolved(next)) {
        setWon(true);
        onWin();
      }
    },
    [board, won, onWin]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (won) return;
      const emptyIdx = board.indexOf(0);
      const row = Math.floor(emptyIdx / 3);
      const col = emptyIdx % 3;
      let targetIdx = -1;

      if (e.key === "ArrowUp" && row < 2) targetIdx = emptyIdx + 3;
      else if (e.key === "ArrowDown" && row > 0) targetIdx = emptyIdx - 3;
      else if (e.key === "ArrowLeft" && col < 2) targetIdx = emptyIdx + 1;
      else if (e.key === "ArrowRight" && col > 0) targetIdx = emptyIdx - 1;

      if (targetIdx !== -1) {
        e.preventDefault();
        moveTile(targetIdx);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [board, won, moveTile]);

  return (
    <div className="flex flex-col items-center">
      {/* Stats */}
      <div className="flex items-center justify-between w-full max-w-[300px] mb-4 px-1 text-sm font-semibold text-[#465c52]">
        <span>
          Moves:{" "}
          <strong className="text-[#1a2e25]" style={{ fontFamily: "var(--font-mono)" }}>
            {moves}
          </strong>
        </span>
        <span>Goal: 1 – 8</span>
      </div>

      {/* 3x3 Grid */}
      <div
        className="w-full max-w-[300px] aspect-square rounded-2xl bg-[#142a22] p-2.5 grid grid-cols-3 gap-2.5 shadow-inner"
        role="grid"
        aria-label="3 by 3 sliding puzzle"
      >
        {board.map((tile, idx) => {
          if (tile === 0) {
            return (
              <div
                key="empty"
                className="rounded-xl bg-[#0c1b16]/60 border border-dashed border-[#27483b]"
                aria-label="Empty slot"
              />
            );
          }

          const emptyIdx = board.indexOf(0);
          const canMove = !won && getNeighbors(emptyIdx).includes(idx);
          const isInPlace = tile === idx + 1;

          return (
            <button
              key={tile}
              type="button"
              onClick={() => moveTile(idx)}
              disabled={!canMove && !won}
              className={`rounded-xl flex flex-col items-center justify-center gap-1 font-bold transition-all select-none ${
                won || isInPlace
                  ? "bg-[#1f5e43] text-[#fcf7ee] border border-[#2f7d5b]"
                  : "bg-[#fcf7ee] text-[#1a2e25] border border-[#dfd2bc]"
              } ${
                canMove
                  ? "hover:scale-[1.03] active:scale-[0.97] cursor-pointer shadow-sm ring-1 ring-[#c8922a]/40"
                  : "cursor-default"
              }`}
            >
              <TileOrnament tile={tile} />
              <span className="text-xl leading-none" style={{ fontFamily: "var(--font-mono)" }}>
                {tile}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-xs text-[#465c52] text-center">
        Tip: Tap a tile next to the empty space, or use arrow keys.
      </p>
    </div>
  );
}
