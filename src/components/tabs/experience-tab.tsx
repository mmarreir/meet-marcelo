import { ChevronDown } from "lucide-react";
import { currentExperience, otherExperience, tlanticJourney } from "@/lib/content";

export function ExperienceTab() {
  return (
    <div className="space-y-10">
      <div>
        <p className="mono mb-1 text-xs uppercase tracking-[0.2em] text-accent">[02] EXPERIENCE</p>
        <h2 className="text-2xl font-semibold sm:text-3xl">Experience</h2>
      </div>

      <article className="panel p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mono mb-1 text-[11px] uppercase tracking-[0.2em] text-accent">Current Role</p>
            <p className="text-2xl font-semibold">{currentExperience.role}</p>
            <p className="text-base text-muted-foreground">{currentExperience.company}</p>
          </div>
          <p className="mono text-sm text-foreground/90">{currentExperience.period}</p>
        </div>
        <ul className="space-y-1 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {currentExperience.bullets.map((bullet) => (
            <li key={bullet}>- {bullet}</li>
          ))}
        </ul>
      </article>

      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <article className="panel p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <p className="text-lg font-semibold">Tlantic (for Sonae)</p>
              <p className="text-sm text-muted-foreground">Trainee to Associate Software Developer progression</p>
            </div>
            <span className="mono border border-accent/40 bg-accent/10 px-2 py-1 text-[10px] text-accent">
              Click cards for details
            </span>
          </div>
          <div className="relative pl-8">
            <div className="absolute bottom-3 left-3 top-3 w-px bg-accent/30" />
            {tlanticJourney.map((item, index) => (
              <details key={`${item.company}-${item.role}`} open={index === 0} className="panel group relative mb-4">
                <summary className="min-h-11 cursor-pointer list-none p-4">
                  <span className="absolute -left-[1.65rem] top-6 h-3 w-3 border border-accent/70 bg-accent transition-transform duration-200 group-hover:scale-125" />
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-base font-semibold">{item.role}</p>
                    <p className="mono text-xs text-muted-foreground">{item.period}</p>
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-3">
                    <p className="text-sm text-muted-foreground">{item.company}</p>
                    <span className="mono inline-flex items-center gap-1 text-[11px] text-accent">
                      Expand
                      <ChevronDown className="h-3.5 w-3.5 group-open:rotate-180" />
                    </span>
                  </div>
                </summary>
                <ul className="mx-4 mb-4 mt-0 space-y-1 border border-accent/25 bg-background/70 p-3 text-sm text-muted-foreground">
                  {item.bullets.map((bullet) => (
                    <li key={bullet}>- {bullet}</li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </article>

        <div className="space-y-4">
          {otherExperience.map((item) => (
            <article key={`${item.company}-${item.role}`} className="panel p-5">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-lg font-semibold">{item.role}</p>
                <p className="mono text-xs text-muted-foreground">{item.period}</p>
              </div>
              <p className="text-sm text-muted-foreground">{item.company}</p>
              <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
                {item.bullets.map((bullet) => (
                  <li key={bullet}>- {bullet}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
