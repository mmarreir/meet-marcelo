import { ImageResponse } from "next/og";
import { MM_GRID_H, MM_GRID_W, MM_RASTER } from "@/lib/mm-raster";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

const CELL = new Map(MM_RASTER.map((cell) => [`${cell.col},${cell.row}`, cell.light]));
const DOT_SIZE = 3;

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0a0705",
          borderRadius: 40,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          {Array.from({ length: MM_GRID_H }, (_, row) => (
            <div key={row} style={{ display: "flex" }}>
              {Array.from({ length: MM_GRID_W }, (_, col) => {
                const light = CELL.get(`${col},${row}`);
                return (
                  <div
                    key={col}
                    style={{
                      width: DOT_SIZE,
                      height: DOT_SIZE,
                      backgroundColor: light ? `hsl(38 100% ${light}%)` : "transparent",
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
