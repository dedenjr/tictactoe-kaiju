"use client";

import { useEffect, useState } from "react";
import { GameLogo } from "@/components/hud/GameLogo";
import { audioManager } from "@/lib/audioManager";
import { useGameStore } from "@/store/gameStore";
import type { Difficulty } from "@/types/game";

const OPTIONS: Array<{
  key: Difficulty | "back";
  label: string;
  desc: string;
  accent: string;
}> = [
  {
    key: "easy",
    label: "EASY",
    desc: "CADET AI — RANDOM STRIKES",
    accent: "#53BFEF",
  },
  {
    key: "normal",
    label: "NORMAL",
    desc: "TACTICAL MEKATRON AI",
    accent: "#FFD83D",
  },
  {
    key: "hard",
    label: "HARD",
    desc: "UNBEATABLE MINIMAX CORE",
    accent: "#FF2A86",
  },
  {
    key: "back",
    label: "BACK",
    desc: "RETURN TO TITLE",
    accent: "#FFF4D6",
  },
];

export function DifficultyMenu() {
  const phase = useGameStore((s) => s.phase);
  const startGame = useGameStore((s) => s.startGame);
  const backToMainMenu = useGameStore((s) => s.backToMainMenu);
  const [selectedIndex, setSelectedIndex] = useState(1);

  const confirm = (idx: number) => {
    audioManager.unlock();
    audioManager.playMenuConfirm();
    const opt = OPTIONS[idx];
    if (!opt) return;
    if (opt.key === "back") {
      backToMainMenu();
    } else {
      startGame("pvc", opt.key);
    }
  };

  useEffect(() => {
    if (phase !== "DIFFICULTY_SELECTION") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        setSelectedIndex((p) => (p + OPTIONS.length - 1) % OPTIONS.length);
        audioManager.playMenuMove();
      } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        e.preventDefault();
        setSelectedIndex((p) => (p + 1) % OPTIONS.length);
        audioManager.playMenuMove();
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        confirm(selectedIndex);
      } else if (e.key === "Escape") {
        e.preventDefault();
        backToMainMenu();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (phase !== "DIFFICULTY_SELECTION") return null;

  return (
    <div className="fixed inset-0 z-30 flex flex-col items-center justify-center gap-6 bg-[#080D28]/55 px-4">
      <GameLogo size="hud" />

      <div className="w-full max-w-md border-4 border-[#00E5FF] bg-[#080D28]/95 p-5 shadow-[0_8px_0_#040614] sm:p-7">
        <h2 className="mb-4 text-center font-arcade text-sm tracking-widest text-[#00E5FF] sm:text-base">
          SELECT CPU DIFFICULTY
        </h2>

        <div className="flex flex-col gap-2.5">
          {OPTIONS.map((opt, idx) => {
            const active = selectedIndex === idx;
            return (
              <button
                key={opt.key}
                type="button"
                onMouseEnter={() => {
                  if (selectedIndex !== idx) {
                    setSelectedIndex(idx);
                    audioManager.playMenuMove();
                  }
                }}
                onClick={() => confirm(idx)}
                className={`flex w-full cursor-pointer items-center justify-between border-2 px-4 py-3 text-left transition-colors ${
                  active
                    ? "border-[#FFD83D] bg-[#161F52] text-[#FFD83D]"
                    : "border-[#343C6E] bg-[#0C1338] text-[#FFF4D6] hover:border-[#FFD83D]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`font-arcade text-xs ${
                      active ? "animate-arcade-blink text-[#FFD83D]" : "opacity-0"
                    }`}
                    aria-hidden="true"
                  >
                    ▶
                  </span>
                  <span
                    className="font-arcade text-xs sm:text-sm"
                    style={{ color: active ? "#FFD83D" : opt.accent }}
                  >
                    {opt.label}
                  </span>
                </div>
                <span className="hidden font-pixel text-[11px] text-[#FFF4D6]/70 sm:inline">
                  {opt.desc}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
