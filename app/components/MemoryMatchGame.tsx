"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  BellIcon,
  CandleIcon,
  CandyCaneIcon,
  GiftIcon,
  SnowflakeIcon,
  StarIcon,
  StockingIcon,
  TreeIcon,
} from "./FestiveIcons";

interface MemoryMatchGameProps {
  onWin: () => void;
}

interface MemoryCard {
  uid: number;
  pairId: string;
  label: string;
  matched: boolean;
}

const CARD_PAIRS = [
  { pairId: "tree", label: "Evergreen Tree" },
  { pairId: "gift", label: "Wrapped Gift" },
  { pairId: "snowflake", label: "Snowflake" },
  { pairId: "star", label: "North Star" },
  { pairId: "bell", label: "Jingle Bell" },
  { pairId: "candy", label: "Candy Cane" },
  { pairId: "stocking", label: "Stocking" },
  { pairId: "candle", label: "Holiday Candle" },
];

function createDeck(): MemoryCard[] {
  const doubled = [...CARD_PAIRS, ...CARD_PAIRS].map((item, idx) => ({
    uid: idx,
    pairId: item.pairId,
    label: item.label,
    matched: false,
  }));

  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

function CardSymbol({ pairId }: { pairId: string }) {
  const cls = "w-7 h-7 sm:w-8 sm:h-8";
  switch (pairId) {
    case "tree":
      return <TreeIcon className={cls} />;
    case "gift":
      return <GiftIcon className={cls} />;
    case "snowflake":
      return <SnowflakeIcon className={cls} />;
    case "star":
      return <StarIcon className={cls} />;
    case "bell":
      return <BellIcon className={cls} />;
    case "candy":
      return <CandyCaneIcon className={cls} />;
    case "stocking":
      return <StockingIcon className={cls} />;
    default:
      return <CandleIcon className={cls} />;
  }
}

export function MemoryMatchGame({ onWin }: MemoryMatchGameProps) {
  const [cards, setCards] = useState<MemoryCard[]>(() => createDeck());
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const matchedPairs = cards.filter((c) => c.matched).length / 2;

  const handleCardClick = (index: number) => {
    if (locked) return;
    if (flippedIndices.includes(index)) return;
    if (cards[index].matched) return;

    const nextFlipped = [...flippedIndices, index];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [firstIdx, secondIdx] = nextFlipped;
      const firstCard = cards[firstIdx];
      const secondCard = cards[secondIdx];

      if (firstCard.pairId === secondCard.pairId) {
        const nextCards = cards.map((card, i) =>
          i === firstIdx || i === secondIdx ? { ...card, matched: true } : card
        );
        setCards(nextCards);
        setFlippedIndices([]);

        if (nextCards.every((c) => c.matched)) {
          onWin();
        }
      } else {
        setLocked(true);
        timeoutRef.current = setTimeout(() => {
          setFlippedIndices([]);
          setLocked(false);
        }, 680);
      }
    }
  };

  return (
    <div className="flex flex-col items-center">
      {/* Stats */}
      <div className="flex items-center justify-between w-full max-w-[340px] mb-4 px-1 text-sm font-semibold text-[#465c52]">
        <span>
          Pairs:{" "}
          <strong className="text-[#1a2e25]" style={{ fontFamily: "var(--font-mono)" }}>
            {matchedPairs} / 8
          </strong>
        </span>
        <span>
          Moves:{" "}
          <strong className="text-[#1a2e25]" style={{ fontFamily: "var(--font-mono)" }}>
            {moves}
          </strong>
        </span>
      </div>

      {/* 4x4 Grid */}
      <div
        className="w-full max-w-[340px] grid grid-cols-4 gap-2.5"
        role="grid"
        aria-label="4 by 4 memory card grid"
      >
        {cards.map((card, idx) => {
          const isRevealed = card.matched || flippedIndices.includes(idx);

          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleCardClick(idx)}
              disabled={isRevealed || locked}
              aria-label={isRevealed ? card.label : `Hidden ornament card ${idx + 1}`}
              className={`aspect-square rounded-2xl border-2 flex items-center justify-center transition-all duration-200 select-none ${
                card.matched
                  ? "bg-[#1f5e43] border-[#1f5e43] text-[#fcf7ee] shadow-sm"
                  : isRevealed
                  ? "bg-white border-[#c8922a] text-[#b8292f] shadow-md"
                  : "bg-[#142a22] hover:bg-[#1b382e] border-[#27483b] text-[#c8922a]/70 cursor-pointer active:scale-95"
              }`}
            >
              {isRevealed ? (
                <CardSymbol pairId={card.pairId} />
              ) : (
                <SnowflakeIcon className="w-5 h-5 opacity-60" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
