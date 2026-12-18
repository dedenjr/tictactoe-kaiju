import { createSeededRandom } from "@/lib/seededRandom";

export type FacadeStyle =
  | "cream"
  | "grey"
  | "tan"
  | "blue"
  | "warehouse";

export type RoofAccent =
  | "flat"
  | "red"
  | "teal"
  | "blue"
  | "brown";

export type SignType = "none" | "hotel" | "onsen" | "shop";
export type AwningType = "none" | "blue" | "red";

export interface BuildingSpec {
  id: string;
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
  facade: FacadeStyle;
  roofAccent: RoofAccent;
  hasWaterTower: boolean;
  hasAcUnits: boolean;
  hasAntenna: boolean;
  sign: SignType;
  awning: AwningType;
}

export interface TreeSpec {
  id: string;
  x: number;
  z: number;
  scale: number;
}

export interface RuinStubSpec {
  id: string;
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
  rotY: number;
  tiltX: number;
  tiltZ: number;
}

export interface DistrictLayout {
  buildings: BuildingSpec[];
  trees: TreeSpec[];
  ruins: RuinStubSpec[];
}

function makeRuins(districtIndex: number): RuinStubSpec[] {
  const rng = createSeededRandom(9100 + districtIndex * 73);
  // Place jagged charred building ruins around the 4 corners & perimeter so the center X/O stays 100% readable
  const cornerAnchors: Array<[number, number]> = [
    [-0.78, -0.78],
    [0.78, -0.78],
    [-0.78, 0.78],
    [0.78, 0.78],
    [-0.84, 0.02],
    [0.84, -0.04],
    [0.0, -0.84],
    [0.05, 0.84],
  ];

  return cornerAnchors.map(([ax, az], idx) => ({
    id: `ruin-${districtIndex}-${idx}`,
    x: ax + rng.range(-0.08, 0.08),
    z: az + rng.range(-0.08, 0.08),
    w: idx < 4 ? rng.range(0.32, 0.5) : rng.range(0.22, 0.36),
    h: idx < 4 ? rng.range(0.22, 0.46) : rng.range(0.12, 0.24),
    d: idx < 4 ? rng.range(0.32, 0.48) : rng.range(0.22, 0.34),
    rotY: rng.range(-0.35, 0.35),
    tiltX: rng.range(-0.18, 0.18),
    tiltZ: rng.range(-0.18, 0.18),
  }));
}

const DISTRICT_CACHE = new Map<number, DistrictLayout>();

/**
 * Generates deterministic, recognizable Japanese coastal city district layouts
 * inspired directly by the KAIJU CRISIS visual reference.
 */
export function getDistrictLayout(districtIndex: number): DistrictLayout {
  const cached = DISTRICT_CACHE.get(districtIndex);
  if (cached) return cached;

  let buildings: BuildingSpec[] = [];
  let trees: TreeSpec[] = [];

  switch (districtIndex) {
    case 0: // Top-Left
      buildings = [
        {
          id: "d0-b0",
          x: -0.46,
          z: -0.44,
          w: 0.78,
          h: 0.92,
          d: 0.72,
          facade: "grey",
          roofAccent: "flat",
          hasWaterTower: false,
          hasAcUnits: true,
          hasAntenna: true,
          sign: "none",
          awning: "none",
        },
        {
          id: "d0-b1",
          x: 0.48,
          z: -0.42,
          w: 0.68,
          h: 0.72,
          d: 0.68,
          facade: "cream",
          roofAccent: "flat",
          hasWaterTower: true,
          hasAcUnits: false,
          hasAntenna: false,
          sign: "none",
          awning: "none",
        },
        {
          id: "d0-b2",
          x: -0.34,
          z: 0.48,
          w: 0.74,
          h: 0.48,
          d: 0.64,
          facade: "tan",
          roofAccent: "red",
          hasWaterTower: false,
          hasAcUnits: false,
          hasAntenna: false,
          sign: "none",
          awning: "red",
        },
        {
          id: "d0-b3",
          x: 0.52,
          z: 0.44,
          w: 0.58,
          h: 0.58,
          d: 0.62,
          facade: "blue",
          roofAccent: "flat",
          hasWaterTower: false,
          hasAcUnits: true,
          hasAntenna: false,
          sign: "none",
          awning: "none",
        },
      ];
      trees = [
        { id: "d0-t0", x: -0.84, z: 0.12, scale: 0.9 },
        { id: "d0-t1", x: 0.12, z: 0.82, scale: 0.8 },
      ];
      break;

    case 1: // Top-Center (Visible intact in reference: cream apt, water tower, red shop sign)
      buildings = [
        {
          id: "d1-b0",
          x: -0.5,
          z: -0.34,
          w: 0.72,
          h: 0.92,
          d: 0.74,
          facade: "cream",
          roofAccent: "flat",
          hasWaterTower: false,
          hasAcUnits: true,
          hasAntenna: false,
          sign: "none",
          awning: "none",
        },
        {
          id: "d1-b1",
          x: 0.44,
          z: -0.44,
          w: 0.68,
          h: 0.78,
          d: 0.66,
          facade: "grey",
          roofAccent: "flat",
          hasWaterTower: true,
          hasAcUnits: false,
          hasAntenna: false,
          sign: "none",
          awning: "none",
        },
        {
          id: "d1-b2",
          x: -0.02,
          z: 0.44,
          w: 0.86,
          h: 0.5,
          d: 0.66,
          facade: "blue",
          roofAccent: "flat",
          hasWaterTower: false,
          hasAcUnits: false,
          hasAntenna: false,
          sign: "shop",
          awning: "none",
        },
        {
          id: "d1-b3",
          x: 0.66,
          z: 0.42,
          w: 0.46,
          h: 0.56,
          d: 0.66,
          facade: "cream",
          roofAccent: "flat",
          hasWaterTower: false,
          hasAcUnits: true,
          hasAntenna: false,
          sign: "none",
          awning: "none",
        },
      ];
      trees = [
        { id: "d1-t0", x: -0.78, z: 0.46, scale: 1.0 },
        { id: "d1-t1", x: -0.62, z: 0.76, scale: 0.82 },
        { id: "d1-t2", x: 0.82, z: -0.02, scale: 0.8 },
      ];
      break;

    case 2: // Top-Right
      buildings = [
        {
          id: "d2-b0",
          x: -0.46,
          z: -0.42,
          w: 0.76,
          h: 0.86,
          d: 0.72,
          facade: "blue",
          roofAccent: "flat",
          hasWaterTower: false,
          hasAcUnits: true,
          hasAntenna: true,
          sign: "none",
          awning: "none",
        },
        {
          id: "d2-b1",
          x: 0.48,
          z: -0.38,
          w: 0.72,
          h: 0.62,
          d: 0.78,
          facade: "warehouse",
          roofAccent: "flat",
          hasWaterTower: false,
          hasAcUnits: true,
          hasAntenna: false,
          sign: "none",
          awning: "none",
        },
        {
          id: "d2-b2",
          x: -0.4,
          z: 0.46,
          w: 0.68,
          h: 0.54,
          d: 0.64,
          facade: "cream",
          roofAccent: "teal",
          hasWaterTower: false,
          hasAcUnits: false,
          hasAntenna: false,
          sign: "none",
          awning: "blue",
        },
        {
          id: "d2-b3",
          x: 0.46,
          z: 0.48,
          w: 0.68,
          h: 0.72,
          d: 0.62,
          facade: "tan",
          roofAccent: "flat",
          hasWaterTower: false,
          hasAcUnits: true,
          hasAntenna: false,
          sign: "none",
          awning: "none",
        },
      ];
      trees = [
        { id: "d2-t0", x: 0.04, z: 0.02, scale: 0.85 },
        { id: "d2-t1", x: -0.84, z: 0.72, scale: 0.85 },
      ];
      break;

    case 3: // Mid-Left (Visible intact in reference: tall cream Hotel with vertical red ホテル sign!)
      buildings = [
        {
          id: "d3-b0",
          x: -0.36,
          z: 0.08,
          w: 0.82,
          h: 1.08,
          d: 0.76,
          facade: "cream",
          roofAccent: "flat",
          hasWaterTower: false,
          hasAcUnits: true,
          hasAntenna: false,
          sign: "hotel",
          awning: "none",
        },
        {
          id: "d3-b1",
          x: 0.54,
          z: -0.44,
          w: 0.64,
          h: 0.82,
          d: 0.7,
          facade: "grey",
          roofAccent: "flat",
          hasWaterTower: false,
          hasAcUnits: true,
          hasAntenna: true,
          sign: "none",
          awning: "none",
        },
        {
          id: "d3-b2",
          x: 0.46,
          z: 0.44,
          w: 0.76,
          h: 0.5,
          d: 0.68,
          facade: "tan",
          roofAccent: "teal",
          hasWaterTower: false,
          hasAcUnits: false,
          hasAntenna: false,
          sign: "none",
          awning: "blue",
        },
      ];
      trees = [
        { id: "d3-t0", x: -0.82, z: 0.68, scale: 1.05 },
        { id: "d3-t1", x: -0.46, z: 0.76, scale: 0.88 },
        { id: "d3-t2", x: -0.78, z: -0.64, scale: 0.92 },
      ];
      break;

    case 4: // Center Downtown Block
      buildings = [
        {
          id: "d4-b0",
          x: -0.46,
          z: -0.42,
          w: 0.78,
          h: 1.02,
          d: 0.74,
          facade: "cream",
          roofAccent: "flat",
          hasWaterTower: true,
          hasAcUnits: true,
          hasAntenna: false,
          sign: "none",
          awning: "none",
        },
        {
          id: "d4-b1",
          x: 0.48,
          z: -0.38,
          w: 0.72,
          h: 0.94,
          d: 0.74,
          facade: "grey",
          roofAccent: "flat",
          hasWaterTower: false,
          hasAcUnits: true,
          hasAntenna: true,
          sign: "none",
          awning: "none",
        },
        {
          id: "d4-b2",
          x: -0.44,
          z: 0.46,
          w: 0.74,
          h: 0.54,
          d: 0.66,
          facade: "tan",
          roofAccent: "red",
          hasWaterTower: false,
          hasAcUnits: false,
          hasAntenna: false,
          sign: "shop",
          awning: "red",
        },
        {
          id: "d4-b3",
          x: 0.48,
          z: 0.46,
          w: 0.68,
          h: 0.64,
          d: 0.66,
          facade: "blue",
          roofAccent: "flat",
          hasWaterTower: false,
          hasAcUnits: true,
          hasAntenna: false,
          sign: "none",
          awning: "none",
        },
      ];
      trees = [
        { id: "d4-t0", x: 0.0, z: 0.82, scale: 0.85 },
        { id: "d4-t1", x: -0.86, z: 0.04, scale: 0.8 },
      ];
      break;

    case 5: // Mid-Right (Visible intact in reference: Onsen ♨ sign, teal-roof building, lit apartments)
      buildings = [
        {
          id: "d5-b0",
          x: 0.36,
          z: -0.46,
          w: 0.76,
          h: 0.9,
          d: 0.7,
          facade: "cream",
          roofAccent: "flat",
          hasWaterTower: false,
          hasAcUnits: true,
          hasAntenna: false,
          sign: "none",
          awning: "none",
        },
        {
          id: "d5-b1",
          x: -0.36,
          z: 0.24,
          w: 0.76,
          h: 0.56,
          d: 0.74,
          facade: "cream",
          roofAccent: "teal",
          hasWaterTower: false,
          hasAcUnits: false,
          hasAntenna: false,
          sign: "none",
          awning: "none",
        },
        {
          id: "d5-b2",
          x: 0.5,
          z: 0.38,
          w: 0.72,
          h: 0.52,
          d: 0.74,
          facade: "tan",
          roofAccent: "brown",
          hasWaterTower: false,
          hasAcUnits: false,
          hasAntenna: false,
          sign: "onsen",
          awning: "none",
        },
        {
          id: "d5-b3",
          x: -0.48,
          z: -0.46,
          w: 0.62,
          h: 0.64,
          d: 0.64,
          facade: "grey",
          roofAccent: "flat",
          hasWaterTower: false,
          hasAcUnits: true,
          hasAntenna: false,
          sign: "none",
          awning: "none",
        },
      ];
      trees = [
        { id: "d5-t0", x: -0.82, z: 0.44, scale: 1.05 },
        { id: "d5-t1", x: -0.78, z: -0.02, scale: 0.92 },
        { id: "d5-t2", x: 0.84, z: -0.1, scale: 0.86 },
      ];
      break;

    case 6: // Bottom-Left
      buildings = [
        {
          id: "d6-b0",
          x: -0.46,
          z: -0.42,
          w: 0.78,
          h: 0.9,
          d: 0.74,
          facade: "grey",
          roofAccent: "flat",
          hasWaterTower: false,
          hasAcUnits: true,
          hasAntenna: false,
          sign: "none",
          awning: "none",
        },
        {
          id: "d6-b1",
          x: 0.48,
          z: -0.4,
          w: 0.7,
          h: 0.78,
          d: 0.72,
          facade: "cream",
          roofAccent: "flat",
          hasWaterTower: false,
          hasAcUnits: true,
          hasAntenna: true,
          sign: "none",
          awning: "none",
        },
        {
          id: "d6-b2",
          x: -0.36,
          z: 0.48,
          w: 0.78,
          h: 0.48,
          d: 0.64,
          facade: "tan",
          roofAccent: "red",
          hasWaterTower: false,
          hasAcUnits: false,
          hasAntenna: false,
          sign: "none",
          awning: "red",
        },
        {
          id: "d6-b3",
          x: 0.52,
          z: 0.46,
          w: 0.6,
          h: 0.54,
          d: 0.64,
          facade: "warehouse",
          roofAccent: "flat",
          hasWaterTower: false,
          hasAcUnits: false,
          hasAntenna: false,
          sign: "none",
          awning: "none",
        },
      ];
      trees = [
        { id: "d6-t0", x: -0.84, z: 0.08, scale: 0.95 },
        { id: "d6-t1", x: 0.08, z: 0.78, scale: 0.82 },
      ];
      break;

    case 7: // Bottom-Center (Visible intact in reference: water tower left, tall apt right, blue-awning shop front!)
      buildings = [
        {
          id: "d7-b0",
          x: -0.5,
          z: -0.34,
          w: 0.74,
          h: 0.76,
          d: 0.76,
          facade: "grey",
          roofAccent: "flat",
          hasWaterTower: true,
          hasAcUnits: false,
          hasAntenna: false,
          sign: "none",
          awning: "none",
        },
        {
          id: "d7-b1",
          x: 0.48,
          z: -0.32,
          w: 0.78,
          h: 0.98,
          d: 0.8,
          facade: "cream",
          roofAccent: "flat",
          hasWaterTower: false,
          hasAcUnits: true,
          hasAntenna: false,
          sign: "none",
          awning: "none",
        },
        {
          id: "d7-b2",
          x: -0.02,
          z: 0.52,
          w: 0.84,
          h: 0.46,
          d: 0.62,
          facade: "tan",
          roofAccent: "blue",
          hasWaterTower: false,
          hasAcUnits: false,
          hasAntenna: false,
          sign: "none",
          awning: "blue",
        },
      ];
      trees = [
        { id: "d7-t0", x: -0.76, z: 0.56, scale: 1.0 },
        { id: "d7-t1", x: 0.74, z: 0.54, scale: 1.0 },
        { id: "d7-t2", x: -0.82, z: -0.78, scale: 0.85 },
      ];
      break;

    case 8: // Bottom-Right (Visible intact & hovered in reference: tall right tower, red-roof corner shop, trees!)
    default:
      buildings = [
        {
          id: "d8-b0",
          x: 0.52,
          z: 0.04,
          w: 0.74,
          h: 1.04,
          d: 0.82,
          facade: "cream",
          roofAccent: "flat",
          hasWaterTower: false,
          hasAcUnits: true,
          hasAntenna: false,
          sign: "none",
          awning: "none",
        },
        {
          id: "d8-b1",
          x: -0.46,
          z: -0.44,
          w: 0.76,
          h: 0.78,
          d: 0.72,
          facade: "tan",
          roofAccent: "flat",
          hasWaterTower: false,
          hasAcUnits: true,
          hasAntenna: false,
          sign: "none",
          awning: "none",
        },
        {
          id: "d8-b2",
          x: -0.22,
          z: 0.46,
          w: 0.78,
          h: 0.52,
          d: 0.7,
          facade: "cream",
          roofAccent: "red",
          hasWaterTower: false,
          hasAcUnits: false,
          hasAntenna: false,
          sign: "none",
          awning: "red",
        },
      ];
      trees = [
        { id: "d8-t0", x: -0.78, z: 0.36, scale: 1.05 },
        { id: "d8-t1", x: -0.72, z: 0.72, scale: 0.9 },
        { id: "d8-t2", x: 0.14, z: -0.74, scale: 0.82 },
      ];
      break;
  }

  const layout: DistrictLayout = {
    buildings,
    trees,
    ruins: makeRuins(districtIndex),
  };
  DISTRICT_CACHE.set(districtIndex, layout);
  return layout;
}
