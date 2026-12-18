"use client";

import { audioManager } from "@/lib/audioManager";
import { useGameStore } from "@/store/gameStore";

/**
 * Victory & Draw ("MUTUAL DESTRUCTION!") arcade overlay positioned cleanly
 * so the 3D victory beam and monster animations remain visible behind it.
 */
export function VictoryMenu() {
  const phase = useGameStore((s) => s.phase);
  const winner = useGameStore((s) => s.winner);
  const rematch = useGameStore((s) => s.rematch);
  const returnToMenu = useGameStore((s) => s.returnToMenu);

  if (phase !== "VICTORY" && phase !== "DRAW") return null;

  const isDraw = phase === "DRAW";
  const accentColor = isDraw
    ? "#FFD83D"
    : winner === "X"
      ? "#FF1493"
      : "#00E5FF";

  const title = isDraw
    ? "MUTUAL DESTRUCTION!"
    : winner === "X"
      ? "GORAX WINS!"
      : "MEKATRON WINS!";

  const subtitle = isDraw
    ? "THE CITY FALLS IN A STALEMATE"
    : winner === "X"
      ? "THE KAIJU CONQUERS THE COAST!"
      : "MEKATRON SECURES THE SECTOR!";

  return (
    <div
      className="pointer-events-none fixed inset-0 z-30 flex flex-col items-center justify-center px-4"
      role="dialog"
      aria-label={title}
    >
      <div
        className="pointer-events-auto w-full max-w-md border-4 bg-[#080D28]/92 px-6 py-6 text-center shadow-[0_10px_0_rgba(4,6,20,0.95)]"
        style={{ borderColor: accentColor }}
      >
        <p className="mb-2 font-arcade text-[10px] tracking-[0.25em] text-[#FFD83D]">
          {isDraw ? "DRAW GAME" : "KNOCKOUT VICTORY"}
        </p>

        <h2
          className="font-arcade text-xl tracking-wider drop-shadow-[0_3px_0_#040614] sm:text-2xl"
          style={{ color: accentColor }}
        >
          {title}
        </h2>

        <p className="mt-2 font-pixel text-xs tracking-wider text-[#FFF4D6]/85">
          {subtitle}
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => {
              audioManager.unlock();
              audioManager.playMenuConfirm();
              audioManager.playRebuild();
              rematch();
            }}
            className="flex-1 cursor-pointer border-2 border-[#FFD83D] bg-[#1B2A6B] px-4 py-3 font-arcade text-xs tracking-wider text-[#FFD83D] shadow-[0_3px_0_#040614] transition-transform hover:bg-[#263C96] active:translate-y-[2px]"
          >
            NEW GAME / REMATCH
          </button>

          <button
            type="button"
            onClick={() => {
              audioManager.unlock();
              audioManager.playMenuConfirm();
              returnToMenu();
            }}
            className="flex-1 cursor-pointer border-2 border-[#FFF4D6]/80 bg-[#0E1640] px-4 py-3 font-arcade text-xs tracking-wider text-[#FFF4D6] shadow-[0_3px_0_#040614] transition-transform hover:border-[#FFD83D] hover:text-[#FFD83D] active:translate-y-[2px]"
          >
            MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
}
