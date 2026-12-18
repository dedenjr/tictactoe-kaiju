"use client";

import { useGameStore } from "@/store/gameStore";

/**
 * Bottom-center angular retro arcade turn banner ("X GORAX'S TURN" / "O MEKATRON'S TURN").
 */
export function TurnIndicator() {
  const phase = useGameStore((s) => s.phase);
  const currentPlayer = useGameStore((s) => s.currentPlayer);
  const winner = useGameStore((s) => s.winner);

  const visiblePhases = [
    "INTRO",
    "PLAYER_TURN",
    "AI_THINKING",
    "ATTACK_ANIMATION",
    "DESTRUCTION",
    "REBUILDING",
    "VICTORY",
    "DRAW",
  ];

  if (!visiblePhases.includes(phase)) {
    return null;
  }

  let borderColor = currentPlayer === "X" ? "#FF1493" : "#00E5FF";
  let symbol: "X" | "O" | null = currentPlayer;
  let label =
    currentPlayer === "X" ? "GORAX'S TURN" : "MEKATRON'S TURN";

  if (phase === "AI_THINKING") {
    borderColor = "#00E5FF";
    symbol = "O";
    label = "MEKATRON TARGETING...";
  } else if (phase === "REBUILDING") {
    borderColor = "#FFD83D";
    symbol = null;
    label = "REBUILDING CITY...";
  } else if (phase === "INTRO") {
    borderColor = "#FFD83D";
    symbol = null;
    label = "ROUND START!";
  } else if (phase === "VICTORY" && winner) {
    borderColor = winner === "X" ? "#FF1493" : "#00E5FF";
    symbol = winner;
    label = winner === "X" ? "GORAX WINS!" : "MEKATRON WINS!";
  } else if (phase === "DRAW") {
    borderColor = "#FFD83D";
    symbol = null;
    label = "MUTUAL DESTRUCTION!";
  }

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-16 z-20 flex justify-center px-4 sm:bottom-4"
      aria-live="polite"
    >
      {/* Outer angular colored arcade border shell */}
      <div
        className="p-[3px] shadow-[0_5px_0_rgba(4,7,22,0.95)]"
        style={{
          backgroundColor: borderColor,
          clipPath:
            "polygon(16px 0, calc(100% - 16px) 0, 100% 50%, calc(100% - 16px) 100%, 16px 100%, 0 50%)",
        }}
      >
        <div
          className="flex items-center gap-3 bg-[#080D28] px-7 py-2 sm:gap-4 sm:px-9 sm:py-2.5"
          style={{
            clipPath:
              "polygon(14px 0, calc(100% - 14px) 0, 100% 50%, calc(100% - 14px) 100%, 14px 100%, 0 50%)",
          }}
        >
          {symbol === "X" && (
            <svg
              viewBox="0 0 20 20"
              className="h-5 w-5 shrink-0 sm:h-6 sm:w-6"
              aria-hidden="true"
            >
              <path
                d="M3 3L17 17M17 3L3 17"
                stroke="#FF2A86"
                strokeWidth="4.2"
                strokeLinecap="square"
              />
            </svg>
          )}
          {symbol === "O" && (
            <svg
              viewBox="0 0 20 20"
              className="h-5 w-5 shrink-0 sm:h-6 sm:w-6"
              aria-hidden="true"
            >
              <circle
                cx="10"
                cy="10"
                r="6.5"
                fill="none"
                stroke="#00E5FF"
                strokeWidth="3.8"
              />
            </svg>
          )}
          <span className="font-arcade whitespace-nowrap text-xs tracking-wider text-[#FFF4D6] sm:text-sm md:text-base">
            {label}
          </span>
        </div>
      </div>
    </div>
  );
}
