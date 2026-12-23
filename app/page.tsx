"use client";

import React, { useCallback, useState, useSyncExternalStore } from "react";
import type { GameConfig, GameId } from "./data/games";
import { Snowfall } from "./components/Snowfall";
import { PinVault } from "./components/PinVault";
import { GameShell } from "./components/GameShell";
import { SlidingPuzzleGame } from "./components/SlidingPuzzleGame";
import { GuessWordGame } from "./components/GuessWordGame";
import { MemoryMatchGame } from "./components/MemoryMatchGame";
import { OrnamentSequenceGame } from "./components/OrnamentSequenceGame";

const STORAGE_KEY = "north-pole-treasure-seals-v1";
const EMPTY_SEALS: GameId[] = [];
let cachedRaw: string | null = null;
let cachedParsed: GameId[] = EMPTY_SEALS;

function subscribeToSeals(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("seals-updated", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("seals-updated", callback);
  };
}

function getSealsSnapshot(): GameId[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_SEALS;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw);
    cachedParsed = Array.isArray(parsed) ? parsed : EMPTY_SEALS;
    return cachedParsed;
  } catch {
    return EMPTY_SEALS;
  }
}

function getServerSealsSnapshot(): GameId[] {
  return EMPTY_SEALS;
}

export default function Home() {
  const [activeGame, setActiveGame] = useState<GameConfig | null>(null);
  const completedGames = useSyncExternalStore(
    subscribeToSeals,
    getSealsSnapshot,
    getServerSealsSnapshot
  );
  const [justWon, setJustWon] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  const handleUnlockGame = (game: GameConfig) => {
    setActiveGame(game);
    setJustWon(completedGames.includes(game.id));
    setResetSignal((n) => n + 1);
  };

  const handleWin = useCallback(() => {
    if (!activeGame) return;
    setJustWon(true);
    if (completedGames.includes(activeGame.id)) return;
    const next = [...completedGames, activeGame.id];
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("seals-updated"));
    } catch {
      // Ignore storage errors
    }
  }, [activeGame, completedGames]);

  const handleBackToVault = () => {
    setActiveGame(null);
    setJustWon(false);
  };

  const handleResetGame = () => {
    setJustWon(false);
    setResetSignal((n) => n + 1);
  };

  return (
    <div className="relative flex-1 flex flex-col items-center justify-center px-4 py-8 sm:py-12 overflow-x-hidden">
      <Snowfall />

      <main className="relative z-10 w-full">
        {!activeGame ? (
          <PinVault onUnlockGame={handleUnlockGame} />
        ) : (
          <GameShell
            game={activeGame}
            isCompleted={completedGames.includes(activeGame.id)}
            justWon={justWon}
            onBack={handleBackToVault}
            onReset={handleResetGame}
          >
            {activeGame.id === "sliding-puzzle" && (
              <SlidingPuzzleGame key={resetSignal} onWin={handleWin} />
            )}
            {activeGame.id === "guess-word" && (
              <GuessWordGame key={resetSignal} onWin={handleWin} />
            )}
            {activeGame.id === "memory-match" && (
              <MemoryMatchGame key={resetSignal} onWin={handleWin} />
            )}
            {activeGame.id === "ornament-sequence" && (
              <OrnamentSequenceGame key={resetSignal} onWin={handleWin} />
            )}
          </GameShell>
        )}
      </main>
    </div>
  );
}
