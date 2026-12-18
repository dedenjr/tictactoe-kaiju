"use client";

import { GameControls } from "@/components/hud/GameControls";
import { Scoreboard } from "@/components/hud/Scoreboard";
import { TurnIndicator } from "@/components/hud/TurnIndicator";
import { useGameStore } from "@/store/gameStore";

export function GameHUD() {
  const phase = useGameStore((s) => s.phase);
  const showScoreboard =
    phase !== "MENU" && phase !== "DIFFICULTY_SELECTION";

  return (
    <>
      {showScoreboard && <Scoreboard />}
      {showScoreboard && <TurnIndicator />}
      <GameControls />
    </>
  );
}
