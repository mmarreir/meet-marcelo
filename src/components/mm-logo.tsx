import { MM_GRID_H, MM_GRID_W, MM_RASTER } from "@/lib/mm-raster";

export function MmLogo({ className = "", animated = false }: { className?: string; animated?: boolean }) {
  return (
    <svg
      viewBox={`0 0 ${MM_GRID_W} ${MM_GRID_H}`}
      className={className}
      aria-hidden="true"
      style={{
        filter:
          "drop-shadow(0 0 4px hsl(32 100% 50% / 0.9)) drop-shadow(0 0 14px hsl(30 100% 45% / 0.55)) drop-shadow(0 0 32px hsl(28 100% 42% / 0.35))",
      }}
    >
      {MM_RASTER.map((cell, index) => (
        <rect
          key={`${cell.col},${cell.row}`}
          x={cell.col + 0.06}
          y={cell.row + 0.06}
          width={0.88}
          height={0.88}
          fill={`hsl(38 100% ${cell.light}%)`}
          className={animated ? "mm-cell" : undefined}
          style={animated ? { animationDelay: `${Math.min(index * 3, 450)}ms` } : undefined}
        />
      ))}
    </svg>
  );
}
