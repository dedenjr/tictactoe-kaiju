export type Player = "X" | "O";

export type CellValue = Player | null;

export type BoardState = [
  CellValue,
  CellValue,
  CellValue,
  CellValue,
  CellValue,
  CellValue,
  CellValue,
  CellValue,
  CellValue,
];

export type GameMode = "pvp" | "pvc";

export type Difficulty = "easy" | "normal" | "hard";

export type GamePhase =
  | "MENU"
  | "DIFFICULTY_SELECTION"
  | "INTRO"
  | "PLAYER_TURN"
  | "AI_THINKING"
  | "ATTACK_ANIMATION"
  | "DESTRUCTION"
  | "VICTORY"
  | "DRAW"
  | "PAUSED"
  | "REBUILDING";

export type WinningLine = [number, number, number];

export interface Scores {
  X: number;
  O: number;
  draws: number;
}

export interface ActiveAttack {
  attacker: Player;
  cellIndex: number;
  moveToken: number;
  impactTriggered: boolean;
}

export interface CameraShakeEvent {
  intensity: number;
  id: number;
}

export type BoardOutcome =
  | { status: "playing" }
  | { status: "victory"; winner: Player; line: WinningLine }
  | { status: "draw" };
