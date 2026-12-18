"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { GameHUD } from "@/components/hud/GameHUD";
import { DifficultyMenu } from "@/components/menus/DifficultyMenu";
import { MainMenu } from "@/components/menus/MainMenu";
import { PauseMenu } from "@/components/menus/PauseMenu";
import { VictoryMenu } from "@/components/menus/VictoryMenu";
import { audioManager } from "@/lib/audioManager";
import { TIMINGS } from "@/lib/constants";
import { getAIMove } from "@/lib/minimax";
import { useAudioStore } from "@/store/audioStore";
import { useGameStore } from "@/store/gameStore";

const GameCanvas = dynamic(
  () => import("@/components/game/GameCanvas").then((mod) => mod.GameCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#080D28] text-[#FFD83D]">
        <p className="animate-arcade-blink font-arcade text-sm tracking-[0.22em]">
          LOADING ARENA...
        </p>
      </div>
    ),
  },
);

export function Game() {
  const phase = useGameStore((s) => s.phase);
  const matchId = useGameStore((s) => s.matchId);
  const moveToken = useGameStore((s) => s.moveToken);
  const difficulty = useGameStore((s) => s.difficulty);
  const board = useGameStore((s) => s.board);

  const finishIntro = useGameStore((s) => s.finishIntro);
  const finishRebuild = useGameStore((s) => s.finishRebuild);
  const startAIMove = useGameStore((s) => s.startAIMove);
  const pauseGame = useGameStore((s) => s.pauseGame);
  const selectCell = useGameStore((s) => s.selectCell);
  const loadReferencePreview = useGameStore((s) => s.loadReferencePreview);

  const lastPlayedOutcomeMatchRef = useRef<number>(-1);

  // Hydrate audio preferences & check development-only visual preview parameter
  useEffect(() => {
    useAudioStore.getState().hydrate();
    audioManager.syncMute(useAudioStore.getState().isMuted);

    if (
      process.env.NODE_ENV !== "production" &&
      typeof window !== "undefined"
    ) {
      const params = new URLSearchParams(window.location.search);
      if (params.get("preview") === "reference") {
        loadReferencePreview();
      }
    }

    return () => {
      audioManager.stopBGM();
    };
  }, [loadReferencePreview]);

  // INTRO transition timer
  useEffect(() => {
    if (phase !== "INTRO") return;
    const capturedMatch = matchId;
    const timer = window.setTimeout(() => {
      finishIntro(capturedMatch);
    }, TIMINGS.introMs);
    return () => window.clearTimeout(timer);
  }, [phase, matchId, finishIntro]);

  // REBUILDING city reconstruction timer
  useEffect(() => {
    if (phase !== "REBUILDING") return;
    const capturedMatch = matchId;
    const timer = window.setTimeout(() => {
      finishRebuild(capturedMatch);
    }, TIMINGS.rebuildMs);
    return () => window.clearTimeout(timer);
  }, [phase, matchId, finishRebuild]);

  // AI Thinking turn controller (auto-cancels on pause/restart/menu)
  useEffect(() => {
    if (phase !== "AI_THINKING") return;
    const capturedToken = moveToken;
    const delay =
      TIMINGS.aiThinkMinMs +
      Math.floor(Math.random() * (TIMINGS.aiThinkMaxMs - TIMINGS.aiThinkMinMs));

    const timer = window.setTimeout(() => {
      const move = getAIMove(board, difficulty, "O");
      if (move >= 0) {
        startAIMove(move, capturedToken);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [phase, moveToken, board, difficulty, startAIMove]);

  // Victory / Draw arcade audio fanfare (fires once per finished match)
  useEffect(() => {
    if (phase !== "VICTORY" && phase !== "DRAW") return;
    if (lastPlayedOutcomeMatchRef.current === matchId) return;
    lastPlayedOutcomeMatchRef.current = matchId;

    if (phase === "VICTORY") {
      audioManager.playVictory();
    } else {
      audioManager.playDraw();
    }
  }, [phase, matchId]);

  // Keyboard accessibility during active gameplay (1-9 selects cells, Esc pauses)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const current = useGameStore.getState();

      if (e.key === "Escape") {
        if (
          current.phase === "PLAYER_TURN" ||
          current.phase === "AI_THINKING" ||
          current.phase === "ATTACK_ANIMATION" ||
          current.phase === "DESTRUCTION"
        ) {
          e.preventDefault();
          audioManager.playMenuConfirm();
          pauseGame();
        }
        return;
      }

      if (current.phase === "PLAYER_TURN" && /^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        audioManager.unlock();
        if (selectCell(idx)) {
          audioManager.playCellSelect();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pauseGame, selectCell]);

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#080D28] select-none">
      {/* Real-time 3D WebGL Coastal Kaiju Arena */}
      <GameCanvas />

      {/* Retro Arcade HUD */}
      <GameHUD />

      {/* Arcade Overlays & Menus */}
      <MainMenu />
      <DifficultyMenu />
      <PauseMenu />
      <VictoryMenu />
    </main>
  );
}
