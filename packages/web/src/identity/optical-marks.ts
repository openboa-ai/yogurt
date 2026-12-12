export type DualFace = "organic" | "geometric";
export type ServiceProject = "yogurt" | "sourdough" | "meatball" | "coffee";
export type OpticalPrimitiveKind = "dot" | "plus" | "minus" | "equals" | "cross";

export interface OpticalCell {
  readonly cx: number;
  readonly cy: number;
  readonly kind: OpticalPrimitiveKind;
  readonly r: number;
  readonly opacity: number;
}

export interface ServiceOrganicLayer {
  readonly name: string;
  readonly colorVar: string;
  readonly path: string;
  readonly strokeWidth?: number;
  readonly strokeLinecap?: "round" | "butt" | "square";
}

export interface ServiceOrganicSpec {
  readonly layers: readonly ServiceOrganicLayer[];
  readonly cutouts?: readonly string[];
}

export const OPTICAL_SWEEP_GLYPHS = ["·", "+", "−", "=", "×", "*", "1", "0"] as const;

export const OPENBOA_GEOMETRIC_BEADS: readonly (readonly [number, number, number, number])[] = [
  [26.15, 10.25, 1.45, 0.34],
  [34.1, 10.25, 1.45, 0.34],
  [42.05, 10.25, 1.45, 0.34],
  [50, 10.25, 1.45, 0.34],
  [57.95, 10.25, 1.45, 0.34],
  [65.9, 10.25, 1.45, 0.34],
  [73.85, 10.25, 1.45, 0.34],
  [18.2, 18.2, 1.45, 0.34],
  [26.15, 18.2, 1.45, 0.34],
  [34.1, 18.2, 1.85, 0.68],
  [42.05, 18.2, 1.85, 0.68],
  [50, 18.2, 1.85, 0.68],
  [57.95, 18.2, 1.85, 0.68],
  [65.9, 18.2, 1.85, 0.68],
  [73.85, 18.2, 1.45, 0.34],
  [81.8, 18.2, 1.45, 0.34],
  [10.25, 26.15, 1.45, 0.34],
  [18.2, 26.15, 1.45, 0.34],
  [26.15, 26.15, 1.85, 0.68],
  [34.1, 26.15, 2.25, 1],
  [42.05, 26.15, 2.25, 1],
  [57.95, 26.15, 2.25, 1],
  [65.9, 26.15, 2.25, 1],
  [73.85, 26.15, 1.85, 0.68],
  [81.8, 26.15, 1.45, 0.34],
  [89.75, 26.15, 1.45, 0.34],
  [10.25, 34.1, 1.45, 0.34],
  [18.2, 34.1, 1.85, 0.68],
  [42.05, 34.1, 2.25, 1],
  [57.95, 34.1, 2.25, 1],
  [81.8, 34.1, 1.85, 0.68],
  [89.75, 34.1, 1.45, 0.34],
  [10.25, 42.05, 1.45, 0.34],
  [18.2, 42.05, 1.85, 0.68],
  [26.15, 42.05, 2.25, 1],
  [73.85, 42.05, 2.25, 1],
  [81.8, 42.05, 1.85, 0.68],
  [89.75, 42.05, 1.45, 0.34],
  [10.25, 50, 1.45, 0.34],
  [18.2, 50, 1.85, 0.68],
  [26.15, 50, 2.25, 1],
  [34.1, 50, 2.25, 1],
  [65.9, 50, 2.25, 1],
  [73.85, 50, 2.25, 1],
  [81.8, 50, 1.85, 0.68],
  [89.75, 50, 1.45, 0.34],
  [10.25, 57.95, 1.45, 0.34],
  [18.2, 57.95, 1.85, 0.68],
  [26.15, 57.95, 2.25, 1],
  [73.85, 57.95, 2.25, 1],
  [81.8, 57.95, 1.85, 0.68],
  [89.75, 57.95, 1.45, 0.34],
  [10.25, 65.9, 1.45, 0.34],
  [18.2, 65.9, 1.85, 0.68],
  [42.05, 65.9, 2.25, 1],
  [57.95, 65.9, 2.25, 1],
  [81.8, 65.9, 1.85, 0.68],
  [89.75, 65.9, 1.45, 0.34],
  [10.25, 73.85, 1.45, 0.34],
  [18.2, 73.85, 1.45, 0.34],
  [26.15, 73.85, 1.85, 0.68],
  [34.1, 73.85, 2.25, 1],
  [42.05, 73.85, 2.25, 1],
  [57.95, 73.85, 2.25, 1],
  [65.9, 73.85, 2.25, 1],
  [73.85, 73.85, 1.85, 0.68],
  [81.8, 73.85, 1.45, 0.34],
  [89.75, 73.85, 1.45, 0.34],
  [18.2, 81.8, 1.45, 0.34],
  [26.15, 81.8, 1.45, 0.34],
  [34.1, 81.8, 1.85, 0.68],
  [42.05, 81.8, 1.85, 0.68],
  [50, 81.8, 1.85, 0.68],
  [57.95, 81.8, 1.85, 0.68],
  [65.9, 81.8, 1.85, 0.68],
  [73.85, 81.8, 1.45, 0.34],
  [81.8, 81.8, 1.45, 0.34],
  [26.15, 89.75, 1.45, 0.34],
  [34.1, 89.75, 1.45, 0.34],
  [42.05, 89.75, 1.45, 0.34],
  [50, 89.75, 1.45, 0.34],
  [57.95, 89.75, 1.45, 0.34],
  [65.9, 89.75, 1.45, 0.34],
  [73.85, 89.75, 1.45, 0.34],
];

const GRID_ORIGIN = 10.25;
const GRID_PITCH = 7.95;

export function gridCoord(index: number): number {
  return Number((GRID_ORIGIN + index * GRID_PITCH).toFixed(2));
}

type CellToken = readonly [OpticalPrimitiveKind, number, number];

function compileOpticalGrid(
  rows: readonly string[],
  legend: Readonly<Record<string, CellToken>>,
): readonly OpticalCell[] {
  const cells: OpticalCell[] = [];
  for (let y = 0; y < rows.length; y += 1) {
    const row = rows[y];
    if (!row) continue;
    for (let x = 0; x < row.length; x += 1) {
      const ch = row[x];
      if (!ch || ch === ".") continue;
      const spec = legend[ch];
      if (!spec) continue;
      cells.push({
        cx: gridCoord(x),
        cy: gridCoord(y),
        kind: spec[0],
        r: spec[1],
        opacity: spec[2],
      });
    }
  }
  return cells;
}

export const SERVICE_OPTICAL_CELLS: Record<ServiceProject, readonly OpticalCell[]> = {
  yogurt: compileOpticalGrid(
    [
      "...........",
      ".......AA..",
      "......AA...",
      "..AAAA.....",
      ".MMMMMMMMM.",
      "..BBBBBBB..",
      "..BBBBBBB..",
      "..BBBBBBB..",
      "...BBBBB...",
      "...bbbbb...",
      "...........",
    ],
    {
      B: ["dot", 2.25, 1],
      b: ["dot", 1.75, 0.56],
      M: ["minus", 2.75, 0.72],
      A: ["plus", 2.55, 0.88],
    },
  ),
  sourdough: compileOpticalGrid(
    [
      "...........",
      "...........",
      "...bbbbb...",
      "..bB.B.BB..",
      ".bB.B.BBBb.",
      ".B.B.BBBBb.",
      ".BBBBBBBBB.",
      ".BBBBBBBBB.",
      ".bBBBBBBBb.",
      "...........",
      "...........",
    ],
    {
      B: ["dot", 2.25, 1],
      b: ["plus", 2.15, 0.54],
    },
  ),
  meatball: compileOpticalGrid(
    [
      "...........",
      "......AA...",
      "...GGG.A...",
      "..GGGGGGG..",
      ".GGGGGGGGG.",
      ".GG.GGG.GG.",
      ".mMMMMMMMm.",
      ".mMMMMMMMm.",
      "..mMMMMMm..",
      "...mmmmm...",
      "...........",
    ],
    {
      G: ["plus", 2.45, 1],
      M: ["dot", 1.85, 0.54],
      m: ["dot", 1.45, 0.34],
      A: ["cross", 2.35, 0.92],
    },
  ),
  coffee: compileOpticalGrid(
    [
      "....S......",
      ".....S.....",
      "....S......",
      "...........",
      "..BBBBBB...",
      "..AAAAAA.HH",
      "..BBBBBB..H",
      "..BBBBBB..H",
      "..BBBBBB.HH",
      "...bBBb....",
      "...........",
    ],
    {
      B: ["dot", 2.25, 1],
      b: ["dot", 1.75, 0.54],
      A: ["equals", 2.65, 0.82],
      H: ["dot", 1.9, 0.76],
      S: ["plus", 2.2, 0.62],
    },
  ),
};

export const SERVICE_ORGANIC_SPECS: Record<ServiceProject, ServiceOrganicSpec> = {
  yogurt: {
    layers: [
      {
        name: "peel",
        colorVar: "var(--boa-color-sage-400)",
        path: "M 22 31 C 22 28.5, 24 27, 27 27 L 54 27 C 61 27, 65 23, 70 17.5 C 73.5 13.8, 79 14.5, 81 18.5 C 83 22.5, 80 28.5, 73 31 L 22 31 Z",
      },
      {
        name: "cup",
        colorVar: "var(--boa-color-teal-400)",
        path: "M 21 38 L 79 38 L 73 79 C 72.2 84.2, 68 88, 62.5 88 L 37.5 88 C 32 88, 27.8 84.2, 27 79 L 21 38 Z",
      },
      {
        name: "rim",
        colorVar: "var(--boa-color-teal-100)",
        path: "M 21 30 L 79 30 C 81.8 30, 84 32.2, 84 35 C 84 37.8, 81.8 40, 79 40 L 21 40 C 18.2 40, 16 37.8, 16 35 C 16 32.2, 18.2 30, 21 30 Z",
      },
    ],
  },
  sourdough: {
    cutouts: [
      "M 38 30 L 45 30 L 36 50 C 35 52, 32.5 52.2, 31.4 50.6 C 30.5 49.3, 30.8 47.6, 31.6 46 L 38 30 Z",
      "M 57 30 L 64 30 L 55 50 C 54 52, 51.5 52.2, 50.4 50.6 C 49.5 49.3, 49.8 47.6, 50.6 46 L 57 30 Z",
    ],
    layers: [
      {
        name: "boule",
        colorVar: "var(--boa-color-ochre-400)",
        path: "M 12 66 C 12 40, 27 25, 50 25 C 73 25, 88 40, 88 66 C 88 76, 81 82, 71 82 L 29 82 C 19 82, 12 76, 12 66 Z",
      },
    ],
  },
  meatball: {
    layers: [
      {
        name: "body",
        colorVar: "var(--boa-color-terracotta-300)",
        path: "M 50 18 C 69 18, 84 31, 84 52 C 84 72, 69 86, 50 86 C 31 86, 16 72, 16 52 C 16 31, 31 18, 50 18 Z",
      },
      {
        name: "glaze",
        colorVar: "var(--boa-color-terracotta-500)",
        path: "M 22 39 C 28 26, 38 18, 50 18 C 62 18, 72 26, 78 39 C 73 43.5, 67 44, 62 40.5 C 57 37, 52 38, 48 42 C 43 46.5, 36 46, 31 41.5 C 27 38, 24 38, 22 39 Z",
      },
      {
        name: "leaf",
        colorVar: "var(--boa-color-sage-400)",
        path: "M 53 23 C 56 13, 66 10, 74 14 C 71 23, 62 27, 53 23 Z",
      },
    ],
  },
  coffee: {
    layers: [
      {
        name: "steam",
        colorVar: "var(--boa-color-ochre-400)",
        path: "M 44 31 C 40 26, 40 21, 44 16 C 46.5 13, 46.5 10.5, 44.5 8 C 49.5 10.5, 51.5 15, 48.5 20 C 46 24, 46 27.5, 44 31 Z",
      },
      {
        name: "handle",
        colorVar: "currentColor",
        strokeWidth: 7.5,
        strokeLinecap: "round",
        path: "M 69 44 L 76 44 C 82.5 44, 87 48.8, 87 55.5 C 87 62.2, 82.5 67, 76 67 L 69 67",
      },
      {
        name: "mug",
        colorVar: "currentColor",
        path: "M 18 39 C 18 37.3, 19.3 36, 21 36 L 68 36 C 69.7 36, 71 37.3, 71 39 L 71 67 C 71 78, 62 86, 51 86 L 38 86 C 27 86, 18 78, 18 67 Z",
      },
      {
        name: "collar",
        colorVar: "var(--boa-color-ochre-400)",
        path: "M 18 45 L 71 45 L 71 52 L 18 52 Z",
      },
    ],
  },
};
