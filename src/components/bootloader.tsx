"use client";

import { useEffect, useRef, useState } from "react";
import { MmLogo } from "@/components/mm-logo";

const BOOT_LINES = [
  "$ mm --boot",
  "loading skills: c++ bazel grpc protobuf … ok",
  "ready.",
] as const;
const LINE_INTERVAL_MS = 160;
const PIXEL_COLS = 40;
const PIXEL_ROWS = 4;
const AUTO_ENTER_MS = 1000;

export function Bootloader({ onEnter }: { onEnter: () => void }) {
  const [linesShown, setLinesShown] = useState(0);
  const [showEnter, setShowEnter] = useState(false);
  const enteredRef = useRef(false);
  const onEnterRef = useRef(onEnter);
  const enterRef = useRef<() => void>(() => {});
  const enterButtonRef = useRef<HTMLButtonElement>(null);
  const columnsFilled =
    linesShown >= BOOT_LINES.length
      ? PIXEL_COLS
      : Math.round((linesShown / BOOT_LINES.length) * PIXEL_COLS);

  useEffect(() => {
    onEnterRef.current = onEnter;
  }, [onEnter]);

  useEffect(() => {
    if (showEnter) {
      enterButtonRef.current?.focus({ preventScroll: true });
    }
  }, [showEnter]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    let reduced: ReturnType<typeof setTimeout> | undefined;
    let autoEnter: ReturnType<typeof setTimeout> | undefined;

    const clearAutoEnter = () => {
      if (autoEnter !== undefined) {
        clearTimeout(autoEnter);
        autoEnter = undefined;
      }
    };

    const enter = () => {
      if (enteredRef.current) return;
      enteredRef.current = true;
      if (interval !== undefined) {
        clearInterval(interval);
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

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      reduced = setTimeout(() => {
        setLinesShown(BOOT_LINES.length);
        setShowEnter(true);
        scheduleAutoEnter();
      }, 0);
    } else {
      let count = 0;
      interval = setInterval(() => {
        count += 1;
        setLinesShown(count);
        if (count >= BOOT_LINES.length) {
          if (interval !== undefined) {
            clearInterval(interval);
          }
          setShowEnter(true);
          scheduleAutoEnter();
        }
      }, LINE_INTERVAL_MS);
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      if (interval !== undefined) {
        clearInterval(interval);
      }
      if (reduced !== undefined) {
        clearTimeout(reduced);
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
