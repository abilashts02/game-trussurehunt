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

const WORD_BANK: WordEntry[] = [
  { word: "BELLS", hint: "They jingle all the way on a sleigh." },
  { word: "FROST", hint: "Icy crystals that sparkle on winter windows." },
  { word: "SANTA", hint: "He wears a red suit and delivers gifts." },
  { word: "HOLLY", hint: "Prickly green leaves with bright red berries." },
  { word: "GIFTS", hint: "Wrapped in ribbons under the Christmas tree." },
  { word: "CAROL", hint: "A festive song sung door to door." },
  { word: "SNOWY", hint: "Covered in white winter flakes." },
  { word: "MERRY", hint: "Cheerful and bright, as in '____ Christmas'." },
  { word: "NORTH", hint: "The direction of Santa's workshop pole." },
  { word: "ELVES", hint: "Santa's nimble toy-making helpers." },
  { word: "COCOA", hint: "A warm chocolate drink topped with marshmallows." },
  { word: "CANDY", hint: "Striped peppermint canes are a sweet ____." },
  { word: "JOLLY", hint: "Happy and full of holiday spirit." },
  { word: "LIGHT", hint: "Strings of glowing bulbs on the tree." },
];

type LetterState = "correct" | "present" | "absent" | "empty";

const KEYBOARD_ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACK"],
];

function evaluateGuess(guess: string, target: string): LetterState[] {
  const result: LetterState[] = Array(5).fill("absent");
  const remaining: Record<string, number> = {};

  for (let i = 0; i < 5; i++) {
    if (guess[i] === target[i]) {
      result[i] = "correct";
    } else {
      const ch = target[i];
      remaining[ch] = (remaining[ch] ?? 0) + 1;
    }
  }

  for (let i = 0; i < 5; i++) {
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
  const [showHint, setShowHint] = useState(false);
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
      for (let i = 0; i < 5; i++) {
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
    if (currentGuess.length !== 5) {
      setStatusMsg("Please enter a 5-letter word.");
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
      } else if (/^[A-Z]$/.test(key) && currentGuess.length < 5) {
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
      {/* Hint Bar */}
      <div className="mb-4 flex flex-col items-center gap-1.5">
        <button
          type="button"
          onClick={() => setShowHint((h) => !h)}
          className="text-xs font-semibold text-[#1f5e43] hover:text-[#142a22] underline underline-offset-4 cursor-pointer"
        >
          {showHint ? "Hide Festive Hint" : "Need a Festive Hint?"}
        </button>
        {showHint && (
          <p className="text-xs text-[#465c52] bg-[#f3eadb] border border-[#dfd2bc] rounded-xl px-3 py-1.5 text-center">
            {entry.hint}
          </p>
        )}
      </div>

      {/* 6x5 Word Grid */}
      <div className="grid grid-rows-6 gap-1.5 mb-4" aria-label="Word guess grid">
        {Array.from({ length: 6 }).map((_, rowIdx) => {
          const submitted = guesses[rowIdx];
          const isCurrent = rowIdx === guesses.length && !gameOver;
          const rowLetters = submitted
            ? submitted.split("")
            : isCurrent
            ? currentGuess.padEnd(5, " ").split("")
            : Array(5).fill("");
          const rowStates = submitted ? evaluateGuess(submitted, target) : null;

          return (
            <div key={rowIdx} className="grid grid-cols-5 gap-1.5">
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
                    className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl border-2 flex items-center justify-center text-lg sm:text-xl font-bold transition-colors ${cellStyle}`}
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
