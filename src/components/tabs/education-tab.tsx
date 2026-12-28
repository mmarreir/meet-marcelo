import { ArrowUpRight, ChevronDown } from "lucide-react";
import Image from "next/image";

export function EducationTab() {
  return (
    <div className="space-y-8">
      <div>
        <p className="mono mb-1 text-xs uppercase tracking-[0.2em] text-accent">[03] EDUCATION</p>
        <h2 className="text-2xl font-semibold sm:text-3xl">Education</h2>
      </div>

      <div className="grid gap-5 sm:grid-cols-[180px_1fr] sm:items-center">
        <a
          href="https://www.uminho.pt/EN"
          target="_blank"
          rel="noreferrer"
          className="group relative min-h-11 overflow-hidden border border-border bg-background/60 p-2 transition-colors hover:border-accent/70"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 border border-accent/70 opacity-0 [clip-path:inset(0_100%_0_0)] group-hover:opacity-100 group-hover:animate-edu-border-fill"
          />
          <Image
            src="/education/eeum-logo.svg"
            alt="School of Engineering, University of Minho logo"
            width={168}
            height={90}
            className="relative z-10 h-auto w-full bg-white/95 p-1.5"
          />
        </a>
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground sm:text-base">
            Integrated Master&apos;s in Biomedical Engineering (Medical Informatics), University of Minho.
          </p>
          <a
            href="https://www.uminho.pt/EN"
            target="_blank"
            rel="noreferrer"
            className="mono mt-2 inline-flex min-h-11 items-center gap-1 px-1 py-2 text-xs text-accent transition-colors hover:text-foreground"
          >
            University of Minho Website
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="video-stable border border-border bg-background/40 p-3">
        <details className="group">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 border border-border bg-muted/70 px-4 py-3 text-sm font-semibold transition-colors hover:border-accent/70">
            <span className="inline-flex items-center gap-2">
              Preview Master&apos;s Presentation
              <ArrowUpRight className="h-4 w-4" />
            </span>
            <ChevronDown className="h-4 w-4 group-open:rotate-180" />
          </summary>
          <div className="mt-3 overflow-hidden border border-border bg-black">
            <div className="hidden aspect-video w-full md:block">
              <iframe
                className="h-full w-full"
                src="/education/masters-presentation-marcelo-marreiros.pdf#toolbar=0&navpanes=0&scrollbar=0&view=FitH"
                title="Master's thesis presentation preview"
                loading="lazy"
              />
            </div>
            <div className="md:hidden">
              <div className="flex min-h-40 items-center justify-center px-4 py-8 text-center">
                <p className="text-sm text-muted-foreground">
                  Preview is not supported on some mobile browsers. Open the presentation PDF directly.
                </p>
              </div>
            </div>
          </div>
        </details>
        <div className="mt-3 flex flex-wrap gap-3">
          <a
            href="/education/masters-presentation-marcelo-marreiros.pdf"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-2 border border-border bg-muted/80 px-4 py-3 text-sm font-semibold transition-colors hover:border-accent/70"
          >
            Open Presentation (PDF)
            <ArrowUpRight className="h-4 w-4" />
          </a>
          <a
            href="/education/masters-thesis-marcelo-marreiros.pdf"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-2 border border-border bg-card px-5 py-3 text-sm font-semibold transition-colors hover:border-accent/70"
          >
            Open Thesis (PDF)
            <ArrowUpRight className="h-4 w-4" />
          </a>
          <a
            href="https://github.com/mmarreir/fmdeploy"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-2 bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90"
          >
            Open Thesis Repo
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
