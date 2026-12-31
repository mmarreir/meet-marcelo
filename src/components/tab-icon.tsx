import { DotMatrixMark } from "@/components/dot-matrix-mark";
import type { TabIconRaster } from "@/lib/icon-rasters";

export function TabIcon({ raster, className = "" }: { raster: TabIconRaster; className?: string }) {
  return <DotMatrixMark cells={raster.cells} gridW={raster.gridW} gridH={raster.gridH} className={className} />;
}
