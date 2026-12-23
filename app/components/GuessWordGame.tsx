"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { BackspaceIcon } from "./FestiveIcons";

interface GuessWordGameProps {
  onWin: () => void;
}

interface WordEntry {
  word: string;
  hint: string;
}

const WORD_LENGTH = 4;

const WORD_BANK: WordEntry[] = [
  { word: "GIFT", hint: "🎁 🎀 A wrapped present under the tree." },
  { word: "SNOW", hint: "❄️ ☃️ Soft white flakes falling in winter." },
  { word: "STAR", hint: "⭐ ✨ Shines brightly at the top of the tree." },
  { word: "BELL", hint: "🔔 🛷 Rings and jingles on Santa's sleigh." },
  { word: "TREE", hint: "🎄 💡 An evergreen decorated with lights." },
  { word: "NOEL", hint: "🎶 🎄 Another word for Christmas or a carol." },
  { word: "GOLD", hint: "🪙 ✨ A shimmering color for ribbons and bells." },
  { word: "CAKE", hint: "🎂 🍰 A sweet festive dessert to share." },
  { word: "WISH", hint: "🌠 💫 What you make upon a holiday star." },
  { word: "SONG", hint: "🎵 🎤 Carols are this kind of festive music." },
];

type LetterState = "correct" | "present" | "absent" | "empty";

const KEYBOARD_ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACK"],
];

function evaluateGuess(guess: string, target: string): LetterState[] {
  const result: LetterState[] = Array(WORD_LENGTH).fill("absent");
  const remaining: Record<string, number> = {};

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guess[i] === target[i]) {
      result[i] = "correct";
    } else {
      const ch = target[i];
      remaining[ch] = (remaining[ch] ?? 0) + 1;
    }
  }

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (result[i] === "correct") continue;
    const ch = guess[i];
    if ((remaining[ch] ?? 0) > 0) {
      result[i] = "present";
      remaining[ch] -= 1;
    }
  }

  return result;
}

export function GuessWordGame({ onWin }: GuessWordGameProps) {
  const [entry] = useState<WordEntry>(
    () => WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)]
  );
  const [guesses, setGuesses] = useState<string[]>([]);
  const [currentGuess, setCurrentGuess] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [gameOver, setGameOver] = useState<"won" | "lost" | null>(null);

  const target = entry.word;

  const keyStates = useMemo(() => {
    const map: Record<string, LetterState> = {};
    const priority: Record<LetterState, number> = {
      empty: 0,
      absent: 1,
      present: 2,
      correct: 3,
    };

    for (const guess of guesses) {
      const evals = evaluateGuess(guess, target);
      for (let i = 0; i < WORD_LENGTH; i++) {
        const ch = guess[i];
        const nextState = evals[i];
        if (!map[ch] || priority[nextState] > priority[map[ch]]) {
          map[ch] = nextState;
        }
      }
    }
    return map;
  }, [guesses, target]);

  const submitGuess = useCallback(() => {
    if (gameOver) return;
    if (currentGuess.length !== WORD_LENGTH) {
      setStatusMsg(`Please enter a ${WORD_LENGTH}-letter word.`);
      return;
    }

    const nextGuesses = [...guesses, currentGuess];
    setGuesses(nextGuesses);
    setCurrentGuess("");
    setStatusMsg(null);

    if (currentGuess === target) {
      setGameOver("won");
      onWin();
    } else if (nextGuesses.length >= 6) {
      setGameOver("lost");
      setStatusMsg(`Out of tries! The secret word was ${target}.`);
    }
  }, [currentGuess, gameOver, guesses, target, onWin]);

  const handleKey = useCallback(
    (key: string) => {
      if (gameOver) return;
      setStatusMsg(null);

      if (key === "ENTER") {
        submitGuess();
      } else if (key === "BACK") {
        setCurrentGuess((prev) => prev.slice(0, -1));
      } else if (/^[A-Z]$/.test(key) && currentGuess.length < WORD_LENGTH) {
        setCurrentGuess((prev) => prev + key);
      }
    },
    [currentGuess.length, gameOver, submitGuess]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Enter") {
        e.preventDefault();
        handleKey("ENTER");
      } else if (e.key === "Backspace") {
        e.preventDefault();
        handleKey("BACK");
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handleKey(e.key.toUpperCase());
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleKey]);

  return (
    <div className="flex flex-col items-center">
      {/* Visible Hint */}
      <div className="mb-4 w-full max-w-sm">
        <p className="text-xs sm:text-sm text-[#1a2e25] bg-[#f3eadb] border border-[#dfd2bc] rounded-xl px-3.5 py-2 text-center font-medium">
          <strong className="text-[#1f5e43]">Clue:</strong> {entry.hint}
        </p>
      </div>

      {/* 6x4 Word Grid */}
      <div className="grid grid-rows-6 gap-1.5 mb-4" aria-label="Word guess grid">
        {Array.from({ length: 6 }).map((_, rowIdx) => {
          const submitted = guesses[rowIdx];
          const isCurrent = rowIdx === guesses.length && !gameOver;
          const rowLetters = submitted
            ? submitted.split("")
            : isCurrent
            ? currentGuess.padEnd(WORD_LENGTH, " ").split("")
            : Array(WORD_LENGTH).fill("");
          const rowStates = submitted ? evaluateGuess(submitted, target) : null;

          return (
            <div key={rowIdx} className="grid grid-cols-4 gap-2">
              {rowLetters.map((letter, colIdx) => {
                const state = rowStates ? rowStates[colIdx] : "empty";
                const trimmed = letter.trim();
                let cellStyle =
                  "bg-[#f3eadb] border-[#dfd2bc] text-[#1a2e25]";
                if (state === "correct") {
                  cellStyle = "bg-[#1f5e43] border-[#1f5e43] text-[#fcf7ee]";
                } else if (state === "present") {
                  cellStyle = "bg-[#c8922a] border-[#c8922a] text-[#fcf7ee]";
                } else if (state === "absent") {
                  cellStyle = "bg-[#465c52] border-[#465c52] text-[#fcf7ee]";
                } else if (trimmed) {
                  cellStyle = "bg-white border-[#1a2e25] text-[#1a2e25]";
                }

                return (
                  <div
                    key={colIdx}
                    className={`w-12 h-12 sm:w-13 sm:h-13 rounded-xl border-2 flex items-center justify-center text-xl font-bold transition-colors ${cellStyle}`}
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    {trimmed}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Status message */}
      <div className="min-h-[1.75rem] mb-3 text-center">
        {statusMsg && (
          <p role="status" className="text-xs sm:text-sm font-semibold text-[#b8292f]">
            {statusMsg}
          </p>
        )}
      </div>

      {/* On-screen Keyboard */}
      <div className="w-full max-w-md flex flex-col gap-1.5">
        {KEYBOARD_ROWS.map((row, rIdx) => (
          <div key={rIdx} className="flex justify-center gap-1">
            {row.map((key) => {
              const state = keyStates[key];
              let keyStyle =
                "bg-[#f3eadb] hover:bg-[#e8dcc7] text-[#1a2e25] border-[#dfd2bc]";
              if (state === "correct") {
                keyStyle = "bg-[#1f5e43] text-[#fcf7ee] border-[#1f5e43]";
              } else if (state === "present") {
                keyStyle = "bg-[#c8922a] text-[#fcf7ee] border-[#c8922a]";
              } else if (state === "absent") {
                keyStyle = "bg-[#465c52]/80 text-[#fcf7ee] border-[#465c52]";
              }

              const isWide = key === "ENTER" || key === "BACK";

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleKey(key)}
                  aria-label={key === "BACK" ? "Backspace" : key}
                  className={`h-11 rounded-lg border font-bold text-xs sm:text-sm flex items-center justify-center transition-colors cursor-pointer ${
                    isWide ? "px-2.5 sm:px-3.5" : "flex-1 max-w-[36px]"
                  } ${keyStyle}`}
                >
                  {key === "BACK" ? <BackspaceIcon className="w-4 h-4" /> : key}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
