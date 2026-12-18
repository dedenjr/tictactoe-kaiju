"use client";

import { useEffect } from "react";
import { audioManager } from "@/lib/audioManager";
import { useGameStore } from "@/store/gameStore";

export function PauseMenu() {
  const phase = useGameStore((s) => s.phase);
  const resumeGame = useGameStore((s) => s.resumeGame);
  const restartMatch = useGameStore((s) => s.restartMatch);
  const returnToMenu = useGameStore((s) => s.returnToMenu);

  useEffect(() => {
    if (phase !== "PAUSED") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        audioManager.playMenuConfirm();
        resumeGame();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, resumeGame]);

  if (phase !== "PAUSED") return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#080D28]/70 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pause Menu"
    >
      <div className="w-full max-w-sm border-4 border-[#FFD83D] bg-[#080D28] p-6 text-center shadow-[0_8px_0_#040614]">
        <h2 className="mb-6 font-arcade text-lg tracking-[0.2em] text-[#FFD83D]">
          PAUSED
        </h2>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => {
              audioManager.playMenuConfirm();
              resumeGame();
            }}
            className="w-full cursor-pointer border-2 border-[#FFF4D6] bg-[#17225A] py-3 font-arcade text-xs tracking-wider text-[#FFF4D6] hover:border-[#FFD83D] hover:bg-[#233380] hover:text-[#FFD83D] sm:text-sm"
          >
            RESUME
          </button>

          <button
            type="button"
            onClick={() => {
              audioManager.playMenuConfirm();
              audioManager.playRebuild();
              restartMatch();
            }}
            className="w-full cursor-pointer border-2 border-[#FF2A86] bg-[#290F33] py-3 font-arcade text-xs tracking-wider text-[#FFF4D6] hover:border-[#FFD83D] hover:text-[#FFD83D] sm:text-sm"
          >
            RESTART / NEW GAME
          </button>

          <button
            type="button"
            onClick={() => {
              audioManager.playMenuConfirm();
              returnToMenu();
            }}
            className="w-full cursor-pointer border-2 border-[#556099] bg-[#0D143B] py-3 font-arcade text-xs tracking-wider text-[#FFF4D6]/90 hover:border-[#FFD83D] hover:text-[#FFD83D] sm:text-sm"
          >
            MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
}
