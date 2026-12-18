"use client";

import { useEffect, useState } from "react";
import { GameLogo } from "@/components/hud/GameLogo";
import { audioManager } from "@/lib/audioManager";
import { useAudioStore } from "@/store/audioStore";
import { useGameStore } from "@/store/gameStore";

export function MainMenu() {
  const phase = useGameStore((s) => s.phase);
  const openDifficultySelection = useGameStore(
    (s) => s.openDifficultySelection,
  );
  const startGame = useGameStore((s) => s.startGame);
  const isMuted = useAudioStore((s) => s.isMuted);
  const toggleMute = useAudioStore((s) => s.toggleMute);

  const [selectedIndex, setSelectedIndex] = useState(0);

  const handleSelectOption = (idx: number) => {
    audioManager.unlock();
    if (idx === 0) {
      audioManager.playMenuConfirm();
      openDifficultySelection();
    } else if (idx === 1) {
      audioManager.playMenuConfirm();
      startGame("pvp");
    } else {
      toggleMute();
      const nextMuted = useAudioStore.getState().isMuted;
      audioManager.syncMute(nextMuted);
      if (!nextMuted) audioManager.playMenuConfirm();
    }
  };

  useEffect(() => {
    if (phase !== "MENU") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 2) % 3);
        audioManager.playMenuMove();
      } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % 3);
        audioManager.playMenuMove();
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleSelectOption(selectedIndex);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (phase !== "MENU") return null;

  const items = [
    { label: "1 PLAYER", sub: "VS CPU MEKATRON" },
    { label: "2 PLAYERS", sub: "LOCAL ARCADE VERSUS" },
    { label: `AUDIO : ${isMuted ? "OFF" : "ON"}`, sub: "SFX & RETRO SYNTH" },
  ];

  return (
    <div className="fixed inset-0 z-30 flex flex-col items-center justify-between bg-[#080D28]/45 px-4 py-8 sm:py-12">
      {/* Arcade Logo Header */}
      <div className="flex flex-col items-center gap-2 pt-2 text-center">
        <span className="font-arcade text-[10px] tracking-[0.28em] text-[#FFD83D] drop-shadow-[2px_2px_0_#080D28] sm:text-xs">
          1998 COASTAL SHOWDOWN EDITION
        </span>
        <GameLogo size="menu" />
      </div>

      {/* Classic Angular Arcade Menu Box */}
      <div className="w-full max-w-md border-4 border-[#FFF4D6] bg-[#080D28]/95 p-5 shadow-[0_8px_0_#040614] sm:p-7">
        <div className="flex flex-col gap-3">
          {items.map((item, idx) => {
            const active = selectedIndex === idx;
            return (
              <button
                key={item.label}
                type="button"
                onMouseEnter={() => {
                  if (selectedIndex !== idx) {
                    setSelectedIndex(idx);
                    audioManager.playMenuMove();
                  }
                }}
                onClick={() => handleSelectOption(idx)}
                className={`group flex w-full cursor-pointer items-center justify-between border-2 px-4 py-3 text-left transition-colors ${
                  active
                    ? "border-[#FFD83D] bg-[#161F52] text-[#FFD83D]"
                    : "border-[#343C6E] bg-[#0C1338] text-[#FFF4D6] hover:border-[#FFD83D]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`font-arcade text-sm ${
                      active ? "animate-arcade-blink text-[#FFD83D]" : "opacity-0"
                    }`}
                    aria-hidden="true"
                  >
                    ▶
                  </span>
                  <span className="font-arcade text-sm tracking-wider sm:text-base">
                    {item.label}
                  </span>
                </div>
                <span className="hidden font-pixel text-[11px] text-[#FFF4D6]/65 sm:inline">
                  {item.sub}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Blinking Arcade Insert-Coin Prompt */}
      <div className="pb-2 text-center">
        <p className="animate-arcade-blink font-arcade text-[10px] tracking-[0.2em] text-[#FFF4D6] drop-shadow-[2px_2px_0_#080D28] sm:text-xs">
          SELECT MODE TO DESTROY THE CITY
        </p>
      </div>
    </div>
  );
}
