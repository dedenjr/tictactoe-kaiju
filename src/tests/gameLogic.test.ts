import { describe, expect, it } from "vitest";
import {
  applyMove,
  checkDraw,
  checkWinner,
  createEmptyBoard,
  getAvailableMoves,
  getBoardOutcome,
  getNextPlayer,
  isValidMove,
} from "@/lib/gameLogic";
import { WINNING_COMBINATIONS } from "@/lib/constants";
import type { BoardState } from "@/types/game";

describe("gameLogic", () => {
  it("creates an empty 9-cell board", () => {
    const board = createEmptyBoard();
    expect(board).toHaveLength(9);
    expect(board.every((cell) => cell === null)).toBe(true);
  });

  it("detects all 8 winning combinations for both X and O", () => {
    for (const player of ["X", "O"] as const) {
      for (const combo of WINNING_COMBINATIONS) {
        const board = createEmptyBoard();
        for (const index of combo) {
          board[index] = player;
        }
        const result = checkWinner(board);
        expect(result).not.toBeNull();
        expect(result?.winner).toBe(player);
        expect(result?.line).toEqual(combo);
      }
    }
  });

  it("detects a draw when board is full with no winner", () => {
    const drawBoard: BoardState = [
      "X",
      "O",
      "X",
      "X",
      "O",
      "O",
      "O",
      "X",
      "X",
    ];
    expect(checkWinner(drawBoard)).toBeNull();
    expect(checkDraw(drawBoard)).toBe(true);
    expect(getBoardOutcome(drawBoard)).toEqual({ status: "draw" });
  });

  it("does not flag a draw when a full board has a winner", () => {
    const fullWinBoard: BoardState = [
      "X",
      "X",
      "X",
      "O",
      "O",
      "X",
      "O",
      "X",
      "O",
    ];
    expect(checkWinner(fullWinBoard)?.winner).toBe("X");
    expect(checkDraw(fullWinBoard)).toBe(false);
    expect(getBoardOutcome(fullWinBoard).status).toBe("victory");
  });

  it("validates legal and illegal moves", () => {
    const board = applyMove(createEmptyBoard(), 4, "X");
    expect(isValidMove(board, 4)).toBe(false);
    expect(isValidMove(board, 0)).toBe(true);
    expect(isValidMove(board, -1)).toBe(false);
    expect(isValidMove(board, 9)).toBe(false);
    expect(isValidMove(board, 2.5)).toBe(false);
    expect(() => applyMove(board, 4, "O")).toThrow();
  });

  it("lists remaining available moves accurately", () => {
    const board: BoardState = [
      "X",
      null,
      "O",
      null,
      "X",
      null,
      "O",
      null,
      null,
    ];
    expect(getAvailableMoves(board)).toEqual([1, 3, 5, 7, 8]);
  });

  it("switches player turns correctly", () => {
    expect(getNextPlayer("X")).toBe("O");
    expect(getNextPlayer("O")).toBe("X");
  });
});
