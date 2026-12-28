import { ArrowUpRight, ChevronDown } from "lucide-react";
import { featuredCertifications, otherCertifications } from "@/lib/content";

export function CertsTab() {
  return (
    <div className="space-y-8">
      <div>
        <p className="mono mb-1 text-xs uppercase tracking-[0.2em] text-accent">[04] CERTS</p>
        <h2 className="text-2xl font-semibold sm:text-3xl">Licenses &amp; Certifications</h2>
      </div>

      <div className="space-y-4">
        <article className="panel p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="mono text-[11px] uppercase tracking-[0.2em] text-accent">Featured AI Certifications</p>
              <h3 className="mt-1 text-lg font-semibold">Anthropic</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {featuredCertifications.length} certificates completed in May 2026.
              </p>
            </div>
            <span className="mono w-fit border border-accent/40 bg-accent/10 px-3 py-1 text-xs text-accent">
              May 2026
            </span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {featuredCertifications.map((cert) => (
              <span key={cert.credentialId} className="border border-border bg-muted/70 px-3 py-1 text-xs text-muted-foreground">
                {cert.title}
              </span>
            ))}
          </div>
          <details className="group mt-4 border border-border bg-card/70">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold transition-colors hover:text-accent">
              <span>Show credentials</span>
              <ChevronDown className="h-4 w-4 group-open:rotate-180" />
            </summary>
            <div className="border-t border-border">
              {featuredCertifications.map((cert) => (
                <div
                  key={cert.credentialId}
                  className="flex flex-col gap-2 border-b border-border/70 px-4 py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold">{cert.title}</p>
                    <p className="mono mt-1 text-xs text-muted-foreground">Credential ID: {cert.credentialId}</p>
                  </div>
                  <a
                    href={cert.link}
                    target="_blank"
                    rel="noreferrer"
                    className="mono inline-flex min-h-11 items-center gap-1 px-1 py-2 text-xs text-accent transition-colors hover:text-foreground"
                  >
                    View Credential
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              ))}
            </div>
          </details>
        </article>

        <details className="group border border-border bg-background/40">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 transition-colors hover:text-accent">
            <div>
              <h3 className="text-base font-semibold">Other Certifications</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {otherCertifications.length} older certificates from Udemy and Udemy Business.
              </p>
            </div>
            <ChevronDown className="h-4 w-4 shrink-0 group-open:rotate-180" />
          </summary>
          <div className="border-t border-border">
            {otherCertifications.map((cert) => (
              <div
                key={cert.credentialId}
                className="flex flex-col gap-2 border-b border-border/70 px-4 py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-semibold sm:text-base">{cert.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {cert.issuer} · {cert.issued}
                  </p>
                </div>
                <a
                  href={cert.link}
                  target="_blank"
                  rel="noreferrer"
                  className="mono inline-flex min-h-11 items-center gap-1 px-1 py-2 text-xs text-accent transition-colors hover:text-foreground"
                >
                  View Credential
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            ))}
          </div>
        </details>
      </div>
    </div>
  );
}
