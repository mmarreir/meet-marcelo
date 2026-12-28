"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowUp, Minus, Plus, X } from "lucide-react";
import { QA, matchQa, type QaEntry } from "@/lib/qa";

type TabValue = QaEntry["tab"];

type GeneratedContent = string | Array<{ type?: string; text?: string }>;
type GeneratedMessage = { role?: string; content?: GeneratedContent };
type TextGenPipeline = (
  messages: Array<{ role: string; content: string }>,
  options?: {
    max_new_tokens?: number;
    temperature?: number;
    top_p?: number;
    repetition_penalty?: number;
    do_sample?: boolean;
    return_full_text?: boolean;
  },
) => Promise<Array<{ generated_text: string | GeneratedMessage[] }>>;

type ProgressState = {
  status: string;
  file?: string;
  percent: number | null;
};

type Answer = {
  text: string;
  source: "retrieval" | "generated" | "fallback";
  entry?: QaEntry;
};

type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  text: string;
  source?: Answer["source"];
  entry?: QaEntry;
};

const GENERATING_PHRASES = [
  "Thinking…",
  "Computing…",
  "Checking the Q&A context…",
  "Composing an answer…",
] as const;

const SUGGESTIONS = [
  "What is your tech stack?",
  "Which model powers Ask?",
  "Are you open to relocation?",
] as const;

function loadingPhaseLabel(progress: ProgressState | null): string {
  if (!progress) return "Warming up the on-device model…";
  switch (progress.status) {
    case "downloading":
      return `Downloading model${progress.file ? ` — ${progress.file}` : ""}…`;
    case "initiate":
      return "Decompressing model…";
    case "progress":
      return progress.percent !== null
        ? `Downloading model — ${progress.percent}%`
        : `Downloading model${progress.file ? ` — ${progress.file}` : ""}…`;
    case "done":
      return "Warming up the model…";
    default:
      return "Preparing the on-device model…";
  }
}

type Status = "idle" | "loading" | "generating" | "ready" | "error" | "cancelled";

const MODEL_ID = "onnx-community/Qwen2.5-0.5B-Instruct";
// q4f16, loaded once in the background shortly after page load (~461 MiB)
// and then cached by the browser. WebGPU is preferred, WASM is the fallback.
const MODEL_QUANTIZATION = "q4f16";
const SYSTEM_PROMPT =
  "Answer questions about Marcelo Marreiros using only the facts provided. " +
  "Write plain, helpful English in one to three sentences. " +
  "Never invent dates, employers, numbers, skills, or facts, and never use general knowledge. " +
  "If the facts do not cover the question, say you don't have that in the CV context and suggest checking the tabs above or LinkedIn. " +
  "Do not repeat any word or phrase. Answer directly.";

let cachedPipeline: TextGenPipeline | null = null;
let pipelinePromise: Promise<TextGenPipeline> | null = null;

type PreloadState = {
  status: "idle" | "loading" | "ready" | "error";
  progress: ProgressState | null;
};

let preloadState: PreloadState = { status: "idle", progress: null };
const preloadListeners = new Set<(state: PreloadState) => void>();

function setPreloadState(next: PreloadState) {
  preloadState = next;
  preloadListeners.forEach((listener) => listener(next));
}

export function getAskModelState(): PreloadState {
  return preloadState;
}

export function subscribeAskModelState(listener: (state: PreloadState) => void) {
  preloadListeners.add(listener);
  return () => {
    preloadListeners.delete(listener);
  };
}

/**
 * Start loading the model weights in the background (called shortly after
 * page load, never blocking first paint). Ask can then generate immediately
 * when opened. Safe to call repeatedly: loadPipeline de-duplicates.
 */
export function preloadAskModel(): void {
  if (cachedPipeline) {
    setPreloadState({ status: "ready", progress: null });
    return;
  }
  if (preloadState.status === "loading") return;
  setPreloadState({ status: "loading", progress: null });
  void loadPipeline((progress) => setPreloadState({ status: "loading", progress }))
    .then(() => setPreloadState({ status: "ready", progress: null }))
    .catch(() => setPreloadState({ status: "error", progress: null }));
}

/** Discard degenerate generations: one repeated character, a dominant
 *  repeated word, or a repeating word-pair loop, rather than showing
 *  garbled output. */
function isDegenerateOutput(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length < 3) return true;
  const withoutWhitespace = trimmed.replace(/\s+/g, "");
  const charCounts = new Map<string, number>();
  for (const char of withoutWhitespace) charCounts.set(char, (charCounts.get(char) ?? 0) + 1);
  const mostCommonChar = Math.max(...charCounts.values());
  if (mostCommonChar / withoutWhitespace.length > 0.6) return true;
  const words = trimmed.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  if (words.length >= 6) {
    const unique = new Set(words).size;
    if (unique / words.length < 0.45) return true;
    const wordCounts = new Map<string, number>();
    for (const word of words) wordCounts.set(word, (wordCounts.get(word) ?? 0) + 1);
    if (Math.max(...wordCounts.values()) / words.length > 0.3) return true;
    const bigrams = words.slice(0, -1).map((word, index) => `${word} ${words[index + 1]}`);
    if (bigrams.length >= 6) {
      const bigramCounts = new Map<string, number>();
      for (const bigram of bigrams) bigramCounts.set(bigram, (bigramCounts.get(bigram) ?? 0) + 1);
      if (Math.max(...bigramCounts.values()) / bigrams.length > 0.25) return true;
    }
  }
  return false;
}

const DEGENERATE_FALLBACK =
  "That answer came out garbled, so I discarded it rather than guess. Try asking about experience, skills, projects, education, certs, or contact — or open one of the tabs at the top.";

const NO_CONTEXT_FALLBACK =
  "I don't have a good match for that in the CV context. Try asking about experience, skills, projects, education, certs, or contact — or open one of the tabs at the top.";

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

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function topContextEntries(query: string, limit = 2): QaEntry[] {
  const queryTokens = new Set(tokenize(query));
  const queryLower = query.toLowerCase();
  const scored = QA.map((entry) => {
    let score = 0;
    for (const keyword of entry.keywords) {
      // Word-boundary phrase match only: substring matching lets "hi"
      // match inside "this" and poisons the context.
      if (new RegExp(`\\b${escapeRegExp(keyword.toLowerCase())}\\b`).test(queryLower)) score += 4;
      for (const token of tokenize(keyword)) {
        if (token.length >= 3 && queryTokens.has(token)) score += 1;
      }
    }
    // Break ties toward entries whose question/answer actually uses the
    // query's distinctive words (e.g. "build" in the day-to-day answer).
    // Prefix matching catches inflections like "works" vs "work".
    for (const token of tokenize(`${entry.q} ${entry.answer}`)) {
      if (
        token.length >= 4 &&
        [...queryTokens].some((queryToken) => queryToken.length >= 4 && (token.startsWith(queryToken) || queryToken.startsWith(token)))
      ) {
        score += 0.5;
      }
    }
    return { entry, score };
  }).sort((a, b) => b.score - a.score);
  // Empty when nothing scored: never hand the model unrelated entries.
  // The greeting entry is smalltalk, never generation context.
  return scored
    .filter((item) => item.score > 0 && item.entry.q !== "Hi!")
    .slice(0, limit)
    .map((item) => item.entry);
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
        dtype: MODEL_QUANTIZATION,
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
  desktop = false,
  minimized = false,
  onMinimize,
  onRestore,
  onClose,
  onNavigate,
}: {
  open: boolean;
  desktop?: boolean;
  minimized?: boolean;
  onMinimize?: () => void;
  onRestore?: () => void;
  onClose: () => void;
  onNavigate?: (tab: TabValue) => void;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState<ProgressState | null>(null);
  const [thread, setThread] = useState<ChatMessage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [activityIndex, setActivityIndex] = useState(0);
  const preloadState = useSyncExternalStore(subscribeAskModelState, getAskModelState, getAskModelState);
  const modelLoaded = preloadState.status === "ready" || cachedPipeline !== null;
  const inputRef = useRef<HTMLInputElement>(null);
  const cancelledRef = useRef(false);
  const requestRef = useRef(0);
  const messageIdRef = useRef(0);

  useEffect(() => {
    if (open && !minimized) inputRef.current?.focus();
  }, [open, minimized]);

  useEffect(() => {
    if (status !== "generating") {
      setActivityIndex(0);
      return;
    }
    const interval = setInterval(() => {
      setActivityIndex((index) => (index + 1) % GENERATING_PHRASES.length);
    }, 900);
    return () => clearInterval(interval);
  }, [status]);

  if (!open) return null;

  if (minimized) {
    return (
      <button
        type="button"
        onClick={onRestore}
        aria-label="Expand ASK panel"
        aria-expanded={false}
        className="fixed right-0 top-1/2 z-50 -translate-y-1/2 border border-r-0 border-border bg-[hsl(var(--background)/0.98)] px-2 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-accent shadow-lg transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 [writing-mode:vertical-rl]"
      >
        ASK
      </button>
    );
  }

  const busy = status === "loading" || status === "generating";

  function pushMessage(message: Omit<ChatMessage, "id">) {
    setThread((previous) => [...previous, { ...message, id: ++messageIdRef.current }]);
  }

  async function ask(rawQuery: string) {
    const trimmed = rawQuery.trim();
    if (!trimmed || busy) return;
    const requestId = ++requestRef.current;
    cancelledRef.current = false;
    setError(null);
    setProgress(null);
    pushMessage({ role: "user", text: trimmed });

    const retrieval = matchQa(trimmed);
    if (retrieval) {
      pushMessage({ role: "assistant", text: retrieval.answer, source: "retrieval", entry: retrieval });
      setStatus("ready");
      return;
    }

    // A 0.5B model with no facts to ground on only confabulates, so
    // answer honestly from retrieval instead of generating.
    const contextEntries = topContextEntries(trimmed);
    if (contextEntries.length === 0) {
      pushMessage({ role: "assistant", text: NO_CONTEXT_FALLBACK, source: "fallback" });
      setStatus("ready");
      return;
    }

    setStatus("loading");
    try {
      const generator = await loadPipeline((next) => {
        if (requestRef.current === requestId && !cancelledRef.current) setProgress(next);
      });
      if (cancelledRef.current || requestRef.current !== requestId) return;
      setPreloadState({ status: "ready", progress: null });
      setStatus("generating");
      setProgress(null);
      // Facts as a plain list (not Q/A pairs, which the model tries to
      // continue) plus one few-shot example to lock the answer shape.
      const facts = contextEntries.map((entry) => `- ${entry.answer}`).join("\n");
      const output = await generator(
        [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: "Where is Marcelo based?" },
          { role: "assistant", content: "Marcelo is based in Braga, Portugal." },
          {
            role: "user",
            content: `Use only these facts:\n${facts}\n\nQuestion: ${trimmed}`,
          },
        ],
        { max_new_tokens: 48, temperature: 0.1, top_p: 0.85, repetition_penalty: 1.5, do_sample: true, return_full_text: false },
      );
      if (cancelledRef.current || requestRef.current !== requestId) return;
      const text = extractGeneratedText(output);
      if (!text) throw new Error("The model returned an empty answer. Try again or ask a simpler question.");
      if (isDegenerateOutput(text)) {
        // Safety net: serve the best context fact rather than a generic
        // fallback — it is a real, retrieved answer.
        const best = contextEntries[0];
        if (best) {
          pushMessage({ role: "assistant", text: best.answer, source: "retrieval", entry: best });
        } else {
          pushMessage({ role: "assistant", text: DEGENERATE_FALLBACK, source: "fallback" });
        }
        setStatus("ready");
        return;
      }
      // Grounding guard: a real answer reuses the context's vocabulary.
      // Ungrounded babble gets discarded instead of shown.
      const contextWords = new Set(
        contextEntries.flatMap((entry) => tokenize(`${entry.q} ${entry.answer} ${entry.keywords.join(" ")}`)),
      );
      const generatedWords = [...new Set(tokenize(text))];
      const overlap = generatedWords.filter((word) => contextWords.has(word)).length;
      if (generatedWords.length >= 4 && overlap / generatedWords.length < 0.25) {
        const best = contextEntries[0];
        if (best) {
          pushMessage({ role: "assistant", text: best.answer, source: "retrieval", entry: best });
        } else {
          pushMessage({ role: "assistant", text: DEGENERATE_FALLBACK, source: "fallback" });
        }
        setStatus("ready");
        return;
      }
      pushMessage({ role: "assistant", text, source: "generated" });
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
    // Mobile: centered modal with a backdrop. Desktop (md+): a
    // pointer-events-none frame so the page stays usable, with the
    // panel docked right, between the header/tab bar and the footer.
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 sm:items-center sm:p-6 md:top-[88px] md:bottom-11 md:right-0 md:left-auto md:items-stretch md:justify-end md:bg-transparent md:p-0 md:pointer-events-none">
      <div
        role="dialog"
        aria-modal={desktop ? undefined : true}
        aria-label="Ask about Marcelo"
        className="panel pointer-events-auto flex h-[86dvh] w-full max-w-2xl flex-col bg-[hsl(var(--background)/0.98)] p-4 sm:p-6 md:h-full md:w-[420px] md:max-w-[440px]"
      >
        <div className="mb-4 flex shrink-0 items-center justify-between gap-3">
          <div>
            <p className="mono text-xs uppercase tracking-[0.2em] text-accent">ASK MARCELO</p>
            <p className="mono mt-1 text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
              Local · Qwen2.5-0.5B-Instruct · q4f16
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onMinimize}
              aria-label="Minimize ask panel"
              aria-expanded={true}
              className="inline-flex min-h-11 min-w-11 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-accent/70 hover:text-accent"
            >
              <Minus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close ask panel"
              className="inline-flex min-h-11 min-w-11 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-accent/70 hover:text-accent"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          <p className="text-xs leading-relaxed text-muted-foreground">
            Retrieval answers are instant. Unmatched questions are generated on your device from the Q&amp;A context only.
          </p>
          {thread.length === 0 ? (
            <div className="mt-4 flex flex-col gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => void ask(suggestion)}
                  className="min-h-11 border border-border px-3 py-2 text-left text-sm transition-colors hover:border-accent/70 hover:text-accent"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          ) : null}

        {thread.length > 0 ? (
          <div className="mt-4 flex flex-col gap-3" aria-live="polite">
            {thread.map((message) =>
              message.role === "user" ? (
                <div key={message.id} className="self-end border border-accent/50 bg-accent/10 px-3 py-2 text-sm leading-relaxed">
                  {message.text}
                </div>
              ) : (
                <div key={message.id} className="border border-border bg-background/40 p-4">
                  <p className="mono mb-2 text-xs uppercase tracking-[0.2em] text-accent">
                    [{message.source === "retrieval" ? "retrieval" : message.source === "fallback" ? "fallback" : "generated"}]
                  </p>
                  <p className="text-sm leading-relaxed sm:text-base">{message.text}</p>
                  {message.source === "generated" ? (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Generated on your device from the Q&amp;A context only.
                    </p>
                  ) : null}
                  {message.entry ? (
                    <button
                      type="button"
                      onClick={() => message.entry && navigate(message.entry.tab)}
                      className="mono mt-3 inline-flex min-h-11 items-center px-1 py-2 text-xs text-accent transition-colors hover:text-foreground"
                    >
                      Open {message.entry.tab.toUpperCase()} tab
                    </button>
                  ) : null}
                </div>
              ),
            )}
          </div>
        ) : null}

        {status === "loading" || (status === "idle" && preloadState.status === "loading") ? (
          <div className="mt-4 border border-border bg-background/40 p-3 text-sm" aria-live="polite">
            <p className="mono text-xs uppercase tracking-[0.15em] text-accent">
              {status === "loading" ? "Loading model" : "Loading in the background"}
            </p>
            <p className="mt-1 text-muted-foreground">{loadingPhaseLabel(status === "loading" ? progress : preloadState.progress)}</p>
            {(status === "loading" ? progress : preloadState.progress)?.percent !== null &&
            (status === "loading" ? progress : preloadState.progress)?.percent !== undefined ? (
              <div className="mt-2 h-2 w-full border border-border bg-muted/40">
                <div
                  className="h-full bg-accent transition-[width] duration-200 ease-out"
                  style={{ width: `${(status === "loading" ? progress : preloadState.progress)?.percent ?? 0}%` }}
                />
              </div>
            ) : null}
          </div>
        ) : null}

        {status === "generating" ? (
          <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">
            {GENERATING_PHRASES[activityIndex]} from the Q&amp;A context…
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

        </div>

        <div className="mono mt-4 flex shrink-0 items-center justify-between gap-3 border-t border-border pt-3 text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
          <p className="min-w-0 truncate">
            Local · <span className="text-accent">{MODEL_ID}</span> · {MODEL_QUANTIZATION}
          </p>
          <p className="shrink-0">
            {status === "loading" || preloadState.status === "loading"
              ? "● Loading…"
              : modelLoaded
                ? "● Ready"
                : preloadState.status === "error"
                  ? "● Load failed"
                  : "○ Not loaded"}
          </p>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            void ask(query);
          }}
          className="mt-3 flex shrink-0 items-center gap-2 border border-border bg-background/60 p-2 focus-within:ring-2 focus-within:ring-accent/60"
        >
          <button
            type="button"
            aria-label="New chat"
            title="New chat"
            disabled={busy}
            onClick={() => {
              setThread([]);
              setQuery("");
              setError(null);
              setStatus("idle");
            }}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-accent/70 hover:text-accent disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
          </button>
          <label htmlFor="ask-panel-input" className="sr-only">
            Ask a question about Marcelo
          </label>
          <input
            id="ask-panel-input"
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ask about Marcelo…"
            autoComplete="off"
            className="min-w-0 flex-1 border-0 bg-transparent px-2 py-3 text-sm outline-none"
          />
          {busy ? (
            <button
              type="button"
              onClick={cancel}
              className="inline-flex min-h-11 shrink-0 items-center border border-border px-4 text-sm font-semibold transition-colors hover:border-accent/70"
            >
              Cancel
            </button>
          ) : null}
          <button
            type="submit"
            aria-label="Send question"
            disabled={busy || !query.trim()}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center bg-accent text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-2 shrink-0 text-[11px] leading-relaxed text-muted-foreground">
          Runs locally (WebGPU preferred, WASM fallback). Generated answers use the Q&amp;A context only — a 0.5B model
          can hallucinate, so check the CV or LinkedIn for the authoritative version.
        </p>
      </div>
    </div>
  );
}
