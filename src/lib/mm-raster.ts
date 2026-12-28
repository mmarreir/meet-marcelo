// Bold dot-matrix MM raster, generated from thick-stroke geometry.
// Two solid italic M's, second overlapping the first, on a square-pixel grid.

export type MmCell = { col: number; row: number; light: number };

const M_W = 19;
const M_H = 25;
const HALF_WIDTH = 2.7;
const SHEAR = 0.16;
const GRID_W = 46;
const GRID_H = 30;

const SEGMENTS: ReadonlyArray<[[number, number], [number, number]]> = [
  [[1.5, 0], [1.5, 24]],
  [[17.5, 0], [17.5, 24]],
  [[1.5, 0], [9.5, 13]],
  [[17.5, 0], [9.5, 13]],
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
  return SEGMENTS.some(([a, b]) => distToSegment(localX, localY, a, b) <= HALF_WIDTH);
}

function hash(col: number, row: number): number {
  const value = Math.sin(col * 127.1 + row * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

const lit = new Set<string>();
const addCell = (col: number, row: number) => {
  if (col >= 0 && col < GRID_W && row >= 0 && row < GRID_H) lit.add(`${col},${row}`);
};

for (const [offsetCol, offsetRow] of [[2, 1], [20, 9]] as const) {
  for (let row = 0; row < M_H; row += 1) {
    const shear = (M_H - 1 - row) * SHEAR;
    for (let col = 0; col < M_W; col += 1) {
      if (isMLit(col + 0.5, row + 0.5)) addCell(offsetCol + col + Math.round(shear), offsetRow + row);
    }
  }
}

// Glitch: shift two full rows by one cell, then add dim trail pixels
// extending horizontally beyond the lit runs.
const shiftedRows = new Set([9, 18]);
const shifted = new Set<string>();
for (const key of lit) {
  const [col, row] = key.split(",").map(Number);
  shifted.add(shiftedRows.has(row) ? `${col + 1},${row}` : key);
}
lit.clear();
for (const key of shifted) lit.add(key);

for (const row of [3, 6, 9, 12, 15, 18, 21, 24, 27]) {
  const cols = [...lit]
    .map((key) => key.split(",").map(Number))
    .filter(([, r]) => r === row)
    .map(([c]) => c);
  if (cols.length === 0) continue;
  const min = Math.min(...cols);
  const max = Math.max(...cols);
  const leftRun = 2 + Math.floor(hash(row, 7) * 5);
  const rightRun = 2 + Math.floor(hash(row, 13) * 5);
  for (let c = min - leftRun; c < min; c += 1) if (hash(c, row) > 0.25) addCell(c, row);
  for (let c = max + 1; c <= max + rightRun; c += 1) if (hash(c, row) > 0.25) addCell(c, row);
}

export const MM_GRID_W = GRID_W;
export const MM_GRID_H = GRID_H;

export const MM_RASTER: MmCell[] = [...lit]
  .map((key) => {
    const [col, row] = key.split(",").map(Number);
    const neighbors = [
      [col - 1, row],
      [col + 1, row],
      [col, row - 1],
      [col, row + 1],
    ];
    const isEdge = neighbors.some(([c, r]) => !lit.has(`${c},${r}`));
    const h = hash(col, row);
    let light = 58 + h * 18;
    if (isEdge) light -= 12;
    if (h > 0.93) light = 86;
    return { col, row, light: Math.round(light) };
  })
  .sort((a, b) => a.row - b.row || a.col - b.col);
