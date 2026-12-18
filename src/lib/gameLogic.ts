import { WINNING_COMBINATIONS } from "@/lib/constants";
import type {
  BoardOutcome,
  BoardState,
  Player,
  WinningLine,
} from "@/types/game";

export function createEmptyBoard(): BoardState {
  return [null, null, null, null, null, null, null, null, null];
}

export function isValidMove(board: BoardState, cellIndex: number): boolean {
  if (!Number.isInteger(cellIndex) || cellIndex < 0 || cellIndex > 8) {
    return false;
  }
  return board[cellIndex] === null;
}

export function getAvailableMoves(board: BoardState): number[] {
  const moves: number[] = [];
  for (let i = 0; i < 9; i++) {
    if (board[i] === null) {
      moves.push(i);
    }
  }
  return moves;
}

export function checkWinner(
  board: BoardState,
): { winner: Player; line: WinningLine } | null {
  for (const line of WINNING_COMBINATIONS) {
    const [a, b, c] = line;
    const cellA = board[a];
    if (cellA && cellA === board[b] && cellA === board[c]) {
      return { winner: cellA, line };
    }
  }
  return null;
}

export function checkDraw(board: BoardState): boolean {
  if (checkWinner(board) !== null) {
    return false;
  }
  return board.every((cell) => cell !== null);
}

export function getBoardOutcome(board: BoardState): BoardOutcome {
  const win = checkWinner(board);
  if (win) {
    return { status: "victory", winner: win.winner, line: win.line };
  }
  if (checkDraw(board)) {
    return { status: "draw" };
  }
  return { status: "playing" };
}

export function applyMove(
  board: BoardState,
  cellIndex: number,
  player: Player,
): BoardState {
  if (!isValidMove(board, cellIndex)) {
    throw new Error(`Invalid move at cell index ${cellIndex}`);
  }
  const next = [...board] as BoardState;
  next[cellIndex] = player;
  return next;
}

export function getNextPlayer(current: Player): Player {
  return current === "X" ? "O" : "X";
}
