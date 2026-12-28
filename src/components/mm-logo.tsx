import { MM_GRID_H, MM_GRID_W, MM_RASTER } from "@/lib/mm-raster";

export function MmLogo({ className = "", animated = false }: { className?: string; animated?: boolean }) {
  return (
    <svg
      viewBox={`0 0 ${MM_GRID_W} ${MM_GRID_H}`}
      className={className}
      aria-hidden="true"
      style={{
        filter:
          "drop-shadow(0 0 3px hsl(40 100% 62% / 0.95)) drop-shadow(0 0 10px hsl(34 100% 52% / 0.75)) drop-shadow(0 0 28px hsl(30 100% 45% / 0.5)) drop-shadow(0 0 64px hsl(28 100% 42% / 0.32))",
      }}
    >
      {MM_RASTER.map((cell, index) => (
        <rect
          key={`${cell.col},${cell.row}`}
          x={cell.col + 0.04}
          y={cell.row + 0.04}
          width={0.92}
          height={0.92}
          fill={`hsl(38 100% ${cell.light}%)`}
          className={animated ? "mm-cell" : undefined}
          style={animated ? { animationDelay: `${Math.min(index * 3, 450)}ms` } : undefined}
        />
      ))}
    </svg>
  );
}
