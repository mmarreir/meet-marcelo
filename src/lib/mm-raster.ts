export type MmCell = { col: number; row: number; light: number };

const M_WIDTH = 24;
const M_HEIGHT = 32;
const STEM_HALF_WIDTH = 4.4;
const DIAGONAL_HALF_WIDTH = 4.0;
const ITALIC_SHEAR = 0.28;
const GRID_W = 64;
const GRID_H = 46;
const FIRST_M_PLACEMENT: readonly [number, number] = [2, 1];
const OVERLAPPING_SECOND_M_PLACEMENT: readonly [number, number] = [23, 11];
const M_PLACEMENTS = [FIRST_M_PLACEMENT, OVERLAPPING_SECOND_M_PLACEMENT] as const;

const SEGMENTS: ReadonlyArray<{ a: [number, number]; b: [number, number]; halfWidth: number }> = [
  { a: [2, 0], b: [2, 31], halfWidth: STEM_HALF_WIDTH },
  { a: [21.5, 0], b: [21.5, 31], halfWidth: STEM_HALF_WIDTH },
  { a: [2, 0], b: [12, 16], halfWidth: DIAGONAL_HALF_WIDTH },
  { a: [21.5, 0], b: [12, 16], halfWidth: DIAGONAL_HALF_WIDTH },
];

function distToSegment(
  px: number,
  py: number,
  [ax, ay]: [number, number],
  [bx, by]: [number, number],
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSq = dx * dx + dy * dy;
  const t = lengthSq === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSq));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function isWithinMStroke(localX: number, localY: number): boolean {
  return SEGMENTS.some(({ a, b, halfWidth }) => distToSegment(localX, localY, a, b) <= halfWidth);
}

function hash(col: number, row: number): number {
  const value = Math.sin(col * 127.1 + row * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

const GLITCH_SHIFTED_ROWS = new Set([13, 26]);
const GLITCH_SHIFT_CELLS = 1;
const GLITCH_TRAIL_ROWS = [2, 6, 9, 13, 16, 20, 23, 27, 30, 34, 38, 42] as const;
const GLITCH_TRAIL_DETACH_CELLS = 1;
const GLITCH_TRAIL_MIN_RUN = 3;
const GLITCH_TRAIL_RUN_SPAN = 5;
const GLITCH_TRAIL_LEFT_HASH_SEED = 7;
const GLITCH_TRAIL_RIGHT_HASH_SEED = 13;

const BOUNDARY_DEPTH = 1;
const SECOND_DEPTH = 2;
const MAX_DEPTH_RELAXATION_PASSES = 8;
const DEPTH_UNREACHED = Number.POSITIVE_INFINITY;
const NEIGHBOUR_OFFSETS: ReadonlyArray<readonly [number, number]> = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

const TRAIL_LIGHTNESS_BASE = 24;
const TRAIL_LIGHTNESS_HASH_SPREAD = 8;
const BOUNDARY_LIGHTNESS_BASE = 42;
const BOUNDARY_LIGHTNESS_HASH_SPREAD = 6;
const SECOND_DEPTH_LIGHTNESS_BASE = 54;
const SECOND_DEPTH_LIGHTNESS_HASH_SPREAD = 6;
const CORE_LIGHTNESS_BASE = 64;
const CORE_LIGHTNESS_HASH_SPREAD = 5;
const CORE_HIGHLIGHT_LIGHTNESS = 84;
const CORE_HIGHLIGHT_HASH_THRESHOLD = 0.95;

function glitchTrailRun(row: number, hashSeed: number): number {
  return GLITCH_TRAIL_MIN_RUN + Math.floor(hash(row, hashSeed) * GLITCH_TRAIL_RUN_SPAN);
}

function shiftGlitchRows(lit: Set<string>): Set<string> {
  const shifted = new Set<string>();
  for (const key of lit) {
    const [col, row] = key.split(",").map(Number);
    shifted.add(GLITCH_SHIFTED_ROWS.has(row) ? `${col + GLITCH_SHIFT_CELLS},${row}` : key);
  }
  return shifted;
}

function addDetachedGlitchTrails(
  lit: Set<string>,
  addCell: (col: number, row: number) => void,
): Set<string> {
  const detachedTrailCells = new Set<string>();
  for (const row of GLITCH_TRAIL_ROWS) {
    const cols = [...lit]
      .map((key) => key.split(",").map(Number))
      .filter(([, r]) => r === row)
      .map(([c]) => c);
    if (cols.length === 0) continue;
    const min = Math.min(...cols);
    const max = Math.max(...cols);
    const leftRun = glitchTrailRun(row, GLITCH_TRAIL_LEFT_HASH_SEED);
    const rightRun = glitchTrailRun(row, GLITCH_TRAIL_RIGHT_HASH_SEED);
    for (let c = min - leftRun - GLITCH_TRAIL_DETACH_CELLS; c < min - GLITCH_TRAIL_DETACH_CELLS; c += 1) {
      addCell(c, row);
      detachedTrailCells.add(`${c},${row}`);
    }
    for (let c = max + GLITCH_TRAIL_DETACH_CELLS + 1; c <= max + rightRun + GLITCH_TRAIL_DETACH_CELLS; c += 1) {
      addCell(c, row);
      detachedTrailCells.add(`${c},${row}`);
    }
  }
  return detachedTrailCells;
}

function computeDepthToNearestUnlit(lit: Set<string>): Map<string, number> {
  const depth = new Map<string, number>();
  for (const key of lit) {
    const [col, row] = key.split(",").map(Number);
    const isBoundary = NEIGHBOUR_OFFSETS.some(([dc, dr]) => !lit.has(`${col + dc},${row + dr}`));
    depth.set(key, isBoundary ? BOUNDARY_DEPTH : DEPTH_UNREACHED);
  }
  for (let pass = 0; pass < MAX_DEPTH_RELAXATION_PASSES; pass += 1) {
    let changed = false;
    for (const [key, d] of depth) {
      const [col, row] = key.split(",").map(Number);
      for (const [dc, dr] of NEIGHBOUR_OFFSETS) {
        const nk = `${col + dc},${row + dr}`;
        const nd = depth.get(nk);
        if (nd !== undefined && nd > d + 1) {
          depth.set(nk, d + 1);
          changed = true;
        }
      }
    }
    if (!changed) break;
  }
  return depth;
}

function trailLightness(hashValue: number): number {
  return Math.round(TRAIL_LIGHTNESS_BASE + hashValue * TRAIL_LIGHTNESS_HASH_SPREAD);
}

function depthLightness(depth: number, hashValue: number): number {
  if (depth >= SECOND_DEPTH && hashValue > CORE_HIGHLIGHT_HASH_THRESHOLD) return CORE_HIGHLIGHT_LIGHTNESS;
  if (depth <= BOUNDARY_DEPTH) {
    return Math.round(BOUNDARY_LIGHTNESS_BASE + hashValue * BOUNDARY_LIGHTNESS_HASH_SPREAD);
  }
  if (depth === SECOND_DEPTH) {
    return Math.round(SECOND_DEPTH_LIGHTNESS_BASE + hashValue * SECOND_DEPTH_LIGHTNESS_HASH_SPREAD);
  }
  return Math.round(CORE_LIGHTNESS_BASE + hashValue * CORE_LIGHTNESS_HASH_SPREAD);
}

const lit = new Set<string>();
const addCell = (col: number, row: number) => {
  if (col >= 0 && col < GRID_W && row >= 0 && row < GRID_H) lit.add(`${col},${row}`);
};

for (const [offsetCol, offsetRow] of M_PLACEMENTS) {
  for (let row = 0; row < M_HEIGHT; row += 1) {
    const shear = (M_HEIGHT - 1 - row) * ITALIC_SHEAR;
    for (let col = 0; col < M_WIDTH; col += 1) {
      if (isWithinMStroke(col + 0.5, row + 0.5)) addCell(offsetCol + col + Math.round(shear), offsetRow + row);
    }
  }
}

const shifted = shiftGlitchRows(lit);
lit.clear();
for (const key of shifted) lit.add(key);
const detachedTrailCells = addDetachedGlitchTrails(lit, addCell);

export const MM_GRID_W = GRID_W;
export const MM_GRID_H = GRID_H;

const depth = computeDepthToNearestUnlit(lit);

export const MM_RASTER: MmCell[] = [...lit]
  .map((key) => {
    const [col, row] = key.split(",").map(Number);
    const h = hash(col, row);
    if (detachedTrailCells.has(key)) {
      return { col, row, light: trailLightness(h) };
    }
    return { col, row, light: depthLightness(depth.get(key) ?? BOUNDARY_DEPTH, h) };
  })
  .sort((a, b) => a.row - b.row || a.col - b.col);
