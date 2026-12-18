"use client";

import { audioManager } from "@/lib/audioManager";
import { useAudioStore } from "@/store/audioStore";
import { useGameStore } from "@/store/gameStore";

/**
 * Bottom-right retro pixel-bordered arcade controls: Audio Toggle & Pause Button.
 */
export function GameControls() {
  const isMuted = useAudioStore((s) => s.isMuted);
  const toggleMute = useAudioStore((s) => s.toggleMute);
  const phase = useGameStore((s) => s.phase);
  const pauseGame = useGameStore((s) => s.pauseGame);
  const resumeGame = useGameStore((s) => s.resumeGame);

  const showPause =
    phase !== "MENU" &&
    phase !== "DIFFICULTY_SELECTION" &&
    phase !== "VICTORY" &&
    phase !== "DRAW";

  const handleToggleAudio = () => {
    toggleMute();
    const nextMuted = useAudioStore.getState().isMuted;
    audioManager.syncMute(nextMuted);
    if (!nextMuted) {
      audioManager.unlock();
      audioManager.playMenuConfirm();
    }
  };

  const handleTogglePause = () => {
    audioManager.unlock();
    audioManager.playMenuConfirm();
    if (phase === "PAUSED") {
      resumeGame();
    } else {
      pauseGame();
    }
  };

  return (
    <div className="fixed bottom-3 right-3 z-30 flex items-center gap-2 sm:bottom-4 sm:right-4 sm:gap-2.5">
      {/* Audio Toggle Button */}
      <button
        type="button"
        onClick={handleToggleAudio}
        aria-label={isMuted ? "Unmute arcade audio" : "Mute arcade audio"}
        aria-pressed={isMuted}
        className="flex h-11 w-11 cursor-pointer items-center justify-center border-2 border-[#FFF4D6] bg-[#080D28] text-[#FFF4D6] shadow-[0_3px_0_#040614] transition-transform hover:border-[#FFD83D] hover:text-[#FFD83D] active:translate-y-[2px]"
      >
        {isMuted ? (
          <svg
            viewBox="0 0 16 16"
            className="h-6 w-6"
            shapeRendering="crispEdges"
            fill="currentColor"
            aria-hidden="true"
          >
            <rect x="2" y="6" width="3" height="4" />
            <rect x="5" y="4" width="2" height="8" />
            <rect x="7" y="2" width="2" height="12" />
            <rect x="11" y="5" width="2" height="2" fill="#FF2A86" />
            <rect x="13" y="7" width="2" height="2" fill="#FF2A86" />
            <rect x="11" y="9" width="2" height="2" fill="#FF2A86" />
            <rect x="13" y="5" width="2" height="2" fill="#FF2A86" />
            <rect x="11" y="7" width="2" height="2" fill="#FF2A86" />
            <rect x="13" y="9" width="2" height="2" fill="#FF2A86" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 16 16"
            className="h-6 w-6"
            shapeRendering="crispEdges"
            fill="currentColor"
            aria-hidden="true"
          >
            <rect x="2" y="6" width="3" height="4" />
            <rect x="5" y="4" width="2" height="8" />
            <rect x="7" y="2" width="2" height="12" />
            <rect x="11" y="5" width="1" height="6" />
            <rect x="13" y="3" width="1" height="10" />
          </svg>
        )}
      </button>

      {/* Pause Button */}
      {showPause && (
        <button
          type="button"
          onClick={handleTogglePause}
          aria-label={phase === "PAUSED" ? "Resume game" : "Pause game"}
          aria-pressed={phase === "PAUSED"}
          className="flex h-11 w-11 cursor-pointer items-center justify-center border-2 border-[#FFF4D6] bg-[#080D28] text-[#FFF4D6] shadow-[0_3px_0_#040614] transition-transform hover:border-[#FFD83D] hover:text-[#FFD83D] active:translate-y-[2px]"
        >
          <svg
            viewBox="0 0 16 16"
            className="h-6 w-6"
            shapeRendering="crispEdges"
            fill="currentColor"
            aria-hidden="true"
          >
            <rect x="4" y="3" width="3" height="10" />
            <rect x="9" y="3" width="3" height="10" />
          </svg>
        </button>
      )}
    </div>
  );
}
