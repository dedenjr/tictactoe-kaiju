"use client";

import { GameLogo } from "@/components/hud/GameLogo";
import {
  GoraxPortrait,
  MekatronPortrait,
} from "@/components/hud/PixelPortraits";
import { formatScore } from "@/lib/constants";
import { useGameStore } from "@/store/gameStore";

/**
 * Top retro fighting-game arcade HUD bar:
 * - Desktop / Tablet (>= 640px): Classic single-row mirrored scoreboard flanking KAIJU CRISIS
 * - Mobile Portrait (< 640px): Compact 2-row arcade layout (Logo top, P1 vs P2 plates below)
 */
export function Scoreboard() {
  const scores = useGameStore((s) => s.scores);
  const currentPlayer = useGameStore((s) => s.currentPlayer);
  const mode = useGameStore((s) => s.mode);
  const phase = useGameStore((s) => s.phase);

  const isPlaying =
    phase === "PLAYER_TURN" ||
    phase === "AI_THINKING" ||
    phase === "ATTACK_ANIMATION" ||
    phase === "DESTRUCTION";

  const goraxActive = isPlaying && currentPlayer === "X";
  const mekatronActive = isPlaying && currentPlayer === "O";
  const p2Label = mode === "pvc" ? "CPU" : "P2";

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 w-full px-2 pt-2 sm:px-3 sm:pt-2.5">
      {/* Top dark backing strip echoing the arcade cabinet bezel */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[86px] bg-gradient-to-b from-[#080D28] via-[#080D28]/92 to-transparent sm:h-[68px]" />

      {/* MOBILE COMPACT 2-ROW HUD (< 640px) */}
      <div className="flex flex-col gap-1.5 sm:hidden">
        <div className="flex justify-center">
          <GameLogo size="hud" />
        </div>
        <div className="flex items-stretch justify-between gap-2">
          {/* Mobile Left: Gorax */}
          <div
            className={`flex min-w-0 flex-1 items-stretch border-2 bg-[#080D28] ${
              goraxActive
                ? "border-[#FFF4D6] shadow-[0_0_12px_rgba(255,20,147,0.65)]"
                : "border-[#FFF4D6]/85"
            }`}
          >
            <div className="flex shrink-0 items-center border-r-2 border-[#FFF4D6] bg-[#130D2E] p-0.5">
              <GoraxPortrait className="h-7 w-7" />
            </div>
            <div className="flex min-w-0 flex-1 items-center gap-1 bg-gradient-to-r from-[#C80F72] to-[#FF2A86] px-1.5">
              <span className="font-arcade text-[8px] text-[#FFD83D]">P1</span>
              <span className="truncate font-arcade text-[9px] text-[#FFF4D6]">
                GORAX
              </span>
            </div>
            <div className="flex shrink-0 items-center justify-center bg-[#080D28] px-2">
              <span className="font-arcade text-xs text-[#FFF4D6]">
                {formatScore(scores.X)}
              </span>
            </div>
          </div>

          {/* Mobile Right: Mekatron */}
          <div
            className={`flex min-w-0 flex-1 items-stretch border-2 bg-[#080D28] ${
              mekatronActive
                ? "border-[#FFF4D6] shadow-[0_0_12px_rgba(0,229,255,0.65)]"
                : "border-[#FFF4D6]/85"
            }`}
          >
            <div className="flex shrink-0 items-center justify-center bg-[#080D28] px-2">
              <span className="font-arcade text-xs text-[#FFF4D6]">
                {formatScore(scores.O)}
              </span>
            </div>
            <div className="flex min-w-0 flex-1 items-center justify-end gap-1 bg-gradient-to-l from-[#00A8E8] to-[#2BEBFF] px-1.5">
              <span className="font-arcade text-[8px] text-[#080D28]">
                {p2Label}
              </span>
              <span className="truncate font-arcade text-[9px] text-[#FFF4D6] drop-shadow-[1px_1px_0_#080D28]">
                MEKA
              </span>
            </div>
            <div className="flex shrink-0 items-center border-l-2 border-[#FFF4D6] bg-[#0D1938] p-0.5">
              <MekatronPortrait className="h-7 w-7" />
            </div>
          </div>
        </div>
      </div>

      {/* DESKTOP / TABLET SINGLE-ROW FIGHTING-GAME HUD (>= 640px) */}
      <div className="hidden w-full items-start justify-between gap-1 sm:flex">
        {/* LEFT: P1 GORAX */}
        <div className="flex min-w-0 flex-1 items-center justify-start">
          <div
            className={`flex items-stretch border-2 bg-[#080D28] transition-shadow ${
              goraxActive
                ? "border-[#FFF4D6] shadow-[0_0_16px_rgba(255,20,147,0.65)]"
                : "border-[#FFF4D6]/85 shadow-[0_3px_0_#040614]"
            }`}
            style={{
              clipPath:
                "polygon(0 0, 100% 0, calc(100% - 14px) 100%, 0 100%)",
            }}
          >
            <div className="flex shrink-0 items-center justify-center border-r-2 border-[#FFF4D6] bg-[#130D2E] p-1">
              <GoraxPortrait className="h-10 w-10 md:h-12 md:w-12 lg:h-14 lg:w-14" />
            </div>

            <div
              className="flex items-center gap-1.5 bg-gradient-to-r from-[#C80F72] via-[#E81886] to-[#FF2A86] px-2.5 py-1 md:gap-2 md:px-3.5 lg:min-w-[205px] lg:px-4"
              style={{
                clipPath:
                  "polygon(0 0, 100% 0, calc(100% - 12px) 100%, 0 100%)",
              }}
            >
              <span className="font-arcade text-[10px] text-[#FFD83D] drop-shadow-[1px_2px_0_#080D28] md:text-xs lg:text-sm">
                P1
              </span>
              <span className="font-arcade text-[10px] tracking-wider text-[#FFF4D6] drop-shadow-[2px_2px_0_#080D28] md:text-xs lg:text-base">
                GORAX
              </span>
            </div>

            <div className="flex items-center justify-center bg-[#080D28] pl-2 pr-5 md:pl-2.5 md:pr-6 lg:min-w-[78px] lg:pr-7">
              <span
                className="font-arcade text-base tracking-widest text-[#FFF4D6] drop-shadow-[0_2px_0_#FF1493] md:text-lg lg:text-2xl"
                aria-label={`Gorax score ${scores.X}`}
              >
                {formatScore(scores.X)}
              </span>
            </div>
          </div>

          <div
            className="ml-1 hidden items-center gap-1 lg:flex"
            aria-hidden="true"
          >
            <span className="block h-9 w-1.5 -skew-x-[22deg] bg-[#FFF4D6]/85" />
            <span className="block h-7 w-1 -skew-x-[22deg] bg-[#FF1493]" />
          </div>
        </div>

        {/* CENTER: KAIJU CRISIS WORDMARK */}
        <div className="z-10 -mt-1 flex shrink-0 flex-col items-center px-1">
          <GameLogo size="hud" />
        </div>

        {/* RIGHT: P2 / CPU MEKATRON */}
        <div className="flex min-w-0 flex-1 items-center justify-end">
          <div
            className="mr-1 hidden items-center gap-1 lg:flex"
            aria-hidden="true"
          >
            <span className="block h-7 w-1 skew-x-[22deg] bg-[#00E5FF]" />
            <span className="block h-9 w-1.5 skew-x-[22deg] bg-[#FFF4D6]/85" />
          </div>

          <div
            className={`flex items-stretch border-2 bg-[#080D28] transition-shadow ${
              mekatronActive
                ? "border-[#FFF4D6] shadow-[0_0_16px_rgba(0,229,255,0.65)]"
                : "border-[#FFF4D6]/85 shadow-[0_3px_0_#040614]"
            }`}
            style={{
              clipPath:
                "polygon(0 0, 100% 0, 100% 100%, 14px 100%)",
            }}
          >
            <div className="flex items-center justify-center bg-[#080D28] pl-5 pr-2 md:pl-6 md:pr-2.5 lg:min-w-[78px] lg:pl-7">
              <span
                className="font-arcade text-base tracking-widest text-[#FFF4D6] drop-shadow-[0_2px_0_#00A8CC] md:text-lg lg:text-2xl"
                aria-label={`Mekatron score ${scores.O}`}
              >
                {formatScore(scores.O)}
              </span>
            </div>

            <div
              className="flex items-center justify-end gap-1.5 bg-gradient-to-l from-[#00A8E8] via-[#00CCF5] to-[#2BEBFF] px-2.5 py-1 md:gap-2 md:px-3.5 lg:min-w-[205px] lg:px-4"
              style={{
                clipPath:
                  "polygon(0 0, 100% 0, 100% 100%, 12px 100%)",
              }}
            >
              <span className="font-arcade text-[10px] text-[#080D28] drop-shadow-[1px_1px_0_#E6FFFF] md:text-xs lg:text-sm">
                {p2Label}
              </span>
              <span className="font-arcade text-[10px] tracking-wider text-[#FFF4D6] drop-shadow-[2px_2px_0_#080D28] md:text-xs lg:text-base">
                MEKATRON
              </span>
            </div>

            <div className="flex shrink-0 items-center justify-center border-l-2 border-[#FFF4D6] bg-[#0D1938] p-1">
              <MekatronPortrait className="h-10 w-10 md:h-12 md:w-12 lg:h-14 lg:w-14" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
