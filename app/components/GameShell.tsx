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

        {/* Title & Instructions */}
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

        {/* Victory / Treasure Clue Banner */}
        {justWon && (
          <div
            role="status"
            className="mt-5 rounded-2xl bg-[#1f5e43] text-[#fcf7ee] p-4 sm:p-5 shadow-md"
          >
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#c8922a] text-[#0c1b16] flex items-center justify-center shrink-0">
                <StarIcon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-base">
                  {game.sealLabel} Earned!
                </p>
                <p className="mt-1 text-sm text-[#fcf7ee]/90 leading-relaxed">
                  {game.treasureClue}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={onBack}
                    className="rounded-xl bg-[#fcf7ee] hover:bg-[#f3eadb] text-[#1a2e25] px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Enter Next PIN
                  </button>
                  <button
                    type="button"
                    onClick={onReset}
                    className="rounded-xl bg-[#142a22] hover:bg-[#0c1b16] text-[#fcf7ee] px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Play Again
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Game Surface */}
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
