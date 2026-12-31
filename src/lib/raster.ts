export type MmCell = { col: number; row: number; light: number };

export function cellKey(col: number, row: number): string {
  return `${col},${row}`;
}

export function parseCellKey(key: string): [number, number] {
  return key.split(",").map(Number) as [number, number];
}

export function distToSegment(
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

export function hash(col: number, row: number): number {
  const value = Math.sin(col * 127.1 + row * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

export const GLITCH_SHIFTED_ROWS = new Set([13, 26]);
export const GLITCH_SHIFT_CELLS = 1;
export const GLITCH_TRAIL_ROWS = [2, 6, 9, 13, 16, 20, 23, 27, 30, 34, 38, 42] as const;
export const GLITCH_TRAIL_DETACH_CELLS = 1;
export const GLITCH_TRAIL_MIN_RUN = 3;
export const GLITCH_TRAIL_RUN_SPAN = 5;
export const GLITCH_TRAIL_LEFT_HASH_SEED = 7;
export const GLITCH_TRAIL_RIGHT_HASH_SEED = 13;

export const BOUNDARY_DEPTH = 1;
export const SECOND_DEPTH = 2;
export const MAX_DEPTH_RELAXATION_PASSES = 8;
export const DEPTH_UNREACHED = Number.POSITIVE_INFINITY;
export const NEIGHBOUR_OFFSETS: ReadonlyArray<readonly [number, number]> = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export const TRAIL_LIGHTNESS_BASE = 24;
export const TRAIL_LIGHTNESS_HASH_SPREAD = 8;
export const BOUNDARY_LIGHTNESS_BASE = 42;
export const BOUNDARY_LIGHTNESS_HASH_SPREAD = 6;
export const SECOND_DEPTH_LIGHTNESS_BASE = 54;
export const SECOND_DEPTH_LIGHTNESS_HASH_SPREAD = 6;
export const CORE_LIGHTNESS_BASE = 64;
export const CORE_LIGHTNESS_HASH_SPREAD = 5;
export const CORE_HIGHLIGHT_LIGHTNESS = 84;
export const CORE_HIGHLIGHT_HASH_THRESHOLD = 0.95;

function glitchTrailRun(row: number, hashSeed: number): number {
  return GLITCH_TRAIL_MIN_RUN + Math.floor(hash(row, hashSeed) * GLITCH_TRAIL_RUN_SPAN);
}

export function shiftGlitchRows(lit: Set<string>, gridW: number = Number.POSITIVE_INFINITY): Set<string> {
  const shifted = new Set<string>();
  for (const key of lit) {
    const [col, row] = parseCellKey(key);
    shifted.add(
      GLITCH_SHIFTED_ROWS.has(row) && col + GLITCH_SHIFT_CELLS < gridW
        ? cellKey(col + GLITCH_SHIFT_CELLS, row)
        : key,
    );
  }
  return shifted;
}

export function addDetachedGlitchTrails(
  lit: Set<string>,
  addCell: (col: number, row: number) => void,
): Set<string> {
  const detachedTrailCells = new Set<string>();
  for (const row of GLITCH_TRAIL_ROWS) {
    const cols = [...lit]
      .map(parseCellKey)
      .filter(([, r]) => r === row)
      .map(([c]) => c);
    if (cols.length === 0) continue;
    const min = Math.min(...cols);
    const max = Math.max(...cols);
    const leftRun = glitchTrailRun(row, GLITCH_TRAIL_LEFT_HASH_SEED);
    const rightRun = glitchTrailRun(row, GLITCH_TRAIL_RIGHT_HASH_SEED);
    for (let c = min - leftRun - GLITCH_TRAIL_DETACH_CELLS; c < min - GLITCH_TRAIL_DETACH_CELLS; c += 1) {
      addCell(c, row);
      detachedTrailCells.add(cellKey(c, row));
    }
    for (let c = max + GLITCH_TRAIL_DETACH_CELLS + 1; c <= max + rightRun + GLITCH_TRAIL_DETACH_CELLS; c += 1) {
      addCell(c, row);
      detachedTrailCells.add(cellKey(c, row));
    }
  }
  return detachedTrailCells;
}

export function computeDepthToNearestUnlit(lit: Set<string>): Map<string, number> {
  const depth = new Map<string, number>();
  for (const key of lit) {
    const [col, row] = parseCellKey(key);
    const isBoundary = NEIGHBOUR_OFFSETS.some(([dc, dr]) => !lit.has(cellKey(col + dc, row + dr)));
    depth.set(key, isBoundary ? BOUNDARY_DEPTH : DEPTH_UNREACHED);
  }
  for (let pass = 0; pass < MAX_DEPTH_RELAXATION_PASSES; pass += 1) {
    let changed = false;
    for (const [key, d] of depth) {
      const [col, row] = parseCellKey(key);
      for (const [dc, dr] of NEIGHBOUR_OFFSETS) {
        const nk = cellKey(col + dc, row + dr);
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

export function trailLightness(hashValue: number): number {
  return Math.round(TRAIL_LIGHTNESS_BASE + hashValue * TRAIL_LIGHTNESS_HASH_SPREAD);
}

export function depthLightness(depth: number, hashValue: number): number {
  if (depth >= SECOND_DEPTH && hashValue > CORE_HIGHLIGHT_HASH_THRESHOLD) return CORE_HIGHLIGHT_LIGHTNESS;
  if (depth <= BOUNDARY_DEPTH) {
    return Math.round(BOUNDARY_LIGHTNESS_BASE + hashValue * BOUNDARY_LIGHTNESS_HASH_SPREAD);
  }
  if (depth === SECOND_DEPTH) {
    return Math.round(SECOND_DEPTH_LIGHTNESS_BASE + hashValue * SECOND_DEPTH_LIGHTNESS_HASH_SPREAD);
  }
  return Math.round(CORE_LIGHTNESS_BASE + hashValue * CORE_LIGHTNESS_HASH_SPREAD);
}

export function gradeCells(lit: Set<string>, gridW: number, gridH: number): MmCell[] {
  const graded = new Set<string>();
  for (const key of shiftGlitchRows(lit, gridW)) graded.add(key);
  const addCell = (col: number, row: number) => {
    if (col >= 0 && col < gridW && row >= 0 && row < gridH) graded.add(cellKey(col, row));
  };
  const detachedTrailCells = addDetachedGlitchTrails(graded, addCell);
  const depth = computeDepthToNearestUnlit(graded);
  return [...graded]
    .map((key) => {
      const [col, row] = parseCellKey(key);
      const h = hash(col, row);
      if (detachedTrailCells.has(key)) {
        return { col, row, light: trailLightness(h) };
      }
      return { col, row, light: depthLightness(depth.get(key) ?? BOUNDARY_DEPTH, h) };
    })
    .sort((a, b) => a.row - b.row || a.col - b.col);
}
