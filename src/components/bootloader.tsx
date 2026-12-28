"use client";

import { useEffect, useRef, useState } from "react";
import { MmLogo } from "@/components/mm-logo";

const BOOT_LINES = [
  "$ mm --boot",
  "loading skills: c++ bazel grpc protobuf … ok",
  "ready.",
] as const;
const PIXEL_COLS = 40;
const PIXEL_ROWS = 4;
const AUTO_ENTER_MS = 1000;

// Accelerating tick ladder (ms from mount), one column per tick: ignition
// 110 ms, build 84 ms, surge 65 ms, burst 52 ms, with 150 ms breaths at
// the 20% and 55% milestones. Total fill: ~3,189 ms. Lines appear at the
// milestones (col 1, col 9, col 23). Shape follows
// docs/superpowers/research/2026-12-28-satisfying-progress-animation.md,
// scaled slower so the boot can actually be read.
const TICK_SCHEDULE: number[] = (() => {
  const times: number[] = [0];
  let t = 0;
  for (let i = 0; i < 7; i++) {
    t += 110;
    times.push(t);
  }
  t += 150;
  times.push(t);
  for (let i = 0; i < 13; i++) {
    t += 84;
    times.push(t);
  }
  t += 150;
  times.push(t);
  for (let i = 0; i < 11; i++) {
    t += 65;
    times.push(t);
  }
  for (let i = 0; i < 6; i++) {
    t += 52;
    times.push(t);
  }
  return times;
})();

export function Bootloader({ onEnter }: { onEnter: () => void }) {
  const [columnsFilled, setColumnsFilled] = useState(0);
  const [showEnter, setShowEnter] = useState(false);
  const enteredRef = useRef(false);
  const onEnterRef = useRef(onEnter);
  const enterRef = useRef<() => void>(() => {});
  const enterButtonRef = useRef<HTMLButtonElement>(null);
  const linesShown = columnsFilled >= 23 ? 3 : columnsFilled >= 9 ? 2 : columnsFilled >= 1 ? 1 : 0;

  useEffect(() => {
    onEnterRef.current = onEnter;
  }, [onEnter]);

  useEffect(() => {
    if (showEnter) {
      enterButtonRef.current?.focus({ preventScroll: true });
    }
  }, [showEnter]);

  useEffect(() => {
    let frame: number | undefined;
    let autoEnter: ReturnType<typeof setTimeout> | undefined;
    let startTime: number | undefined;

    const clearAutoEnter = () => {
      if (autoEnter !== undefined) {
        clearTimeout(autoEnter);
        autoEnter = undefined;
      }
    };

    const enter = () => {
      if (enteredRef.current) return;
      enteredRef.current = true;
      if (frame !== undefined) {
        cancelAnimationFrame(frame);
      }
      clearAutoEnter();
      window.removeEventListener("keydown", handleKeyDown);
      onEnterRef.current();
    };

    const handleKeyDown = () => {
      enter();
    };

    const scheduleAutoEnter = () => {
      clearAutoEnter();
      autoEnter = setTimeout(enter, AUTO_ENTER_MS);
    };

    enterRef.current = enter;

    window.addEventListener("keydown", handleKeyDown);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const reduced = setTimeout(() => {
        setColumnsFilled(PIXEL_COLS);
        setShowEnter(true);
        scheduleAutoEnter();
      }, 0);
      return () => {
        clearTimeout(reduced);
        clearAutoEnter();
        window.removeEventListener("keydown", handleKeyDown);
      };
    } else {
      const tick = (now: number) => {
        if (startTime === undefined) startTime = now;
        const elapsed = now - startTime;
        let filled = 0;
        while (filled < TICK_SCHEDULE.length && TICK_SCHEDULE[filled] <= elapsed) {
          filled += 1;
        }
        if (filled > 0) setColumnsFilled(filled);
        if (filled >= PIXEL_COLS) {
          setShowEnter(true);
          scheduleAutoEnter();
          return;
        }
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }

    return () => {
      if (frame !== undefined) {
        cancelAnimationFrame(frame);
      }
      clearAutoEnter();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="MARCELO_OS bootloader"
      onClick={() => enterRef.current()}
      className="mono fixed inset-0 z-50 flex items-center justify-center bg-[hsl(30_30%_5%)] p-4 text-[hsl(38_100%_62%)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "repeating-linear-gradient(to bottom, hsl(38 100% 62% / 0.05) 0 1px, transparent 1px 3px)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 55%, hsl(30 30% 2% / 0.75) 100%)",
        }}
      />
      <div className="relative flex w-full max-w-xl flex-col items-center gap-6 border border-[hsl(38_100%_62%/0.3)] bg-[hsl(30_30%_4%/0.94)] px-6 py-10 shadow-[inset_0_0_60px_hsl(38_100%_62%/0.06),0_0_40px_hsl(30_30%_2%/0.8)] sm:px-10">
        <div className="relative">
          <MmLogo animated className="h-auto w-[min(78vw,460px)]" />
          <div aria-hidden="true" className="pointer-events-none absolute left-0 top-0">
            <MmLogo animated className="mm-glitch-slice h-auto w-[min(78vw,460px)]" />
          </div>
        </div>
        <div className="flex min-h-[5rem] w-full flex-col gap-1 text-left text-sm leading-6">
          {BOOT_LINES.slice(0, linesShown).map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <div
          aria-hidden="true"
          className="grid w-full gap-[2px]"
          style={{ gridTemplateColumns: `repeat(${PIXEL_COLS}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: PIXEL_ROWS * PIXEL_COLS }, (_, index) => {
            const col = index % PIXEL_COLS;
            const filled = col < columnsFilled;
            const leading =
              filled && col === columnsFilled - 1 && columnsFilled < PIXEL_COLS;
            return (
              <div
                key={index}
                className={
                  "aspect-square rounded-none border " +
                  (filled
                    ? "border-[hsl(38_100%_62%/0.9)] bg-[hsl(38_100%_62%)]"
                    : "border-[hsl(38_100%_62%/0.18)] bg-[hsl(38_100%_62%/0.04)]") +
                  (leading ? " mm-pixel-leading" : "")
                }
              />
            );
          })}
        </div>
        {showEnter ? (
          <button
            ref={enterButtonRef}
            type="button"
            aria-label="Enter portfolio"
            onClick={() => enterRef.current()}
            className="min-h-[44px] border border-[hsl(38_100%_62%/0.6)] px-6 text-sm tracking-wide text-[hsl(38_100%_62%)] transition-[background-color,transform] duration-150 ease-out hover:bg-[hsl(38_100%_62%/0.12)] active:scale-[0.97]"
          >
            [ &gt; ENTER PORTFOLIO ]
          </button>
        ) : null}
        <p className="text-xs tracking-widest text-[hsl(38_22%_68%)]">
          PRESS ANY KEY OR CLICK TO ENTER
        </p>
      </div>
    </div>
  );
}
