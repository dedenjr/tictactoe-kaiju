import { create } from "zustand";
import {
  applyMove,
  createEmptyBoard,
  getBoardOutcome,
  getNextPlayer,
  isValidMove,
} from "@/lib/gameLogic";
import type {
  ActiveAttack,
  BoardState,
  CameraShakeEvent,
  Difficulty,
  GameMode,
  GamePhase,
  Player,
  Scores,
  WinningLine,
} from "@/types/game";

const INITIAL_DESTROYED = (): boolean[] => Array(9).fill(false) as boolean[];

interface GameStoreState {
  phase: GamePhase;
  previousPhase: GamePhase | null;
  mode: GameMode;
  difficulty: Difficulty;
  board: BoardState;
  destroyedCells: boolean[];
  currentPlayer: Player;
  hoveredCell: number | null;
  winner: Player | null;
  winningLine: WinningLine | null;
  scores: Scores;
  scoreAwardedForMatch: boolean;
  activeAttack: ActiveAttack | null;
  matchId: number;
  moveToken: number;
  isPreviewMode: boolean;
  cameraShake: CameraShakeEvent;

  // Actions
  openDifficultySelection: () => void;
  backToMainMenu: () => void;
  startGame: (mode: GameMode, difficulty?: Difficulty) => void;
  finishIntro: (matchId: number) => void;
  setHoveredCell: (cellIndex: number | null) => void;
  selectCell: (cellIndex: number) => boolean;
  startAIMove: (cellIndex: number, expectedMoveToken: number) => boolean;
  triggerAttackImpact: (expectedMoveToken: number) => void;
  completeAttack: (expectedMoveToken: number) => void;
  pauseGame: () => void;
  resumeGame: () => void;
  restartMatch: () => void;
  rematch: () => void;
  finishRebuild: (expectedMatchId: number) => void;
  returnToMenu: () => void;
  triggerCameraShake: (intensity: number) => void;
  loadReferencePreview: () => void;
}

export const useGameStore = create<GameStoreState>((set, get) => ({
  phase: "MENU",
  previousPhase: null,
  mode: "pvp",
  difficulty: "normal",
  board: createEmptyBoard(),
  destroyedCells: INITIAL_DESTROYED(),
  currentPlayer: "X",
  hoveredCell: null,
  winner: null,
  winningLine: null,
  scores: { X: 0, O: 0, draws: 0 },
  scoreAwardedForMatch: false,
  activeAttack: null,
  matchId: 1,
  moveToken: 0,
  isPreviewMode: false,
  cameraShake: { intensity: 0, id: 0 },

  openDifficultySelection: () => {
    set({
      phase: "DIFFICULTY_SELECTION",
      previousPhase: null,
      isPreviewMode: false,
    });
  },

  backToMainMenu: () => {
    set((state) => ({
      phase: "MENU",
      previousPhase: null,
      hoveredCell: null,
      activeAttack: null,
      matchId: state.matchId + 1,
      moveToken: state.moveToken + 1,
      isPreviewMode: false,
    }));
  },

  startGame: (mode, difficulty) => {
    set((state) => ({
      phase: "INTRO",
      previousPhase: null,
      mode,
      difficulty: difficulty ?? state.difficulty,
      board: createEmptyBoard(),
      destroyedCells: INITIAL_DESTROYED(),
      currentPlayer: "X",
      hoveredCell: null,
      winner: null,
      winningLine: null,
      scores: { X: 0, O: 0, draws: 0 },
      scoreAwardedForMatch: false,
      activeAttack: null,
      matchId: state.matchId + 1,
      moveToken: state.moveToken + 1,
      isPreviewMode: false,
    }));
  },

  finishIntro: (expectedMatchId) => {
    const state = get();
    if (state.matchId !== expectedMatchId || state.phase !== "INTRO") {
      return;
    }
    set({ phase: "PLAYER_TURN" });
  },

  setHoveredCell: (cellIndex) => {
    const state = get();
    if (state.isPreviewMode) return;
    if (cellIndex === null) {
      if (state.hoveredCell !== null) set({ hoveredCell: null });
      return;
    }
    if (state.phase !== "PLAYER_TURN") {
      if (state.hoveredCell !== null) set({ hoveredCell: null });
      return;
    }
    if (!isValidMove(state.board, cellIndex)) {
      if (state.hoveredCell !== null) set({ hoveredCell: null });
      return;
    }
    if (state.hoveredCell !== cellIndex) {
      set({ hoveredCell: cellIndex });
    }
  },

  selectCell: (cellIndex) => {
    const state = get();
    if (state.phase !== "PLAYER_TURN") return false;
    if (state.mode === "pvc" && state.currentPlayer === "O") return false;
    if (!isValidMove(state.board, cellIndex)) return false;

    const nextToken = state.moveToken + 1;
    set({
      phase: "ATTACK_ANIMATION",
      hoveredCell: null,
      moveToken: nextToken,
      activeAttack: {
        attacker: state.currentPlayer,
        cellIndex,
        moveToken: nextToken,
        impactTriggered: false,
      },
    });
    return true;
  },

  startAIMove: (cellIndex, expectedMoveToken) => {
    const state = get();
    if (state.phase !== "AI_THINKING") return false;
    if (state.moveToken !== expectedMoveToken) return false;
    if (!isValidMove(state.board, cellIndex)) return false;

    const nextToken = state.moveToken + 1;
    set({
      phase: "ATTACK_ANIMATION",
      hoveredCell: null,
      moveToken: nextToken,
      activeAttack: {
        attacker: "O",
        cellIndex,
        moveToken: nextToken,
        impactTriggered: false,
      },
    });
    return true;
  },

  triggerAttackImpact: (expectedMoveToken) => {
    const state = get();
    const attack = state.activeAttack;
    if (!attack || attack.moveToken !== expectedMoveToken || attack.impactTriggered) {
      return;
    }
    if (state.phase !== "ATTACK_ANIMATION") return;

    const nextBoard = applyMove(state.board, attack.cellIndex, attack.attacker);
    const nextDestroyed = [...state.destroyedCells];
    nextDestroyed[attack.cellIndex] = true;

    set((s) => ({
      phase: "DESTRUCTION",
      board: nextBoard,
      destroyedCells: nextDestroyed,
      activeAttack: { ...attack, impactTriggered: true },
      cameraShake: { intensity: 0.24, id: s.cameraShake.id + 1 },
    }));
  },

  completeAttack: (expectedMoveToken) => {
    const state = get();
    const attack = state.activeAttack;
    if (!attack || attack.moveToken !== expectedMoveToken) return;
    if (state.phase !== "DESTRUCTION" && state.phase !== "ATTACK_ANIMATION") return;

    // Ensure board has the move applied even if impact was somehow skipped
    let board = state.board;
    let destroyedCells = state.destroyedCells;
    if (board[attack.cellIndex] === null) {
      board = applyMove(board, attack.cellIndex, attack.attacker);
      destroyedCells = [...destroyedCells];
      destroyedCells[attack.cellIndex] = true;
    }

    const outcome = getBoardOutcome(board);

    if (outcome.status === "victory") {
      const shouldAward = !state.scoreAwardedForMatch;
      const nextScores: Scores = shouldAward
        ? {
            ...state.scores,
            [outcome.winner]: state.scores[outcome.winner] + 1,
          }
        : state.scores;

      set({
        phase: "VICTORY",
        board,
        destroyedCells,
        winner: outcome.winner,
        winningLine: outcome.line,
        scores: nextScores,
        scoreAwardedForMatch: true,
        activeAttack: null,
        hoveredCell: null,
      });
      return;
    }

    if (outcome.status === "draw") {
      const shouldAward = !state.scoreAwardedForMatch;
      const nextScores: Scores = shouldAward
        ? { ...state.scores, draws: state.scores.draws + 1 }
        : state.scores;

      set({
        phase: "DRAW",
        board,
        destroyedCells,
        winner: null,
        winningLine: null,
        scores: nextScores,
        scoreAwardedForMatch: true,
        activeAttack: null,
        hoveredCell: null,
      });
      return;
    }

    const nextPlayer = getNextPlayer(attack.attacker);
    const nextPhase: GamePhase =
      state.mode === "pvc" && nextPlayer === "O" ? "AI_THINKING" : "PLAYER_TURN";

    set({
      phase: nextPhase,
      board,
      destroyedCells,
      currentPlayer: nextPlayer,
      activeAttack: null,
      hoveredCell: null,
    });
  },

  pauseGame: () => {
    const state = get();
    const pausable: GamePhase[] = [
      "PLAYER_TURN",
      "AI_THINKING",
      "ATTACK_ANIMATION",
      "DESTRUCTION",
      "INTRO",
    ];
    if (!pausable.includes(state.phase)) return;
    set({
      previousPhase: state.phase,
      phase: "PAUSED",
      hoveredCell: null,
    });
  },

  resumeGame: () => {
    const state = get();
    if (state.phase !== "PAUSED" || !state.previousPhase) return;
    set({
      phase: state.previousPhase,
      previousPhase: null,
    });
  },

  restartMatch: () => {
    set((state) => ({
      phase: "REBUILDING",
      previousPhase: null,
      board: createEmptyBoard(),
      destroyedCells: INITIAL_DESTROYED(),
      currentPlayer: "X",
      hoveredCell: null,
      winner: null,
      winningLine: null,
      scoreAwardedForMatch: false,
      activeAttack: null,
      matchId: state.matchId + 1,
      moveToken: state.moveToken + 1,
      isPreviewMode: false,
    }));
  },

  rematch: () => {
    get().restartMatch();
  },

  finishRebuild: (expectedMatchId) => {
    const state = get();
    if (state.matchId !== expectedMatchId || state.phase !== "REBUILDING") {
      return;
    }
    set({ phase: "PLAYER_TURN" });
  },

  returnToMenu: () => {
    set((state) => ({
      phase: "MENU",
      previousPhase: null,
      board: createEmptyBoard(),
      destroyedCells: INITIAL_DESTROYED(),
      currentPlayer: "X",
      hoveredCell: null,
      winner: null,
      winningLine: null,
      scores: { X: 0, O: 0, draws: 0 },
      scoreAwardedForMatch: false,
      activeAttack: null,
      matchId: state.matchId + 1,
      moveToken: state.moveToken + 1,
      isPreviewMode: false,
    }));
  },

  triggerCameraShake: (intensity) => {
    set((state) => ({
      cameraShake: { intensity, id: state.cameraShake.id + 1 },
    }));
  },

  /**
   * Development-only visual validation state matching the attached reference screenshot:
   * Row 1: X, Empty, O
   * Row 2: Empty, X, Empty
   * Row 3: O, Empty, Empty
   * Turn: Gorax, Score: 01 - 01, Hovered: Bottom Right (index 8)
   */
  loadReferencePreview: () => {
    const previewBoard: BoardState = [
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
    set((state) => ({
      phase: "PLAYER_TURN",
      previousPhase: null,
      mode: "pvp",
      board: previewBoard,
      destroyedCells: previewBoard.map((c) => c !== null),
      currentPlayer: "X",
      hoveredCell: 8,
      winner: null,
      winningLine: null,
      scores: { X: 1, O: 1, draws: 0 },
      scoreAwardedForMatch: false,
      activeAttack: null,
      matchId: state.matchId + 1,
      moveToken: state.moveToken + 1,
      isPreviewMode: true,
    }));
  },
}));
