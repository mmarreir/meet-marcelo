"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { CoreSkillsAutoLink } from "@/components/core-skills-auto-link";
import { skills } from "@/lib/content";

export function SkillsTab() {
  const presenceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const context = gsap.context(() => {
      gsap.fromTo(
        "[data-presence-segment]",
        { scaleX: 0 },
        { scaleX: 1, duration: 0.24, ease: "power2.out", stagger: 0.01, overwrite: true },
      );
    }, presenceRef);
    return () => context.revert();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <p className="mono mb-1 text-xs uppercase tracking-[0.2em] text-accent">[03] SKILLS</p>
        <h2 className="text-2xl font-semibold sm:text-3xl">Core Skills</h2>
      </div>

      <CoreSkillsAutoLink skills={skills} />

      <div ref={presenceRef} className="space-y-3">
        {skills.map((skill) => (
          <div key={skill.label} className="flex items-center gap-3">
            <span className="mono w-36 shrink-0 truncate text-xs text-muted-foreground sm:w-44">{skill.label}</span>
            <div aria-hidden="true" className="flex flex-1 gap-1">
              {Array.from({ length: 10 }, (_, segmentIndex) => (
                <span
                  key={segmentIndex}
                  data-presence-segment
                  className="h-2 flex-1 origin-left bg-accent"
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
