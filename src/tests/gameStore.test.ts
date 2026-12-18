import { beforeEach, describe, expect, it } from "vitest";
import { useGameStore } from "@/store/gameStore";

describe("gameStore FSM & invariants", () => {
  beforeEach(() => {
    useGameStore.getState().returnToMenu();
  });

  it("locks input during attack animation and prevents duplicate moves", () => {
    const store = useGameStore.getState();
    store.startGame("pvp");
    store.finishIntro(useGameStore.getState().matchId);

    expect(useGameStore.getState().phase).toBe("PLAYER_TURN");
    expect(useGameStore.getState().selectCell(4)).toBe(true);
    expect(useGameStore.getState().phase).toBe("ATTACK_ANIMATION");

    // Second click during attack must be rejected
    expect(useGameStore.getState().selectCell(0)).toBe(false);
  });

  it("awards victory score exactly once and preserves scores across rematch", () => {
    const store = useGameStore.getState();
    store.startGame("pvp");
    store.finishIntro(useGameStore.getState().matchId);

    const playMove = (cell: number) => {
      expect(useGameStore.getState().selectCell(cell)).toBe(true);
      const token = useGameStore.getState().activeAttack!.moveToken;
      useGameStore.getState().triggerAttackImpact(token);
      useGameStore.getState().completeAttack(token);
      // Calling completeAttack again with same token must be a no-op
      useGameStore.getState().completeAttack(token);
    };

    // X wins top row: 0, 1, 2
    playMove(0); // X
    playMove(3); // O
    playMove(1); // X
    playMove(4); // O
    playMove(2); // X wins!

    expect(useGameStore.getState().phase).toBe("VICTORY");
    expect(useGameStore.getState().winner).toBe("X");
    expect(useGameStore.getState().scores.X).toBe(1);
    expect(useGameStore.getState().scores.O).toBe(0);

    // Rematch clears board into REBUILDING while preserving score
    useGameStore.getState().rematch();
    expect(useGameStore.getState().phase).toBe("REBUILDING");
    expect(useGameStore.getState().scores.X).toBe(1);
    expect(useGameStore.getState().board.every((c) => c === null)).toBe(true);
  });

  it("pauses and resumes cleanly restoring previous phase", () => {
    useGameStore.getState().startGame("pvp");
    useGameStore.getState().finishIntro(useGameStore.getState().matchId);
    useGameStore.getState().selectCell(0);

    expect(useGameStore.getState().phase).toBe("ATTACK_ANIMATION");
    useGameStore.getState().pauseGame();
    expect(useGameStore.getState().phase).toBe("PAUSED");
    expect(useGameStore.getState().previousPhase).toBe("ATTACK_ANIMATION");

    useGameStore.getState().resumeGame();
    expect(useGameStore.getState().phase).toBe("ATTACK_ANIMATION");
    expect(useGameStore.getState().previousPhase).toBeNull();
  });

  it("loads the exact reference visual preview state", () => {
    useGameStore.getState().loadReferencePreview();
    const s = useGameStore.getState();
    expect(s.board).toEqual([
      "X",
      null,
      "O",
      null,
      "X",
      null,
      "O",
      null,
      null,
    ]);
    expect(s.currentPlayer).toBe("X");
    expect(s.scores).toEqual({ X: 1, O: 1, draws: 0 });
    expect(s.hoveredCell).toBe(8);
  });
});
