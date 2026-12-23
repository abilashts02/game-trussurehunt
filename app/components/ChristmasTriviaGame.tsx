"use client";

import React, { useState } from "react";
import { CheckCircleIcon, RefreshIcon } from "./FestiveIcons";

interface ChristmasTriviaGameProps {
  onWin: () => void;
}

interface Question {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const QUESTIONS: Question[] = [
  {
    prompt:
      "Riddle: I have needles that never sew, and I stay green even when winter winds blow. What am I?",
    options: ["A Pine Tree", "A Snowman", "A Gingerbread House", "A Wool Scarf"],
    correctIndex: 0,
    explanation: "Evergreen pine trees keep their green needles all winter long!",
  },
  {
    prompt:
      "In the classic song 'Rudolph the Red-Nosed Reindeer', how many reindeer pull Santa's sleigh including Rudolph?",
    options: ["7", "8", "9", "10"],
    correctIndex: 2,
    explanation:
      "There are 8 original reindeer plus Rudolph, making 9 in total.",
  },
  {
    prompt:
      "Riddle: You hang me by the chimney with care, hoping sweet treats will soon appear there. What am I?",
    options: ["A Wreath", "A Stocking", "A Tinsel Garland", "A Sleigh Bell"],
    correctIndex: 1,
    explanation: "Christmas stockings are hung by the chimney for small gifts and treats.",
  },
  {
    prompt:
      "Which warm spice gives classic gingerbread cookies their signature holiday flavor?",
    options: ["Oregano", "Ginger & Cinnamon", "Basil", "Paprika"],
    correctIndex: 1,
    explanation: "Ginger and cinnamon give gingerbread its cozy holiday warmth.",
  },
  {
    prompt:
      "Riddle: I fall softly from the sky without making a sound, and no two of me are ever the same. What am I?",
    options: ["An Icicle", "A Snowflake", "A Raindrop", "A Pine Cone"],
    correctIndex: 1,
    explanation: "Every snowflake forms a unique crystal pattern as it falls.",
  },
];

export function ChristmasTriviaGame({ onWin }: ChristmasTriviaGameProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const question = QUESTIONS[currentIdx];
  const hasAnswered = selectedIdx !== null;
  const passed = score >= 4;

  const handleSelect = (idx: number) => {
    if (hasAnswered) return;
    setSelectedIdx(idx);
    if (idx === question.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < QUESTIONS.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedIdx(null);
    } else {
      setFinished(true);
      if (score >= 4) {
        onWin();
      }
    }
  };

  const handleLocalRetry = () => {
    setCurrentIdx(0);
    setSelectedIdx(null);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    return (
      <div className="rounded-2xl bg-[#f3eadb] border border-[#dfd2bc] p-6 text-center">
        <p
          className="text-3xl font-bold text-[#1a2e25]"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          {score} / {QUESTIONS.length}
        </p>
        <p className="mt-2 text-base font-semibold text-[#1a2e25]">
          {passed
            ? "Splendid! You solved the Christmas Riddle Challenge."
            : "Almost there! Score at least 4 out of 5 to earn the Bell Seal."}
        </p>
        {!passed && (
          <button
            type="button"
            onClick={handleLocalRetry}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#b8292f] hover:bg-[#9a1f24] text-[#fcf7ee] px-5 py-2.5 text-sm font-bold transition-colors cursor-pointer"
          >
            <RefreshIcon className="w-4 h-4" />
            Try Quiz Again
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Progress */}
      <div className="flex items-center justify-between text-xs font-semibold text-[#465c52] mb-3">
        <span>
          Question {currentIdx + 1} of {QUESTIONS.length}
        </span>
        <span style={{ fontFamily: "var(--font-mono)" }}>Score: {score}</span>
      </div>

      {/* Question Card */}
      <div className="rounded-2xl bg-[#f3eadb] border border-[#dfd2bc] p-4 sm:p-5">
        <p className="text-base sm:text-lg font-semibold text-[#1a2e25] leading-snug">
          {question.prompt}
        </p>

        <div className="mt-4 flex flex-col gap-2.5">
          {question.options.map((option, idx) => {
            const isCorrect = idx === question.correctIndex;
            const isSelected = idx === selectedIdx;

            let btnStyle =
              "bg-[#fcf7ee] hover:bg-white border-[#dfd2bc] text-[#1a2e25]";
            if (hasAnswered) {
              if (isCorrect) {
                btnStyle = "bg-[#1f5e43] border-[#1f5e43] text-[#fcf7ee]";
              } else if (isSelected) {
                btnStyle = "bg-[#b8292f] border-[#b8292f] text-[#fcf7ee]";
              } else {
                btnStyle = "bg-[#fcf7ee]/60 border-[#dfd2bc] text-[#465c52] opacity-75";
              }
            }

            return (
              <button
                key={option}
                type="button"
                disabled={hasAnswered}
                onClick={() => handleSelect(idx)}
                className={`w-full rounded-xl border px-4 py-3 text-left text-sm font-semibold flex items-center justify-between transition-colors ${
                  hasAnswered ? "cursor-default" : "cursor-pointer"
                } ${btnStyle}`}
              >
                <span>{option}</span>
                {hasAnswered && isCorrect && (
                  <CheckCircleIcon className="w-4 h-4 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {hasAnswered && (
          <div className="mt-4 pt-3 border-t border-[#dfd2bc] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-[#465c52] leading-relaxed">
              {question.explanation}
            </p>
            <button
              type="button"
              onClick={handleNext}
              className="shrink-0 rounded-xl bg-[#1f5e43] hover:bg-[#174833] text-[#fcf7ee] px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
            >
              {currentIdx + 1 < QUESTIONS.length ? "Next Question" : "Finish Quiz"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
