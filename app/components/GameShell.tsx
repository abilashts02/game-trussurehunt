"use client";

import React from "react";
import type { GameConfig } from "../data/games";
import { ArrowLeftIcon, CheckCircleIcon, RefreshIcon, StarIcon } from "./FestiveIcons";

interface GameShellProps {
  game: GameConfig;
  isCompleted: boolean;
  justWon: boolean;
  onBack: () => void;
  onReset: () => void;
  children: React.ReactNode;
}

export function GameShell({
  game,
  isCompleted,
  justWon,
  onBack,
  onReset,
  children,
}: GameShellProps) {
  return (
    <div className="w-full max-w-xl mx-auto">
      <div className="rounded-3xl bg-[#fcf7ee] border border-[#dfd2bc] shadow-[0_24px_60px_-15px_rgba(0,0,0,0.55)] p-5 sm:p-8">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#dfd2bc]">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#f3eadb] hover:bg-[#e8dcc7] border border-[#dfd2bc] px-3 py-2 text-xs sm:text-sm font-semibold text-[#1a2e25] transition-colors cursor-pointer"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            PIN Vault
          </button>

          <div className="flex items-center gap-2">
            {isCompleted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#1f5e43]/12 border border-[#1f5e43]/30 px-2.5 py-1 text-xs font-semibold text-[#1f5e43]">
                <CheckCircleIcon className="w-3.5 h-3.5" />
                {game.sealLabel}
              </span>
            )}
            <button
              type="button"
              onClick={onReset}
              aria-label="Restart game"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#f3eadb] hover:bg-[#e8dcc7] border border-[#dfd2bc] px-3 py-2 text-xs sm:text-sm font-semibold text-[#1a2e25] transition-colors cursor-pointer"
            >
              <RefreshIcon className="w-4 h-4" />
              Restart
            </button>
          </div>
        </div>

        {/* Title & Instructions (shown while playing) */}
        {!justWon && (
          <div className="mt-5 text-center">
            <h1
              className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1a2e25]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {game.title}
            </h1>
            <p className="mt-1.5 text-sm text-[#465c52] max-w-md mx-auto leading-relaxed">
              {game.instructions}
            </p>
          </div>
        )}

        {/* Hint Screen Only (shown when won or re-entering a completed PIN) */}
        {justWon ? (
          <div
            role="status"
            className="mt-6 rounded-2xl bg-[#1f5e43] text-[#fcf7ee] p-6 sm:p-8 shadow-md text-center"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#c8922a] text-[#0c1b16] flex items-center justify-center mx-auto mb-4">
              <StarIcon className="w-6 h-6" />
            </div>
            <h1
              className="text-2xl sm:text-3xl font-bold tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {game.sealLabel} Unlocked
            </h1>
            <p className="mt-3 text-base sm:text-lg text-[#fcf7ee]/95 leading-relaxed max-w-md mx-auto whitespace-pre-line">
              {game.treasureClue}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onReset}
                className="rounded-xl bg-[#fcf7ee] hover:bg-[#f3eadb] text-[#1a2e25] px-5 py-2.5 text-sm font-bold transition-colors cursor-pointer"
              >
                Play Again
              </button>
              <button
                type="button"
                onClick={onBack}
                className="rounded-xl bg-[#142a22] hover:bg-[#0c1b16] text-[#fcf7ee] px-5 py-2.5 text-sm font-semibold transition-colors cursor-pointer"
              >
                Enter Next PIN
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6">{children}</div>
        )}
      </div>
    </div>
  );
}
