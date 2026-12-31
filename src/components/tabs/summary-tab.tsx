import { ArrowUpRight, Download, Layers, Network, Wrench } from "lucide-react";
import Image from "next/image";
import { CoreSkillsAutoLink } from "@/components/core-skills-auto-link";
import { impact, skills } from "@/lib/content";

const impactIcons = [Layers, Wrench, Network];

export function SummaryTab() {
  return (
    <div className="space-y-10">
      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="mono mb-4 text-xs uppercase tracking-[0.2em] text-accent">[01] SUMMARY</p>
          <p className="mono mb-2 text-xs uppercase tracking-[0.2em] text-accent">Marcelo Marreiros</p>
          <h2
            className="text-4xl font-semibold leading-[1.12] sm:text-5xl lg:text-6xl"
            style={{ paddingBottom: "clamp(0.12rem,0.7vw,0.5rem)" }}
          >
            <span className="block overflow-visible pb-[0.14em] leading-[1.08] sm:pb-[0.16em] lg:pb-[0.18em]">
              Software Engineer
            </span>
            <span className="mt-2 block text-xl font-medium text-muted-foreground sm:text-2xl">
              C++ | Build Systems | Bazel | gRPC | Distributed Systems
            </span>
          </h2>

          <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Software engineer focused on build systems, tooling, and production-grade backend integration in large-scale
            C++ environments.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            <span className="mono border border-border bg-muted/80 px-3 py-1 text-xs">Braga, Portugal</span>
            <span className="mono border border-border bg-muted/80 px-3 py-1 text-xs">Remote</span>
            <span className="mono border border-border bg-muted/80 px-3 py-1 text-xs">Open to relocation</span>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="https://www.linkedin.com/in/marcelo-marreiros/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90"
            >
              Contact on LinkedIn
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <a
              href="https://github.com/mmarreir"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 border border-border bg-muted/80 px-5 py-3 text-sm font-semibold transition-colors hover:border-accent/70"
            >
              GitHub
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <a
              href="https://huggingface.co/mmarreir"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 border border-border bg-muted/80 px-5 py-3 text-sm font-semibold transition-colors hover:border-accent/70"
            >
              Hugging Face
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <a
              href="/cv/marcelo-marreiros-cv-2026.pdf"
              download
              className="inline-flex min-h-11 items-center gap-2 border border-border bg-card px-5 py-3 text-sm font-semibold transition-colors hover:border-accent/70"
            >
              <span className="relative z-10 inline-flex items-center gap-2">
                Download CV (PDF)
                <Download className="h-4 w-4" />
              </span>
            </a>
          </div>
        </div>

        <div className="flex items-center justify-center lg:justify-end">
          <div className="panel relative p-2">
            <Image
              src="/mm-logo.jpg"
              alt="Marcelo Marreiros"
              width={304}
              height={304}
              className="h-64 w-64 object-cover sm:h-72 sm:w-72"
              priority
            />
          </div>
        </div>
      </div>

      <section aria-label="Impact Snapshot">
        <div className="mb-5">
          <p className="mono mb-1 text-xs uppercase tracking-[0.2em] text-accent">[01] IMPACT SNAPSHOT</p>
          <h3 className="text-2xl font-semibold sm:text-3xl">Impact Snapshot</h3>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {impact.map((item, index) => {
            const Icon = impactIcons[index] ?? Layers;
            return (
              <article key={item.title} className="panel p-5">
                <div className="mb-3 inline-flex border border-border bg-muted p-2">
                  <Icon className="h-5 w-5 text-accent" />
                </div>
                <h4 className="text-lg font-semibold">{item.title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section aria-label="Core Skills">
        <div className="mb-5">
          <p className="mono mb-1 text-xs uppercase tracking-[0.2em] text-accent">[02] CORE SKILLS</p>
          <h3 className="text-2xl font-semibold sm:text-3xl">Core Skills</h3>
        </div>
        <CoreSkillsAutoLink skills={skills} />
      </section>
    </div>
  );
}
