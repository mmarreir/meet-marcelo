import { ArrowUpRight, ChevronDown } from "lucide-react";
import { publication } from "@/lib/content";

export function ProjectsTab() {
  return (
    <div className="space-y-10">
      <div>
        <p className="mono mb-1 text-xs uppercase tracking-[0.2em] text-accent">[05] PROJECTS</p>
        <h2 className="text-2xl font-semibold sm:text-3xl">Projects</h2>
      </div>

      <section aria-label="Publications">
        <div className="mb-5">
          <p className="mono mb-1 text-xs uppercase tracking-[0.2em] text-accent">[05] PUBLICATIONS</p>
          <h3 className="text-2xl font-semibold sm:text-3xl">Publications</h3>
        </div>
        <article className="panel p-4">
          <p className="text-base font-semibold">{publication.title}</p>
          <p className="mono mt-1 text-xs text-muted-foreground">
            {publication.publisher} · {publication.date}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{publication.summary}</p>
          <div className="mt-3 flex flex-wrap gap-3 text-xs">
            <a
              href={publication.link}
              target="_blank"
              rel="noreferrer"
              className="mono inline-flex min-h-11 items-center gap-1 px-1 py-2 text-accent transition-colors hover:text-foreground"
            >
              View Publication
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href={publication.orcid}
              target="_blank"
              rel="noreferrer"
              className="mono inline-flex min-h-11 items-center gap-1 px-1 py-2 text-accent transition-colors hover:text-foreground"
            >
              ORCID Profile
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </article>
      </section>

      <section aria-label="Featured Project Mention">
        <div className="mb-5">
          <p className="mono mb-1 text-xs uppercase tracking-[0.2em] text-accent">[05] FEATURED PROJECT</p>
          <h3 className="text-2xl font-semibold sm:text-3xl">Featured Project Mention</h3>
        </div>
        <div className="panel p-6 sm:p-8">
          <p className="text-sm text-muted-foreground sm:text-base">
            One of my 3D designs was featured in the announcement of the{" "}
            <a href="https://bambulab.com/" target="_blank" rel="noreferrer" className="text-accent transition-colors hover:text-foreground">
              Bambu Lab
            </a>{" "}
            <a href="https://bambulab.com/en/a1" target="_blank" rel="noreferrer" className="text-accent transition-colors hover:text-foreground">
              A1
            </a>
            , from a company known globally for consumer 3D printers and the maker ecosystem. The announcement has
            reached 30M+ views.
          </p>
          <details className="group mt-4 border border-border bg-background/40 p-3 video-stable">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 border border-border bg-muted/70 px-4 py-3 text-sm font-semibold transition-colors hover:border-accent/70">
              <span className="inline-flex items-center gap-2">
                Watch video proof
                <ArrowUpRight className="h-4 w-4" />
              </span>
              <ChevronDown className="h-4 w-4 group-open:rotate-180" />
            </summary>
            <div className="mt-3 overflow-hidden border border-border bg-black">
              <div className="aspect-video w-full">
                <iframe
                  className="h-full w-full"
                  src="https://www.youtube.com/embed/bLf7CNtLCJc?start=115"
                  title="Bambu Lab A1 mention"
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            </div>
          </details>
        </div>
      </section>

      <section aria-label="Selected Code">
        <div className="mb-5">
          <p className="mono mb-1 text-xs uppercase tracking-[0.2em] text-accent">[05] SELECTED CODE</p>
          <h3 className="text-2xl font-semibold sm:text-3xl">Selected Code</h3>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <article className="panel p-5">
            <h4 className="text-lg font-semibold">LayerRate</h4>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              A pricing calculator for 3D prints that shows material, machine time, power, labor, and failed prints in
              the quote. The calculation core takes grams, hours, power, and fees, and returns a full cost breakdown.
            </p>
            <div className="mt-3 flex flex-wrap gap-3 text-xs">
              <a
                href="https://github.com/mmarreir/layer-rate"
                target="_blank"
                rel="noreferrer"
                className="mono inline-flex min-h-11 items-center gap-1 px-1 py-2 text-accent transition-colors hover:text-foreground"
              >
                layer-rate
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://github.com/mmarreir/layer-rate-core"
                target="_blank"
                rel="noreferrer"
                className="mono inline-flex min-h-11 items-center gap-1 px-1 py-2 text-accent transition-colors hover:text-foreground"
              >
                layer-rate-core
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </article>
          <article className="panel p-5">
            <h4 className="text-lg font-semibold">nofussqr</h4>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              A QR code generator that runs in the browser, so the text and logo stay on the device.
            </p>
            <a
              href="https://github.com/mmarreir/nofussqr"
              target="_blank"
              rel="noreferrer"
              className="mono mt-3 inline-flex min-h-11 items-center gap-1 px-1 py-2 text-xs text-accent transition-colors hover:text-foreground"
            >
              github.com/mmarreir/nofussqr
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </article>
          <article className="panel p-5">
            <h4 className="text-lg font-semibold">torrid</h4>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              A Windows tray monitor for CPU and GPU temperatures, with hot spot and VRAM readings and toast alerts.
            </p>
            <a
              href="https://github.com/mmarreir/torrid"
              target="_blank"
              rel="noreferrer"
              className="mono mt-3 inline-flex min-h-11 items-center gap-1 px-1 py-2 text-xs text-accent transition-colors hover:text-foreground"
            >
              github.com/mmarreir/torrid
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </article>
          <article className="panel p-5">
            <h4 className="text-lg font-semibold">power-genie</h4>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              A Windows tray tool that switches power plans when a chosen app starts or closes.
            </p>
            <a
              href="https://github.com/mmarreir/power-genie"
              target="_blank"
              rel="noreferrer"
              className="mono mt-3 inline-flex min-h-11 items-center gap-1 px-1 py-2 text-xs text-accent transition-colors hover:text-foreground"
            >
              github.com/mmarreir/power-genie
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </article>
        </div>
      </section>

      <footer className="border-t border-border/70 pt-6">
        <div className="flex flex-col items-center gap-2 text-xs text-muted-foreground">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="mono">Marcelo Marreiros</span>
            <span>•</span>
            <a
              href="https://github.com/mmarreir/meet-marcelo"
              target="_blank"
              rel="noreferrer"
              className="mono inline-flex min-h-11 items-center gap-1 px-1 py-2 transition-colors hover:text-foreground"
            >
              meet-marcelo repo
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <a
              href="https://nextjs.org/"
              target="_blank"
              rel="noreferrer"
              className="mono inline-flex min-h-11 items-center px-1 py-2 transition-colors hover:text-foreground"
            >
              Next.js 16
            </a>
            <span>·</span>
            <a
              href="https://react.dev/"
              target="_blank"
              rel="noreferrer"
              className="mono inline-flex min-h-11 items-center px-1 py-2 transition-colors hover:text-foreground"
            >
              React 19
            </a>
            <span>·</span>
            <a
              href="https://www.typescriptlang.org/"
              target="_blank"
              rel="noreferrer"
              className="mono inline-flex min-h-11 items-center px-1 py-2 transition-colors hover:text-foreground"
            >
              TypeScript
            </a>
            <span>·</span>
            <a
              href="https://tailwindcss.com/"
              target="_blank"
              rel="noreferrer"
              className="mono inline-flex min-h-11 items-center px-1 py-2 transition-colors hover:text-foreground"
            >
              Tailwind CSS
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
