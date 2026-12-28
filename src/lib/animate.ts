import gsap from "gsap";

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function animatePanelIn(panel: HTMLElement): void {
  if (prefersReducedMotion()) {
    gsap.set(panel, { clearProps: "all" });
    return;
  }
  gsap.fromTo(
    panel,
    { opacity: 0, y: 8 },
    { opacity: 1, y: 0, duration: 0.24, ease: "power2.out", overwrite: true },
  );
}

export function animatePanelOut(panel: HTMLElement, done: () => void): void {
  if (prefersReducedMotion()) {
    gsap.set(panel, { clearProps: "all" });
    done();
    return;
  }
  gsap.to(panel, {
    opacity: 0,
    y: -8,
    duration: 0.16,
    ease: "power2.out",
    overwrite: true,
    onComplete: () => {
      gsap.set(panel, { clearProps: "all" });
      done();
    },
  });
}

export function staggerChildren(
  container: HTMLElement,
  options?: { stagger?: number; y?: number; duration?: number },
): gsap.core.Tween | null {
  const children = Array.from(container.children) as HTMLElement[];
  if (children.length === 0) return null;
  if (prefersReducedMotion()) {
    gsap.set(children, { clearProps: "all" });
    return null;
  }
  return gsap.fromTo(
    children,
    { opacity: 0, y: options?.y ?? 10 },
    {
      opacity: 1,
      y: 0,
      duration: options?.duration ?? 0.24,
      stagger: options?.stagger ?? 0.03,
      ease: "power2.out",
      overwrite: true,
    },
  );
}

export function animateTabIndicator(indicator: HTMLElement, target: HTMLElement): void {
  if (prefersReducedMotion()) {
    gsap.set(indicator, { x: target.offsetLeft, width: target.offsetWidth });
    return;
  }
  gsap.set(indicator, { width: target.offsetWidth });
  gsap.to(indicator, {
    x: target.offsetLeft,
    duration: 0.24,
    ease: "power2.out",
    overwrite: true,
  });
}

export function animateDetailsToggle(details: HTMLDetailsElement): gsap.core.Tween | null {
  if (prefersReducedMotion()) return null;
  const body = Array.from(details.children).find(
    (child): child is HTMLElement => child instanceof HTMLElement && child.tagName !== "SUMMARY",
  );
  if (!body) return null;
  if (details.open) {
    gsap.set(body, { overflow: "hidden", height: 0 });
    return gsap.to(body, {
      height: body.scrollHeight,
      duration: 0.24,
      ease: "power2.out",
      overwrite: true,
      onComplete: () => gsap.set(body, { clearProps: "height,overflow" }),
    });
  }
  gsap.set(body, { overflow: "hidden", height: body.scrollHeight });
  return gsap.to(body, {
    height: 0,
    duration: 0.24,
    ease: "power2.out",
    overwrite: true,
    onComplete: () => gsap.set(body, { clearProps: "height,overflow" }),
  });
}
