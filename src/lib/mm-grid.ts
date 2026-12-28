// Derived from the user-supplied amber dot-matrix MM reference. Not a raster trace.

const M_BITMAP = [
  "10001",
  "11011",
  "10101",
  "10001",
  "10001",
  "10001",
  "10001",
] as const;

const seen = new Set<string>();
const dots: Array<{ col: number; row: number }> = [];

function addM(offsetCol: number, offsetRow: number) {
  M_BITMAP.forEach((line, row) => {
    const shear = Math.round(((6 - row) * 2) / 6);
    line.split("").forEach((cell, col) => {
      if (cell !== "1") return;
      const dotCol = offsetCol + col + shear;
      const dotRow = offsetRow + row;
      const key = `${dotCol},${dotRow}`;
      if (seen.has(key)) return;
      seen.add(key);
      dots.push({ col: dotCol, row: dotRow });
    });
  });
}

addM(0, 0);
addM(6, 2);

dots.sort((a, b) => a.row - b.row || a.col - b.col);

export const MM_DOTS: ReadonlyArray<{ col: number; row: number }> = dots;

export const MM_COLS = Math.max(...MM_DOTS.map((dot) => dot.col)) + 1;
export const MM_ROWS = Math.max(...MM_DOTS.map((dot) => dot.row)) + 1;
