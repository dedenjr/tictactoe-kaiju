import {
  applyMove,
  checkDraw,
  checkWinner,
  getAvailableMoves,
  getNextPlayer,
} from "@/lib/gameLogic";
import type { BoardState, Difficulty, Player } from "@/types/game";

const MOVE_PRIORITY = [4, 0, 2, 6, 8, 1, 3, 5, 7] as const;

function minimax(
  board: BoardState,
  depth: number,
  isMaximizing: boolean,
  aiPlayer: Player,
  humanPlayer: Player,
  alpha: number,
  beta: number,
): number {
  const win = checkWinner(board);
  if (win) {
    return win.winner === aiPlayer ? 10 - depth : depth - 10;
  }
  if (checkDraw(board)) {
    return 0;
  }

  const moves = getAvailableMoves(board);

  if (isMaximizing) {
    let best = -Infinity;
    for (const move of moves) {
      const next = applyMove(board, move, aiPlayer);
      const score = minimax(
        next,
        depth + 1,
        false,
        aiPlayer,
        humanPlayer,
        alpha,
        beta,
      );
      if (score > best) best = score;
      if (best > alpha) alpha = best;
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const move of moves) {
      const next = applyMove(board, move, humanPlayer);
      const score = minimax(
        next,
        depth + 1,
        true,
        aiPlayer,
        humanPlayer,
        alpha,
        beta,
      );
      if (score < best) best = score;
      if (best < beta) beta = best;
      if (beta <= alpha) break;
    }
    return best;
  }
}

/**
 * Returns the optimal legal cell index for `aiPlayer` using alpha-beta Minimax.
 */
export function getBestMove(board: BoardState, aiPlayer: Player = "O"): number {
  const available = getAvailableMoves(board);
  if (available.length === 0) {
    return -1;
  }

  // Fast opening shortcut: take center if empty, otherwise a corner
  if (available.length === 9) {
    return 4;
  }

  const humanPlayer = getNextPlayer(aiPlayer);
  let bestScore = -Infinity;
  let bestMove = available[0] ?? -1;

  // Evaluate moves in strategic priority order for strong tie-breaking
  const orderedMoves = MOVE_PRIORITY.filter((idx) => board[idx] === null);

  for (const move of orderedMoves) {
    const next = applyMove(board, move, aiPlayer);
    const score = minimax(
      next,
      0,
      false,
      aiPlayer,
      humanPlayer,
      -Infinity,
      Infinity,
    );
    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}

function findImmediateWinningMove(
  board: BoardState,
  player: Player,
): number | null {
  for (const move of getAvailableMoves(board)) {
    const next = applyMove(board, move, player);
    const win = checkWinner(next);
    if (win && win.winner === player) {
      return move;
    }
  }
  return null;
}

/**
 * Selects an AI move according to difficulty:
 * - easy: random legal move
 * - normal: tactical win/block checks mixed with occasional non-optimal moves
 * - hard: optimal unbeatable Minimax
 */
export function getAIMove(
  board: BoardState,
  difficulty: Difficulty,
  aiPlayer: Player = "O",
  rng: () => number = Math.random,
): number {
  const available = getAvailableMoves(board);
  if (available.length === 0) {
    return -1;
  }

  if (difficulty === "easy") {
    const idx = Math.floor(rng() * available.length);
    return available[idx] ?? available[0] ?? -1;
  }

  if (difficulty === "normal") {
    // Always seize an immediate winning move
    const winMove = findImmediateWinningMove(board, aiPlayer);
    if (winMove !== null) {
      return winMove;
    }

    // Usually block an immediate loss
    const humanPlayer = getNextPlayer(aiPlayer);
    const blockMove = findImmediateWinningMove(board, humanPlayer);
    if (blockMove !== null && rng() < 0.78) {
      return blockMove;
    }

    // Mix optimal play with occasional human-like mistakes
    if (rng() < 0.55) {
      return getBestMove(board, aiPlayer);
    }

    const idx = Math.floor(rng() * available.length);
    return available[idx] ?? available[0] ?? -1;
  }

  return getBestMove(board, aiPlayer);
}
