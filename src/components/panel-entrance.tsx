"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { animateDetailsToggle, staggerChildren } from "@/lib/animate";

export function PanelEntrance({ children }: { children: ReactNode }) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const root = (wrap.firstElementChild as HTMLElement | null) ?? wrap;
    const tween = staggerChildren(root);

    const onToggle = (event: Event) => {
      const target = event.target;
      if (target instanceof HTMLDetailsElement) {
        animateDetailsToggle(target);
      }
    };
    const disclosures = Array.from(wrap.querySelectorAll("details"));
    disclosures.forEach((details) => details.addEventListener("toggle", onToggle));

    return () => {
      tween?.kill();
      disclosures.forEach((details) => details.removeEventListener("toggle", onToggle));
    };
  }, []);

  return <div ref={wrapRef}>{children}</div>;
}
