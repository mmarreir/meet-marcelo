import type { MmCell } from "@/lib/raster";

export function DotMatrixMark({
  cells,
  gridW,
  gridH,
  className = "",
  animated = false,
}: {
  cells: MmCell[];
  gridW: number;
  gridH: number;
  className?: string;
  animated?: boolean;
}) {
  return (
    <svg
      viewBox={`0 0 ${gridW} ${gridH}`}
      className={className}
      aria-hidden="true"
      style={{
        filter:
          "drop-shadow(0 0 2px hsl(40 100% 62% / 0.9)) drop-shadow(0 0 8px hsl(34 100% 52% / 0.6)) drop-shadow(0 0 22px hsl(30 100% 45% / 0.38)) drop-shadow(0 0 56px hsl(28 100% 42% / 0.32)) drop-shadow(0 0 140px hsl(27 100% 40% / 0.3)) drop-shadow(0 0 260px hsl(27 100% 38% / 0.18))",
      }}
    >
      {cells.map((cell) => (
        <rect
          key={`${cell.col},${cell.row}`}
          x={cell.col + 0.06}
          y={cell.row + 0.06}
          width={0.88}
          height={0.88}
          fill={`hsl(38 100% ${cell.light}%)`}
          className={animated ? "mm-cell" : undefined}
          style={animated ? { animationDelay: `${cell.row * 45}ms` } : undefined}
        />
      ))}
    </svg>
  );
}
