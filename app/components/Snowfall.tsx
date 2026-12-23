import React from "react";

const FLAKES = [
  { left: "6%", size: 4, duration: "13s", delay: "0s" },
  { left: "14%", size: 6, duration: "17s", delay: "-4s" },
  { left: "23%", size: 3, duration: "12s", delay: "-2s" },
  { left: "34%", size: 5, duration: "16s", delay: "-8s" },
  { left: "45%", size: 4, duration: "14s", delay: "-5s" },
  { left: "56%", size: 6, duration: "18s", delay: "-9s" },
  { left: "67%", size: 3, duration: "11s", delay: "-3s" },
  { left: "78%", size: 5, duration: "15s", delay: "-7s" },
  { left: "88%", size: 4, duration: "13s", delay: "-1s" },
  { left: "94%", size: 5, duration: "16s", delay: "-6s" },
];

export function Snowfall() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {FLAKES.map((flake, idx) => (
        <span
          key={idx}
          className="snowflake"
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
          }}
        />
      ))}
    </div>
  );
}
