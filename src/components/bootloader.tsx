"use client";

import { useEffect, useRef, useState } from "react";
import { DotMatrixMM } from "@/components/dot-matrix-mm";

const BOOT_LINES = ["INITIALIZING MARCELO_OS…", "LOADING AI_CLI_MODULES… [OK]"] as const;
const LINE_INTERVAL_MS = 160;
const AUTO_DISMISS_MS = 4000;

export function Bootloader({ onEnter }: { onEnter: () => void }) {
  const [linesShown, setLinesShown] = useState(0);
  const [showEnter, setShowEnter] = useState(false);
  const enteredRef = useRef(false);
  const onEnterRef = useRef(onEnter);
  const enterRef = useRef<() => void>(() => {});
  const enterButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    onEnterRef.current = onEnter;
  }, [onEnter]);

  useEffect(() => {
    if (showEnter) {
      enterButtonRef.current?.focus({ preventScroll: true });
    }
  }, [showEnter]);

  useEffect(() => {
    const timers: {
      interval?: ReturnType<typeof setInterval>;
      timeout?: ReturnType<typeof setTimeout>;
      reduced?: ReturnType<typeof setTimeout>;
    } = {};

    const enter = () => {
      if (enteredRef.current) return;
      enteredRef.current = true;
      if (timers.interval !== undefined) {
        clearInterval(timers.interval);
      }
      if (timers.timeout !== undefined) {
        clearTimeout(timers.timeout);
      }
      window.removeEventListener("keydown", handleKeyDown);
      onEnterRef.current();
    };

    const handleKeyDown = () => {
      enter();
    };

    enterRef.current = enter;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      timers.reduced = setTimeout(() => {
        setLinesShown(BOOT_LINES.length);
        setShowEnter(true);
      }, 0);
    } else {
      let count = 0;
      timers.interval = setInterval(() => {
        count += 1;
        setLinesShown(count);
        if (count >= BOOT_LINES.length) {
          if (timers.interval !== undefined) {
            clearInterval(timers.interval);
          }
          setShowEnter(true);
        }
      }, LINE_INTERVAL_MS);
    }

    timers.timeout = setTimeout(enter, AUTO_DISMISS_MS);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      if (timers.interval !== undefined) {
        clearInterval(timers.interval);
      }
      if (timers.timeout !== undefined) {
        clearTimeout(timers.timeout);
      }
      if (timers.reduced !== undefined) {
        clearTimeout(timers.reduced);
      }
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
      <div className="relative flex w-full max-w-xl flex-col items-center gap-6 border border-[hsl(38_100%_62%/0.35)] bg-[hsl(30_24%_9%/0.9)] px-6 py-10 shadow-[inset_0_0_60px_hsl(38_100%_62%/0.08),0_0_40px_hsl(30_30%_2%/0.8)] sm:px-10">
        <DotMatrixMM className="h-auto w-[min(72vw,420px)]" />
        <div className="flex min-h-[3.5rem] w-full flex-col gap-1 text-left text-sm leading-6">
          {BOOT_LINES.slice(0, linesShown).map((line, index) =>
            index === BOOT_LINES.length - 1 ? (
              <p key={line}>
                {line.replace(" [OK]", "")} <span className="text-green-400">[OK]</span>
              </p>
            ) : (
              <p key={line}>{line}</p>
            ),
          )}
        </div>
        {showEnter ? (
          <button
            ref={enterButtonRef}
            type="button"
            aria-label="Enter portfolio"
            onClick={() => enterRef.current()}
            className="min-h-[44px] border border-[hsl(38_100%_62%/0.6)] px-6 text-sm tracking-wide text-[hsl(38_100%_62%)] transition-colors hover:bg-[hsl(38_100%_62%/0.12)]"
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
