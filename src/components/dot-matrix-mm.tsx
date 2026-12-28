import { MM_COLS, MM_DOTS, MM_ROWS } from "@/lib/mm-grid";

export function DotMatrixMM({ className }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${MM_COLS + 1} ${MM_ROWS + 1}`}
      className={className}
      aria-hidden={true}
      style={{
        filter: "drop-shadow(0 0 3px hsl(38 100% 62% / 0.55))",
      }}
    >
      {MM_DOTS.map((dot, index) => (
        <circle
          key={`${dot.col},${dot.row}`}
          cx={dot.col + 0.5}
          cy={dot.row + 0.5}
          r={0.38}
          fill="hsl(38 100% 62%)"
          className="mm-dot"
          style={{ animationDelay: `${Math.min(index * 18, 380)}ms` }}
        />
      ))}
    </svg>
  );
}
