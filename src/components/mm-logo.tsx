import { DotMatrixMark } from "@/components/dot-matrix-mark";
import { MM_GRID_H, MM_GRID_W, MM_RASTER } from "@/lib/mm-raster";

export function MmLogo({ className = "", animated = false }: { className?: string; animated?: boolean }) {
  return <DotMatrixMark cells={MM_RASTER} gridW={MM_GRID_W} gridH={MM_GRID_H} className={className} animated={animated} />;
}
