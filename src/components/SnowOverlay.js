// src/components/SnowOverlay.jsx
"use client";

import { useMemo } from "react";

const FLAKE_COUNT = 45; 

function seededRandom(seed) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function isSnowSeason() {
  const now = new Date();
  const month = now.getMonth(); // 0-11
  const day = now.getDate();
  return (month === 11 && day >= 25) || (month === 0 && day <= 15);
}

export default function SnowOverlay() {
  const snow = isSnowSeason();

  const flakes = useMemo(
    () =>
      Array.from({ length: FLAKE_COUNT }, (_, i) => {
        const r1 = seededRandom(i + 1);
        const r2 = seededRandom(i + 101);
        const r3 = seededRandom(i + 201);
        const r4 = seededRandom(i + 301);
        const r5 = seededRandom(i + 401);
        const r6 = seededRandom(i + 501);
        const size = 6 + r1 * 18;
        return {
          id: i,
          left: r2 * 100,
          delay: r3 * 10,
          duration: 12 + r4 * 12,
          size,
          opacity: 0.35 + r5 * 0.5,
          drift: -20 + r6 * 40,
        };
      }),
    []
  );

  if (!snow) return null;

  return (
    <div
      className="
        pointer-events-none
        fixed inset-0
        z-20            
        overflow-hidden
      "
    >
      {flakes.map((flake) => (
        <div
          key={flake.id}
          className="snowflake"
          style={{
            left: `${flake.left}%`,
            animationDelay: `${flake.delay}s`,
            animationDuration: `${flake.duration}s`,
            fontSize: `${flake.size}px`,
            opacity: flake.opacity,
            // prosleđujemo horizontalni pomeraj kao CSS varijablu
            "--drift": `${flake.drift}px`,
          }}
        >
          ❄
        </div>
      ))}
    </div>
  );
}
