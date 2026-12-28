import { ImageResponse } from "next/og";
import { MM_COLS, MM_DOTS, MM_ROWS } from "@/lib/mm-grid";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

const DOT_SET = new Set(MM_DOTS.map((dot) => `${dot.col},${dot.row}`));
const DOT_SIZE = 10;
const GAP = 3;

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
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: GAP,
          }}
        >
          {Array.from({ length: MM_ROWS }, (_, row) => (
            <div key={row} style={{ display: "flex", gap: GAP }}>
              {Array.from({ length: MM_COLS }, (_, col) => {
                const filled = DOT_SET.has(`${col},${row}`);
                return (
                  <div
                    key={col}
                    style={{
                      width: DOT_SIZE,
                      height: DOT_SIZE,
                      borderRadius: "50%",
                      backgroundColor: filled
                        ? "hsl(38 100% 62%)"
                        : "transparent",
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
