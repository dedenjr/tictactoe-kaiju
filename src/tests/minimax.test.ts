import { describe, expect, it } from "vitest";
import { applyMove, createEmptyBoard, getBoardOutcome } from "@/lib/gameLogic";
import { getAIMove, getBestMove } from "@/lib/minimax";
import type { BoardState } from "@/types/game";

describe("minimax AI", () => {
  it("takes an immediate winning move", () => {
    const board: BoardState = [
      "O",
      "O",
      null,
      "X",
      "X",
      null,
      null,
      null,
      null,
    ];
    expect(getBestMove(board, "O")).toBe(2);
  });

  it("blocks an immediate opponent winning move", () => {
    const board: BoardState = [
      "X",
      "X",
      null,
      null,
      "O",
      null,
      null,
      null,
      null,
    ];
    expect(getBestMove(board, "O")).toBe(2);
  });

  it("is unbeatable as O against every possible X opening and play line", () => {
    // Exhaustively test every possible game where X plays any legal move and O plays getBestMove
    function verifyNoLossForO(board: BoardState, isXTurn: boolean): void {
      const outcome = getBoardOutcome(board);
      if (outcome.status === "victory") {
        expect(outcome.winner).toBe("O");
        return;
      }
      if (outcome.status === "draw") {
        return;
      }

      if (isXTurn) {
        for (let i = 0; i < 9; i++) {
          if (board[i] === null) {
            verifyNoLossForO(applyMove(board, i, "X"), false);
          }
        }
      } else {
        const aiMove = getBestMove(board, "O");
        expect(aiMove).toBeGreaterThanOrEqual(0);
        verifyNoLossForO(applyMove(board, aiMove, "O"), true);
      }
    }

    verifyNoLossForO(createEmptyBoard(), true);
  });

  it("returns valid moves across easy, normal, and hard difficulties", () => {
    const board: BoardState = [
      "X",
      null,
      "O",
      null,
      "X",
      null,
      null,
      null,
      null,
    ];
    for (const difficulty of ["easy", "normal", "hard"] as const) {
      const move = getAIMove(board, difficulty, "O", () => 0.42);
      expect(move).toBeGreaterThanOrEqual(0);
      expect(move).toBeLessThanOrEqual(8);
      expect(board[move]).toBeNull();
    }
  });
});
