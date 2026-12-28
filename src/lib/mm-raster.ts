// Bold dot-matrix MM raster, generated from thick-stroke geometry.
// Two solid italic M's, second overlapping the first, on a square-pixel grid.

export type MmCell = { col: number; row: number; light: number };

const M_W = 24;
const M_H = 32;
const STEM_HALF_WIDTH = 4.4;
const DIAGONAL_HALF_WIDTH = 4.0;
const SHEAR = 0.26;
const GRID_W = 64;
const GRID_H = 46;

const SEGMENTS: ReadonlyArray<{ a: [number, number]; b: [number, number]; halfWidth: number }> = [
  { a: [2, 0], b: [2, 31], halfWidth: STEM_HALF_WIDTH },
  { a: [21.5, 0], b: [21.5, 31], halfWidth: STEM_HALF_WIDTH },
  { a: [2, 0], b: [12, 15], halfWidth: DIAGONAL_HALF_WIDTH },
  { a: [21.5, 0], b: [12, 15], halfWidth: DIAGONAL_HALF_WIDTH },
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

function isMLit(localX: number, localY: number): boolean {
  return SEGMENTS.some(({ a, b, halfWidth }) => distToSegment(localX, localY, a, b) <= halfWidth);
}

function hash(col: number, row: number): number {
  const value = Math.sin(col * 127.1 + row * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

const lit = new Set<string>();
const addCell = (col: number, row: number) => {
  if (col >= 0 && col < GRID_W && row >= 0 && row < GRID_H) lit.add(`${col},${row}`);
};

for (const [offsetCol, offsetRow] of [[2, 1], [22, 11]] as const) {
  for (let row = 0; row < M_H; row += 1) {
    const shear = (M_H - 1 - row) * SHEAR;
    for (let col = 0; col < M_W; col += 1) {
      if (isMLit(col + 0.5, row + 0.5)) addCell(offsetCol + col + Math.round(shear), offsetRow + row);
    }
  }
}

// Glitch: shift two full rows by one cell, then add dim trail pixels
// extending horizontally beyond the lit runs, detached by one cell.
const shiftedRows = new Set([13, 26]);
const shifted = new Set<string>();
for (const key of lit) {
  const [col, row] = key.split(",").map(Number);
  shifted.add(shiftedRows.has(row) ? `${col + 1},${row}` : key);
}
lit.clear();
for (const key of shifted) lit.add(key);

const trails = new Set<string>();
for (const row of [2, 6, 9, 13, 16, 20, 23, 27, 30, 34, 38, 42]) {
  const cols = [...lit]
    .map((key) => key.split(",").map(Number))
    .filter(([, r]) => r === row)
    .map(([c]) => c);
  if (cols.length === 0) continue;
  const min = Math.min(...cols);
  const max = Math.max(...cols);
  const leftRun = 3 + Math.floor(hash(row, 7) * 5);
  const rightRun = 3 + Math.floor(hash(row, 13) * 5);
  for (let c = min - leftRun - 1; c < min - 1; c += 1) {
    addCell(c, row);
    trails.add(`${c},${row}`);
  }
  for (let c = max + 2; c <= max + rightRun + 1; c += 1) {
    addCell(c, row);
    trails.add(`${c},${row}`);
  }
}

export const MM_GRID_W = GRID_W;
export const MM_GRID_H = GRID_H;

// Distance (in cells) from each lit cell to the nearest unlit cell:
// seed boundary cells at depth 1, then relax inward.
const depth = new Map<string, number>();
for (const key of lit) {
  const [col, row] = key.split(",").map(Number);
  const isBoundary = [[col - 1, row], [col + 1, row], [col, row - 1], [col, row + 1]].some(
    ([c, r]) => !lit.has(`${c},${r}`),
  );
  depth.set(key, isBoundary ? 1 : Number.POSITIVE_INFINITY);
}
for (let pass = 0; pass < 8; pass += 1) {
  let changed = false;
  for (const [key, d] of depth) {
    const [col, row] = key.split(",").map(Number);
    for (const [c, r] of [[col - 1, row], [col + 1, row], [col, row - 1], [col, row + 1]]) {
      const nk = `${c},${r}`;
      const nd = depth.get(nk);
      if (nd !== undefined && nd > d + 1) {
        depth.set(nk, d + 1);
        changed = true;
      }
    }
  }
  if (!changed) break;
}

export const MM_RASTER: MmCell[] = [...lit]
  .map((key) => {
    const [col, row] = key.split(",").map(Number);
    const h = hash(col, row);
    if (trails.has(key)) {
      return { col, row, light: Math.round(26 + h * 10) };
    }
    // Grade by depth: boundary dark orange, majority mid-amber, cores yellow-white.
    const d = depth.get(key) ?? 1;
    let light = d <= 1 ? 38 + h * 6 : d === 2 ? 52 + h * 6 : 62 + h * 5;
    if (d >= 2 && h > 0.95) light = 84;
    return { col, row, light: Math.round(light) };
  })
  .sort((a, b) => a.row - b.row || a.col - b.col);
