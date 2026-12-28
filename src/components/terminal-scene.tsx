"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function TerminalScene({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]", root).forEach((el) => {
        gsap.fromTo(
          el,
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.26,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
              once: true,
            },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]", root).forEach((el) => {
        const parsed = parseFloat(el.dataset.parallaxSpeed ?? "0.3");
        const speed = Number.isFinite(parsed) ? parsed : 0.3;
        gsap.to(el, {
          yPercent: speed * -10,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      if (!window.matchMedia("(pointer: fine)").matches) return;

      const glow = root.querySelector<HTMLElement>("[data-pointer-glow]");
      if (!glow) return;

      gsap.set(glow, { "--mx": "50%", "--my": "40%" });
      if (window.getComputedStyle(glow).backgroundImage === "none") {
        gsap.set(glow, {
          background:
            "radial-gradient(520px circle at var(--mx) var(--my), hsl(38 100% 62% / 0.12), transparent 48%)",
        });
      }

      const position = { x: 50, y: 40 };
      const applyPosition = () => {
        gsap.set(glow, {
          "--mx": `${position.x.toFixed(2)}%`,
          "--my": `${position.y.toFixed(2)}%`,
        });
      };
      const xTo = gsap.quickTo(position, "x", {
        duration: 0.4,
        ease: "power2.out",
        onUpdate: applyPosition,
      });
      const yTo = gsap.quickTo(position, "y", {
        duration: 0.4,
        ease: "power2.out",
        onUpdate: applyPosition,
      });

      const onPointerMove = (event: PointerEvent) => {
        const rect = root.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        xTo(Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100)));
        yTo(Math.min(100, Math.max(0, ((event.clientY - rect.top) / rect.height) * 100)));
      };

      root.addEventListener("pointermove", onPointerMove);

      return () => {
        root.removeEventListener("pointermove", onPointerMove);
        xTo.tween.kill();
        yTo.tween.kill();
      };
    });

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <div ref={rootRef} className="relative">
      {children}
    </div>
  );
}
