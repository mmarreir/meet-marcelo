"use client";

import { useEffect, useRef, useState } from "react";
import { MmLogo } from "@/components/mm-logo";

const BOOT_LINES = [
  "$ npm run dev",
  "loading skills: c++ bazel grpc protobuf … ok",
  "loading experience: alten · asml · tlantic … ok",
  "loading education: university of minho … ok",
  "loading ask: qwen3-0.6b, local … ok",
  "loading projects: layer-rate nofussqr torrid … ok",
  "ready.",
] as const;
const PIXEL_COLS = 40;
const PIXEL_ROWS = 4;
const AUTO_ENTER_MS = 5000;
const LINE_PAUSE_MS = 220;
const LETTER_DELAY_MS = 20;
const SPACE_DELAY_MS = 12;
const PUNCTUATION_DELAY_MS = 160;
const MIDDLE_DOT_DELAY_MS = 60;
const COLON_DELAY_MS = 40;

function charDelayMs(char: string): number {
  if (char === " ") return SPACE_DELAY_MS;
  if (char === "." || char === "…") return PUNCTUATION_DELAY_MS;
  if (char === "·") return MIDDLE_DOT_DELAY_MS;
  if (char === ":") return COLON_DELAY_MS;
  return LETTER_DELAY_MS;
}

function buildCharAppearTimesMs(): number[] {
  const appearTimesMs: number[] = [];
  let elapsedMs = 0;
  BOOT_LINES.forEach((line, lineIndex) => {
    if (lineIndex > 0) elapsedMs += LINE_PAUSE_MS;
    for (const char of line) {
      elapsedMs += charDelayMs(char);
      appearTimesMs.push(elapsedMs);
    }
  });
  return appearTimesMs;
}

const CHAR_APPEAR_TIMES_MS = buildCharAppearTimesMs();

export function Bootloader({ onEnter }: { onEnter: () => void }) {
  const [typedCount, setTypedCount] = useState(0);
  const [showEnter, setShowEnter] = useState(false);
  const enteredRef = useRef(false);
  const onEnterRef = useRef(onEnter);
  const enterRef = useRef<() => void>(() => {});
  const enterButtonRef = useRef<HTMLButtonElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const typedFraction = typedCount / CHAR_APPEAR_TIMES_MS.length;
  const filledPixelColumns =
    typedCount >= CHAR_APPEAR_TIMES_MS.length ? PIXEL_COLS : Math.floor(typedFraction * PIXEL_COLS);

  useEffect(() => {
    onEnterRef.current = onEnter;
  }, [onEnter]);

  useEffect(() => {
    if (showEnter) {
      enterButtonRef.current?.focus({ preventScroll: true });
    }
  }, [showEnter]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [typedCount]);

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
        setTypedCount(CHAR_APPEAR_TIMES_MS.length);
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
        let typed = 0;
        while (typed < CHAR_APPEAR_TIMES_MS.length && CHAR_APPEAR_TIMES_MS[typed] <= elapsed) {
          typed += 1;
        }
        if (typed > 0) setTypedCount(typed);
        if (typed >= CHAR_APPEAR_TIMES_MS.length) {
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
        <div
          ref={scrollContainerRef}
          className="flex h-[6.75rem] w-full flex-col gap-1 overflow-hidden text-left text-sm leading-6"
        >
          <span className="sr-only">{BOOT_LINES.join("\n")}</span>
          {BOOT_LINES.reduce<{ offset: number; nodes: React.ReactNode[] }>(
            (acc, line) => {
              const visible = Math.max(0, Math.min(line.length, typedCount - acc.offset));
              const nodes =
                visible === 0
                  ? acc.nodes
                  : [...acc.nodes, <p key={line} aria-hidden="true" className="shrink-0">{line.slice(0, visible)}</p>];
              return { offset: acc.offset + line.length, nodes };
            },
            { offset: 0, nodes: [] },
          ).nodes}
        </div>
        <div
          aria-hidden="true"
          className="grid w-full gap-[2px]"
          style={{ gridTemplateColumns: `repeat(${PIXEL_COLS}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: PIXEL_ROWS * PIXEL_COLS }, (_, index) => {
            const col = index % PIXEL_COLS;
            const filled = col < filledPixelColumns;
            const leading =
              filled && col === filledPixelColumns - 1 && filledPixelColumns < PIXEL_COLS;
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
