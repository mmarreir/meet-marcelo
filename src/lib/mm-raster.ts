import { cellKey, distToSegment, gradeCells, type MmCell } from "@/lib/raster";

export type { MmCell } from "@/lib/raster";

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

function isWithinMStroke(localX: number, localY: number): boolean {
  return SEGMENTS.some(({ a, b, halfWidth }) => distToSegment(localX, localY, a, b) <= halfWidth);
}

const lit = new Set<string>();
const addCell = (col: number, row: number) => {
  if (col >= 0 && col < GRID_W && row >= 0 && row < GRID_H) lit.add(cellKey(col, row));
};

for (const [offsetCol, offsetRow] of M_PLACEMENTS) {
  for (let row = 0; row < M_HEIGHT; row += 1) {
    const shear = (M_HEIGHT - 1 - row) * ITALIC_SHEAR;
    for (let col = 0; col < M_WIDTH; col += 1) {
      if (isWithinMStroke(col + 0.5, row + 0.5)) addCell(offsetCol + col + Math.round(shear), offsetRow + row);
    }
  }
}

export const MM_GRID_W = GRID_W;
export const MM_GRID_H = GRID_H;

export const MM_RASTER: MmCell[] = gradeCells(lit, GRID_W, GRID_H);
