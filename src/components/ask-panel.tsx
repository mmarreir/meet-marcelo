"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { QA, matchQa, type QaEntry } from "@/lib/qa";

type TabValue = QaEntry["tab"];

type GeneratedContent = string | Array<{ type?: string; text?: string }>;
type GeneratedMessage = { role?: string; content?: GeneratedContent };
type TextGenPipeline = (
  messages: Array<{ role: string; content: string }>,
  options?: { max_new_tokens?: number; temperature?: number; do_sample?: boolean },
) => Promise<Array<{ generated_text: string | GeneratedMessage[] }>>;

type ProgressState = {
  status: string;
  file?: string;
  percent: number | null;
};

type Answer = {
  text: string;
  source: "retrieval" | "generated";
  entry?: QaEntry;
};

type Status = "idle" | "loading" | "generating" | "ready" | "error" | "cancelled";

const MODEL_ID = "onnx-community/Qwen2.5-0.5B-Instruct";
const SYSTEM_PROMPT =
  "Answer only from CONTEXT below. If the answer is not in the context, say so and point to the CV / LinkedIn. You may be witty and biased in Marcelo's favour, but never invent dates, employers, numbers or skills.";

let cachedPipeline: TextGenPipeline | null = null;
let pipelinePromise: Promise<TextGenPipeline> | null = null;

const STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "do", "does", "did", "you", "your",
  "i", "me", "my", "to", "of", "in", "on", "at", "for", "and", "or", "but",
  "what", "when", "where", "who", "how", "can", "could", "please", "tell",
  "about", "with", "from", "by", "as", "it", "its", "this", "that", "have",
  "has", "had", "be", "been", "am", "if", "any", "some",
]);

function tokenize(value: string): string[] {
  return value
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 0 && !STOPWORDS.has(token));
}

function topContextEntries(query: string, limit = 3): QaEntry[] {
  const queryTokens = new Set(tokenize(query));
  const scored = QA.map((entry) => {
    let score = 0;
    for (const keyword of entry.keywords) {
      if (query.toLowerCase().includes(keyword.toLowerCase())) score += 4;
      for (const token of tokenize(keyword)) {
        if (queryTokens.has(token)) score += 1;
      }
    }
    return { entry, score };
  }).sort((a, b) => b.score - a.score);
  const picked = scored.filter((item) => item.score > 0).slice(0, limit).map((item) => item.entry);
  return picked.length > 0 ? picked : QA.slice(0, limit);
}

function extractGeneratedText(output: Array<{ generated_text: string | GeneratedMessage[] }>): string {
  const first = output[0];
  if (!first) return "";
  const generated = first.generated_text;
  if (Array.isArray(generated)) {
    const assistant = [...generated].reverse().find((message) => message.role === "assistant") ?? generated[generated.length - 1];
    const content = assistant?.content;
    if (typeof content === "string") return content.trim();
    if (Array.isArray(content)) {
      return content
        .map((part) => part.text ?? "")
        .join("")
        .trim();
    }
    return "";
  }
  if (typeof generated === "string") {
    const marker = generated.lastIndexOf("<|im_start|>assistant");
    if (marker !== -1) return generated.slice(marker + "<|im_start|>assistant".length).trim();
    return generated.trim();
  }
  return "";
}

async function loadPipeline(onProgress: (progress: ProgressState) => void): Promise<TextGenPipeline> {
  if (cachedPipeline) return cachedPipeline;
  if (pipelinePromise) return pipelinePromise;

  pipelinePromise = (async () => {
    const { pipeline, env } = await import("@huggingface/transformers");
    env.allowLocalModels = false;
    const useWebGpu = typeof navigator !== "undefined" && "gpu" in navigator;
    const progressCallback = (info: {
      status: string;
      file?: string;
      progress?: number;
    }) => {
      const raw = typeof info.progress === "number" ? info.progress : null;
      onProgress({
        status: info.status,
        file: info.file,
        percent: raw === null ? null : raw <= 1 ? Math.round(raw * 100) : Math.round(raw),
      });
    };
    const create = (device: "webgpu" | "wasm") =>
      pipeline("text-generation", MODEL_ID, {
        dtype: "q4f16",
        device,
        progress_callback: progressCallback,
      });
    try {
      const loaded = useWebGpu ? await create("webgpu") : await create("wasm");
      cachedPipeline = loaded as unknown as TextGenPipeline;
    } catch {
      if (!useWebGpu) throw new Error("The on-device model could not be loaded.");
      const loaded = await create("wasm");
      cachedPipeline = loaded as unknown as TextGenPipeline;
    }
    return cachedPipeline;
  })();

  try {
    return await pipelinePromise;
  } catch (error) {
    pipelinePromise = null;
    throw error;
  }
}

export function AskPanel({
  open,
  onClose,
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  onNavigate?: (tab: TabValue) => void;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState<ProgressState | null>(null);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const cancelledRef = useRef(false);
  const requestRef = useRef(0);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  if (!open) return null;

  const busy = status === "loading" || status === "generating";

  async function ask(rawQuery: string) {
    const trimmed = rawQuery.trim();
    if (!trimmed || busy) return;
    const requestId = ++requestRef.current;
    cancelledRef.current = false;
    setError(null);
    setAnswer(null);
    setProgress(null);

    const retrieval = matchQa(trimmed);
    if (retrieval) {
      setAnswer({ text: retrieval.answer, source: "retrieval", entry: retrieval });
      setStatus("ready");
      return;
    }

    setStatus("loading");
    try {
      const generator = await loadPipeline((next) => {
        if (requestRef.current === requestId && !cancelledRef.current) setProgress(next);
      });
      if (cancelledRef.current || requestRef.current !== requestId) return;
      setStatus("generating");
      setProgress(null);
      const context = topContextEntries(trimmed)
        .map((entry) => `Q: ${entry.q}\nA: ${entry.answer}`)
        .join("\n\n");
      const output = await generator(
        [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: `CONTEXT:\n${context}\n\nQuestion: ${trimmed}` },
        ],
        { max_new_tokens: 180, temperature: 0.7, do_sample: true },
      );
      if (cancelledRef.current || requestRef.current !== requestId) return;
      const text = extractGeneratedText(output);
      if (!text) throw new Error("The model returned an empty answer. Try again or ask a simpler question.");
      setAnswer({ text, source: "generated" });
      setStatus("ready");
    } catch (caught) {
      if (cancelledRef.current || requestRef.current !== requestId) return;
      setError(caught instanceof Error ? caught.message : "The on-device model could not answer. Try a simpler question.");
      setStatus("error");
    }
  }

  function cancel() {
    cancelledRef.current = true;
    requestRef.current += 1;
    setProgress(null);
    setStatus("cancelled");
    setAnswer(null);
  }

  function navigate(tab: TabValue) {
    if (onNavigate) {
      onNavigate(tab);
    } else {
      onClose();
      window.location.hash = tab;
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 sm:items-center sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Ask about Marcelo"
        className="panel w-full max-w-2xl bg-[hsl(var(--background)/0.98)] p-4 sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="mono text-xs uppercase tracking-[0.2em] text-accent">ASK MARCELO</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close ask panel"
            className="inline-flex min-h-11 min-w-11 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-accent/70 hover:text-accent"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            void ask(query);
          }}
          className="flex flex-wrap items-stretch gap-2"
        >
          <label htmlFor="ask-panel-input" className="sr-only">
            Ask a question about Marcelo
          </label>
          <input
            id="ask-panel-input"
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ask about Marcelo..."
            autoComplete="off"
            className="min-w-0 flex-1 border border-border bg-background/60 px-3 py-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          />
          <button
            type="submit"
            disabled={busy || !query.trim()}
            className="inline-flex min-h-11 items-center bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            Ask
          </button>
          {busy ? (
            <button
              type="button"
              onClick={cancel}
              className="inline-flex min-h-11 items-center border border-border px-4 py-3 text-sm font-semibold transition-colors hover:border-accent/70"
            >
              Cancel
            </button>
          ) : null}
        </form>

        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          Retrieval answers are instant. Unmatched questions load a small on-device model once, then answer from the
          Q&amp;A context only.
        </p>

        {status === "loading" && progress ? (
          <div className="mt-4 border border-border bg-background/40 p-3 text-sm" aria-live="polite">
            <p className="mono text-xs uppercase tracking-[0.15em] text-accent">Loading model</p>
            <p className="mt-1 text-muted-foreground">
              {progress.status}
              {progress.file ? ` - ${progress.file}` : ""}
              {progress.percent !== null ? ` (${progress.percent}%)` : ""}
            </p>
            <div className="mt-2 h-2 w-full border border-border bg-muted/40">
              <div
                className="h-full bg-accent transition-[width] duration-200 ease-out"
                style={{ width: `${progress.percent ?? 0}%` }}
              />
            </div>
          </div>
        ) : null}

        {status === "loading" && !progress ? (
          <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">
            Loading the on-device model...
          </p>
        ) : null}

        {status === "generating" ? (
          <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">
            Generating an answer from the Q&amp;A context...
          </p>
        ) : null}

        {status === "cancelled" ? (
          <p className="mt-4 text-sm text-muted-foreground">Cancelled.</p>
        ) : null}

        {status === "error" && error ? (
          <p className="mt-4 border border-border bg-background/40 p-3 text-sm text-muted-foreground" role="alert">
            {error}
          </p>
        ) : null}

        {answer ? (
          <div className="mt-4 border border-border bg-background/40 p-4" aria-live="polite">
            <p className="mono mb-2 text-xs uppercase tracking-[0.2em] text-accent">
              [{answer.source === "retrieval" ? "retrieval" : "generated"}]
            </p>
            <p className="text-sm leading-relaxed sm:text-base">{answer.text}</p>
            {answer.source === "generated" ? (
              <p className="mt-2 text-xs text-muted-foreground">
                Generated on your device from the Q&amp;A context only.
              </p>
            ) : null}
            {answer.entry ? (
              <button
                type="button"
                onClick={() => answer.entry && navigate(answer.entry.tab)}
                className="mono mt-3 inline-flex min-h-11 items-center px-1 py-2 text-xs text-accent transition-colors hover:text-foreground"
              >
                Open {answer.entry.tab.toUpperCase()} tab
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
