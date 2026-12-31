"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { MmLogo } from "@/components/mm-logo";
import { TabIcon } from "@/components/tab-icon";
import { TAB_ICON_RASTERS } from "@/lib/icon-rasters";

const GLYPHS = "0123456789abcdef<>/{}$#";
const GLYPH_COUNT = 150;
const MAX_DPR = 1.5;
const RIGHT_HALF_START = 0.5;

type Glyph = {
  x: number;
  y: number;
  speed: number;
  size: number;
  char: string;
  opacity: number;
};

function randomGlyph(width: number, height: number, fromTop: boolean): Glyph {
  return {
    x: width * RIGHT_HALF_START + Math.random() * Math.max(1, width * (1 - RIGHT_HALF_START) - 16),
    y: fromTop ? Math.random() * -height : Math.random() * height,
    speed: 12 + Math.random() * 36,
    size: 12 + Math.random() * 6,
    char: GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
    opacity: 0.15 + Math.random() * 0.35,
  };
}

function seedGlyphs(width: number, height: number): Glyph[] {
  return Array.from({ length: GLYPH_COUNT }, () => randomGlyph(width, height, true));
}

function drawGlyphs(ctx: CanvasRenderingContext2D, glyphs: Glyph[]) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  for (const glyph of glyphs) {
    ctx.font = `${glyph.size}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
    ctx.fillStyle = `hsl(38 100% 62% / ${glyph.opacity})`;
    ctx.fillText(glyph.char, glyph.x, glyph.y);
  }
}

export function PhosphorBackground({
  active,
  tab,
}: {
  active: boolean;
  tab: "summary" | "experience" | "education" | "certs" | "projects";
}) {
  const gridRef = useRef<HTMLDivElement>(null);
  const rainRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let glyphs: Glyph[] = [];
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      glyphs = seedGlyphs(canvas.clientWidth, canvas.clientHeight);
    };
    resize();

    if (reduced) {
      drawGlyphs(ctx, glyphs);
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    let running = !document.hidden;

    const frame = (now: number) => {
      const delta = Math.min(64, now - lastTime) / 1000;
      lastTime = now;
      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      for (const glyph of glyphs) {
        glyph.y += glyph.speed * delta;
        if (glyph.y - glyph.size > canvas.clientHeight) {
          Object.assign(glyph, randomGlyph(canvas.clientWidth, canvas.clientHeight, true));
          glyph.y = -glyph.size;
        }
        ctx.font = `${glyph.size}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
        ctx.fillStyle = `hsl(38 100% 62% / ${glyph.opacity})`;
        ctx.fillText(glyph.char, glyph.x, glyph.y);
      }
      rafId = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running || document.hidden) return;
      running = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(rafId);
    };
    const onVisibilityChange = () => {
      if (document.hidden) stop();
      else start();
    };
    if (!document.hidden) {
      rafId = requestAnimationFrame(frame);
      running = true;
    }
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("resize", resize);

    let quickTos: Array<ReturnType<typeof gsap.quickTo>> = [];
    const callQuickTo = (tween: ReturnType<typeof gsap.quickTo>, value: number) => {
      (tween as unknown as (v: number) => void)(value);
    };
    const onPointerMove = (event: PointerEvent) => {
      const nx = event.clientX / window.innerWidth - 0.5;
      const ny = event.clientY / window.innerHeight - 0.5;
      callQuickTo(quickTos[0], nx * 16);
      callQuickTo(quickTos[1], ny * 12);
      callQuickTo(quickTos[2], -nx * 24);
      callQuickTo(quickTos[3], -ny * 18);
      callQuickTo(quickTos[4], nx * 36);
      callQuickTo(quickTos[5], ny * 24);
    };

    const parallaxTargets: HTMLElement[] = [];
    if (window.matchMedia("(pointer: fine)").matches && gridRef.current && rainRef.current && markRef.current) {
      const grid = gridRef.current;
      const rain = rainRef.current;
      const mark = markRef.current;
      parallaxTargets.push(grid, rain, mark);
      quickTos = [
        gsap.quickTo(grid, "x", { duration: 0.8, ease: "power2.out" }),
        gsap.quickTo(grid, "y", { duration: 0.8, ease: "power2.out" }),
        gsap.quickTo(rain, "x", { duration: 0.7, ease: "power2.out" }),
        gsap.quickTo(rain, "y", { duration: 0.7, ease: "power2.out" }),
        gsap.quickTo(mark, "x", { duration: 0.6, ease: "power2.out" }),
        gsap.quickTo(mark, "y", { duration: 0.6, ease: "power2.out" }),
      ];
      window.addEventListener("pointermove", onPointerMove);
    }

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      if (parallaxTargets.length > 0) {
        gsap.killTweensOf(parallaxTargets);
      }
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div ref={gridRef} className="dot-grid" />
      <div ref={rainRef} className="absolute inset-0">
        <canvas ref={canvasRef} className="h-full w-full" />
      </div>
      <div
        ref={markRef}
        className="absolute inset-0 flex items-center justify-end pr-4 sm:pr-10"
        style={{ filter: "brightness(1.15) saturate(1.1)" }}
      >
        <style>{`
          @keyframes phosphor-mark-in {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          .phosphor-mark-in {
            animation: phosphor-mark-in 300ms ease-out both;
          }
          @media (prefers-reduced-motion: reduce) {
            .phosphor-mark-in {
              animation: none;
            }
          }
        `}</style>
        <div key={tab} className="phosphor-mark-in">
          {tab === "summary" ? (
            <MmLogo className="h-auto w-[min(60vw,500px)] opacity-40" />
          ) : (
            <TabIcon
              raster={TAB_ICON_RASTERS[tab]}
              className="h-auto w-[min(60vw,500px)] opacity-40"
            />
          )}
        </div>
      </div>
    </div>
  );
}
