import type { WinningLine } from "@/types/game";

export const PALETTE = {
  // Environment
  deepOcean: "#102B69",
  oceanBlue: "#1854A3",
  oceanHighlight: "#53BFEF",
  sunsetOrange: "#FF9966",
  sunsetPink: "#F778A7",
  skyPurple: "#7955B8",
  sunYellow: "#FFE97A",
  asphalt: "#343344",
  asphaltLight: "#45435A",
  concrete: "#838097",
  concreteLight: "#A6A3BA",
  concreteDark: "#535066",
  rockDark: "#4B485E",
  rockMid: "#6D6A82",

  // Gorax (Player 1 - X)
  goraxDarkPurple: "#321550",
  goraxPurple: "#7131A0",
  goraxPurpleHighlight: "#9B52CE",
  goraxCrystal: "#FF1493",
  goraxEnergyPink: "#FF2A86",
  goraxHorn: "#EFE2C4",
  goraxHornDark: "#B8A17A",

  // Mekatron (Player 2 - O)
  mekatronWhite: "#E5DFE4",
  mekatronArmorMid: "#BCB7C9",
  mekatronNavy: "#202644",
  mekatronGrey: "#777B91",
  mekatronCyan: "#00E5FF",
  mekatronRed: "#E6334A",

  // Interface
  hudNavy: "#080D28",
  hudIvory: "#FFF4D6",
  hudYellow: "#FFD83D",
  hudOrange: "#FF8424",
  hudCrimson: "#D91E2A",
} as const;

export const WINNING_COMBINATIONS: readonly WinningLine[] = [
  [0, 1, 2], // Top row
  [3, 4, 5], // Middle row
  [6, 7, 8], // Bottom row
  [0, 3, 6], // Left column
  [1, 4, 7], // Middle column
  [2, 5, 8], // Right column
  [0, 4, 8], // Main diagonal
  [2, 4, 6], // Anti-diagonal
] as const;

// 3D City Board Dimensions (world units)
export const BOARD_CONFIG = {
  districtSize: 2.25,
  roadWidth: 0.54,
  get cellPitch() {
    return this.districtSize + this.roadWidth; // 2.79
  },
  get innerBoardSize() {
    return this.districtSize * 3 + this.roadWidth * 2; // 7.83
  },
  perimeterWidth: 0.38,
  get islandTopSize() {
    return this.innerBoardSize + this.perimeterWidth * 2; // 8.59
  },
  islandBaseSize: 9.45,
  islandHeight: 1.35,
  districtSurfaceY: 0.06,
} as const;

// Character anchors (partially submerged on left and right of the island)
export const CHARACTER_ANCHORS = {
  goraxDesktop: [-6.15, -1.05, 0.55] as [number, number, number],
  mekatronDesktop: [6.15, -1.05, 0.55] as [number, number, number],
  goraxMobile: [-5.1, -1.35, -3.2] as [number, number, number],
  mekatronMobile: [5.1, -1.35, -3.2] as [number, number, number],
} as const;

// Animation durations in milliseconds
export const TIMINGS = {
  introMs: 650,
  goraxImpactMs: 560,
  goraxTotalMs: 1120,
  mekatronImpactMs: 600,
  mekatronTotalMs: 1160,
  aiThinkMinMs: 420,
  aiThinkMaxMs: 680,
  rebuildMs: 820,
} as const;

/**
 * Returns the [x, y, z] center of district `cellIndex` (0..8) on the top surface of the island.
 * Row 0 is top/back (-Z), Row 2 is bottom/front (+Z).
 * Col 0 is left (-X), Col 2 is right (+X).
 */
export function getCellWorldPosition(cellIndex: number): [number, number, number] {
  const row = Math.floor(cellIndex / 3);
  const col = cellIndex % 3;
  const x = (col - 1) * BOARD_CONFIG.cellPitch;
  const z = (row - 1) * BOARD_CONFIG.cellPitch;
  return [x, BOARD_CONFIG.districtSurfaceY, z];
}

export function formatScore(score: number): string {
  return String(Math.max(0, Math.min(99, score))).padStart(2, "0");
}
