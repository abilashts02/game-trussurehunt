"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { GiftIcon, SnowflakeIcon, StarIcon, TreeIcon } from "./FestiveIcons";

interface OrnamentSequenceGameProps {
  onWin: () => void;
}

const TARGET_ROUNDS = 6;

function nextRandomPad(): number {
  return Math.floor(Math.random() * 4);
}

const PADS = [
  {
    id: 0,
    label: "Evergreen Tree",
    base: "bg-[#1f5e43] border-[#174833] text-[#fcf7ee]",
    active: "bg-[#2ea371] border-[#fcf7ee] text-white scale-[1.03] shadow-lg",
    freq: 329.63,
  },
  {
    id: 1,
    label: "Crimson Gift",
    base: "bg-[#b8292f] border-[#8f1d22] text-[#fcf7ee]",
    active: "bg-[#ef4444] border-[#fcf7ee] text-white scale-[1.03] shadow-lg",
    freq: 392.0,
  },
  {
    id: 2,
    label: "Golden Star",
    base: "bg-[#c8922a] border-[#9e711d] text-[#fcf7ee]",
    active: "bg-[#f5b942] border-[#fcf7ee] text-[#1a2e25] scale-[1.03] shadow-lg",
    freq: 440.0,
  },
  {
    id: 3,
    label: "Frost Snowflake",
    base: "bg-[#275473] border-[#1c3d54] text-[#fcf7ee]",
    active: "bg-[#3d85b8] border-[#fcf7ee] text-white scale-[1.03] shadow-lg",
    freq: 523.25,
  },
] as const;

function PadIcon({ id }: { id: number }) {
  const cls = "w-8 h-8 sm:w-9 sm:h-9";
  switch (id) {
    case 0:
      return <TreeIcon className={cls} />;
    case 1:
      return <GiftIcon className={cls} />;
    case 2:
      return <StarIcon className={cls} />;
    default:
      return <SnowflakeIcon className={cls} />;
  }
}

export function OrnamentSequenceGame({ onWin }: OrnamentSequenceGameProps) {
  const [phase, setPhase] = useState<"idle" | "showing" | "input" | "failed" | "won">("idle");
  const [sequence, setSequence] = useState<number[]>([]);
  const [inputIndex, setInputIndex] = useState(0);
  const [activePad, setActivePad] = useState<number | null>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const playTone = useCallback((freq: number) => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch {
      // Audio is optional
    }
  }, []);

  const playSequence = useCallback(
    (seq: number[]) => {
      clearTimers();
      setPhase("showing");
      setInputIndex(0);
      setActivePad(null);

      seq.forEach((padId, stepIdx) => {
        const startAt = 420 + stepIdx * 620;
        const t1 = setTimeout(() => {
          setActivePad(padId);
          playTone(PADS[padId].freq);
        }, startAt);

        const t2 = setTimeout(() => {
          setActivePad(null);
        }, startAt + 360);

        timersRef.current.push(t1, t2);
      });

      const doneAt = 420 + seq.length * 620;
      const tDone = setTimeout(() => {
        setPhase("input");
      }, doneAt);
      timersRef.current.push(tDone);
    },
    [clearTimers, playTone]
  );

  const startGame = () => {
    const firstSeq = [nextRandomPad()];
    setSequence(firstSeq);
    playSequence(firstSeq);
  };

  const handlePadPress = (padId: number) => {
    if (phase !== "input") return;

    setActivePad(padId);
    playTone(PADS[padId].freq);
    const tFlash = setTimeout(() => setActivePad(null), 220);
    timersRef.current.push(tFlash);

    if (sequence[inputIndex] !== padId) {
      setPhase("failed");
      return;
    }

    const nextIdx = inputIndex + 1;
    if (nextIdx === sequence.length) {
      if (sequence.length >= TARGET_ROUNDS) {
        setPhase("won");
        onWin();
      } else {
        const nextSeq = [...sequence, nextRandomPad()];
        setSequence(nextSeq);
        const tNext = setTimeout(() => {
          playSequence(nextSeq);
        }, 450);
        timersRef.current.push(tNext);
      }
    } else {
      setInputIndex(nextIdx);
    }
  };

  const round = sequence.length;

  return (
    <div className="flex flex-col items-center">
      {/* Status Bar */}
      <div className="flex items-center justify-between w-full max-w-[300px] mb-4 px-1 text-sm font-semibold text-[#465c52]">
        <span>
          Round:{" "}
          <strong className="text-[#1a2e25]" style={{ fontFamily: "var(--font-mono)" }}>
            {round} / {TARGET_ROUNDS}
          </strong>
        </span>
        <span>
          {phase === "idle" && "Ready"}
          {phase === "showing" && "Watch closely..."}
          {phase === "input" && "Your turn!"}
          {phase === "failed" && "Missed pattern"}
          {phase === "won" && "Completed!"}
        </span>
      </div>

      {/* 2x2 Ornament Pads */}
      <div className="w-full max-w-[300px] grid grid-cols-2 gap-3.5">
        {PADS.map((pad) => {
          const isLit = activePad === pad.id;
          return (
            <button
              key={pad.id}
              type="button"
              disabled={phase !== "input"}
              onClick={() => handlePadPress(pad.id)}
              aria-label={pad.label}
              className={`aspect-square rounded-2xl border-2 flex flex-col items-center justify-center gap-2 transition-all duration-150 select-none ${
                isLit ? pad.active : pad.base
              } ${
                phase === "input"
                  ? "cursor-pointer hover:brightness-110 active:scale-95"
                  : "cursor-default opacity-90"
              }`}
            >
              <PadIcon id={pad.id} />
              <span className="text-xs font-bold tracking-wide">{pad.label}</span>
            </button>
          );
        })}
      </div>

      {/* Controls */}
      <div className="mt-5 min-h-[3rem] flex items-center justify-center">
        {(phase === "idle" || phase === "failed") && (
          <button
            type="button"
            onClick={startGame}
            className="rounded-xl bg-[#1f5e43] hover:bg-[#174833] text-[#fcf7ee] px-6 py-2.5 text-sm font-bold transition-colors cursor-pointer shadow-sm"
          >
            {phase === "failed" ? "Try Again from Round 1" : "Start Pattern"}
          </button>
        )}
      </div>
    </div>
  );
}
