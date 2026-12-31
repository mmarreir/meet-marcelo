import { ArrowUpRight, ChevronDown } from "lucide-react";
import { publication } from "@/lib/content";

const OPEN_SOURCE = [
  {
    name: "LayerRate",
    description:
      "A pricing calculator for 3D prints that shows material, machine time, power, labor, and failed prints in the quote. The calculation core takes grams, hours, power, and fees, and returns a full cost breakdown.",
    links: [
      { label: "layer-rate", href: "https://github.com/mmarreir/layer-rate" },
      { label: "layer-rate-core", href: "https://github.com/mmarreir/layer-rate-core" },
    ],
  },
  {
    name: "nofussqr",
    description: "A QR code generator that runs in the browser, so the text and logo stay on the device.",
    links: [{ label: "github.com/mmarreir/nofussqr", href: "https://github.com/mmarreir/nofussqr" }],
  },
  {
    name: "torrid",
    description: "A Windows tray monitor for CPU and GPU temperatures, with hot spot and VRAM readings and toast alerts.",
    links: [{ label: "github.com/mmarreir/torrid", href: "https://github.com/mmarreir/torrid" }],
  },
  {
    name: "power-genie",
    description: "A Windows tray tool that switches power plans when a chosen app starts or closes.",
    links: [{ label: "github.com/mmarreir/power-genie", href: "https://github.com/mmarreir/power-genie" }],
  },
];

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
                  src="https://www.youtube-nocookie.com/embed/bLf7CNtLCJc?start=115"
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

      <section aria-label="Open Source">
        <div className="mb-5">
          <p className="mono mb-1 text-xs uppercase tracking-[0.2em] text-accent">[05] OPEN SOURCE</p>
          <h3 className="text-2xl font-semibold sm:text-3xl">Open Source</h3>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {OPEN_SOURCE.map((project) => (
            <article key={project.name} className="panel p-5">
              <h4 className="text-lg font-semibold">{project.name}</h4>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{project.description}</p>
              <div className="mt-3 flex flex-wrap gap-3 text-xs">
                {project.links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="mono inline-flex min-h-11 items-center gap-1 px-1 py-2 text-accent transition-colors hover:text-foreground"
                  >
                    {link.label}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

    </div>
  );
}
