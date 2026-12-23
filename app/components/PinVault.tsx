"use client";

import React, { useEffect, useState } from "react";
import { CHRISTMAS_GAMES, findGameByPin, type GameConfig } from "../data/games";
import {
  BackspaceIcon,
  KeyIcon,
  LockIcon,
} from "./FestiveIcons";

interface PinVaultProps {
  onUnlockGame: (game: GameConfig) => void;
}

const KEYPAD_KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

export function PinVault({ onUnlockGame }: PinVaultProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);
  const [showHostGuide, setShowHostGuide] = useState(false);

  const handleDigit = (digit: string) => {
    setError(null);
    setPin((prev) => {
      if (prev.length >= 4) return prev;
      const next = prev + digit;
      if (next.length === 4) {
        const matched = findGameByPin(next);
        if (matched) {
          setTimeout(() => onUnlockGame(matched), 140);
        } else {
          setTimeout(() => {
            setShaking(true);
            setError(
              "That 4-digit PIN does not match any workshop game. Check your clue and try again."
            );
            setTimeout(() => {
              setShaking(false);
              setPin("");
            }, 420);
          }, 120);
        }
      }
      return next;
    });
  };

  const handleBackspace = () => {
    setError(null);
    setPin((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setError(null);
    setPin("");
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === "Escape") {
        e.preventDefault();
        handleClear();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="rounded-3xl bg-[#fcf7ee] border border-[#dfd2bc] shadow-[0_24px_60px_-15px_rgba(0,0,0,0.55)] p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#1f5e43] text-[#fcf7ee] flex items-center justify-center mb-4 shadow-sm">
            <LockIcon className="w-6 h-6" />
          </div>
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1a2e25]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Treasure Hunt
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#465c52] max-w-xs leading-relaxed">
            Enter your 4-digit workshop PIN to unlock one of the four Christmas games.
          </p>
        </div>

        {/* 4-digit PIN slots */}
        <div
          className={`mt-7 flex items-center justify-center gap-3 ${
            shaking ? "animate-shake" : ""
          }`}
          role="group"
          aria-label="4-digit PIN entry"
        >
          {[0, 1, 2, 3].map((index) => {
            const char = pin[index];
            const isActive = pin.length === index;
            return (
              <div
                key={index}
                className={`w-14 h-16 rounded-2xl border-2 flex items-center justify-center text-2xl font-bold transition-colors ${
                  error
                    ? "border-[#b8292f] bg-[#b8292f]/10 text-[#b8292f]"
                    : char
                    ? "border-[#1f5e43] bg-[#1f5e43]/10 text-[#1a2e25]"
                    : isActive
                    ? "border-[#c8922a] bg-white text-[#1a2e25]"
                    : "border-[#dfd2bc] bg-[#f3eadb] text-[#465c52]"
                }`}
                style={{ fontFamily: "var(--font-mono)" }}
              >
                {char ?? ""}
              </div>
            );
          })}
        </div>

        {/* Error feedback */}
        <div className="min-h-[2.75rem] mt-3 flex items-center justify-center text-center">
          {error ? (
            <p role="alert" className="text-xs sm:text-sm font-medium text-[#b8292f]">
              {error}
            </p>
          ) : (
            <p className="text-xs text-[#465c52]">
              Use the keypad below or type digits on your keyboard.
            </p>
          )}
        </div>

        {/* Numeric keypad */}
        <div className="mt-3 grid grid-cols-3 gap-2.5">
          {KEYPAD_KEYS.map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigit(digit)}
              className="h-14 rounded-2xl bg-[#f3eadb] hover:bg-[#e8dcc7] active:scale-[0.97] border border-[#dfd2bc] text-xl font-bold text-[#1a2e25] transition-all cursor-pointer"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            onClick={handleClear}
            className="h-14 rounded-2xl bg-[#f3eadb]/70 hover:bg-[#e8dcc7] active:scale-[0.97] border border-[#dfd2bc] text-xs font-semibold uppercase tracking-wider text-[#465c52] transition-all cursor-pointer"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => handleDigit("0")}
            className="h-14 rounded-2xl bg-[#f3eadb] hover:bg-[#e8dcc7] active:scale-[0.97] border border-[#dfd2bc] text-xl font-bold text-[#1a2e25] transition-all cursor-pointer"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Delete last digit"
            className="h-14 rounded-2xl bg-[#f3eadb]/70 hover:bg-[#e8dcc7] active:scale-[0.97] border border-[#dfd2bc] flex items-center justify-center text-[#1a2e25] transition-all cursor-pointer"
          >
            <BackspaceIcon className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Discreet Host PIN Reference */}
      <div className="mt-4 text-center">
        <button
          type="button"
          onClick={() => setShowHostGuide((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#fcf7ee]/75 hover:text-[#fcf7ee] transition-colors cursor-pointer py-1 px-3 rounded-full"
        >
          <KeyIcon className="w-3.5 h-3.5 text-[#c8922a]" />
          {showHostGuide ? "Hide Host PIN Guide" : "Host PIN Guide"}
        </button>

        {showHostGuide && (
          <div className="mt-2.5 rounded-2xl bg-[#142a22] border border-[#27483b] p-3.5 text-left text-xs text-[#fcf7ee]/90 shadow-lg">
            <p className="font-semibold text-[#c8922a] mb-2">
              Organizer PINs (click any to launch):
            </p>
            <div className="grid grid-cols-2 gap-2">
              {CHRISTMAS_GAMES.map((game) => (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => onUnlockGame(game)}
                  className="flex items-center justify-between rounded-xl bg-[#0c1b16] hover:bg-[#1a382d] border border-[#27483b] px-3 py-2 text-left transition-colors cursor-pointer"
                >
                  <span className="truncate pr-2 font-medium">{game.shortTitle}</span>
                  <span
                    className="font-bold text-[#c8922a] shrink-0"
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    {game.pin}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
