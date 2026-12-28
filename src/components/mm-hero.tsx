"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { MmLogo } from "@/components/mm-logo";

export function MmHero({ active }: { active: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !active) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const xTo = gsap.quickTo(wrap, "x", { duration: 0.6, ease: "power2.out" });
    const yTo = gsap.quickTo(wrap, "y", { duration: 0.6, ease: "power2.out" });
    const onPointerMove = (event: PointerEvent) => {
      xTo(((event.clientX / window.innerWidth) - 0.5) * 36);
      yTo(((event.clientY / window.innerHeight) - 0.5) * 24);
    };
    window.addEventListener("pointermove", onPointerMove);
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [active]);

  if (!active) return null;

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 flex items-center justify-end overflow-hidden pr-4 sm:pr-10"
      style={{ filter: "brightness(1.15) saturate(1.1)" }}
    >
      <MmLogo className="h-auto w-[min(72vw,580px)] opacity-65" />
    </div>
  );
}
