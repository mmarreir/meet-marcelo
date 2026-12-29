"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowUp, Bell, Minus, X } from "lucide-react";
import { QA, matchQa, type QaEntry } from "@/lib/qa";
import { tryTool } from "@/lib/tools";

type TabValue = QaEntry["tab"];

type GeneratedContent = string | Array<{ type?: string; text?: string }>;
type GeneratedMessage = { role?: string; content?: GeneratedContent };
type TextGenPipeline = (
  messages: Array<{ role: string; content: string }>,
  options?: {
    max_new_tokens?: number;
    temperature?: number;
    top_p?: number;
    top_k?: number;
    repetition_penalty?: number;
    do_sample?: boolean;
    return_full_text?: boolean;
    streamer?: unknown;
  },
) => Promise<Array<{ generated_text: string | GeneratedMessage[] }>>;

type ProgressState = {
  status: string;
  file?: string;
  percent: number | null;
};

type Answer = {
  text: string;
  source: "retrieval" | "generated" | "general" | "fallback" | "tool";
  entry?: QaEntry;
};

type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  text: string;
  source?: Answer["source"];
  entry?: QaEntry;
  stats?: { device: string; tokPerSec: number };
  action?: { label: string; href: string };
};

// Claude-style spinner verbs, rotated while the model works.
const THINKING_VERBS = [
  "Contemplating",
  "Pondering",
  "Cogitating",
  "Musing",
  "Ruminating",
  "Thinking",
  "Deliberating",
  "Deciphering",
  "Unpacking",
  "Brewing",
  "Cooking",
  "Crunching",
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
// dtype "auto": q4f16 only when the GPU supports shader-f16, otherwise q4.
// Forcing q4f16 without shader-f16 produces symbol gibberish. Downloaded
// only when the user taps "Load Local AI" (or asks a generated question)
// and then cached by the browser. WebGPU preferred, WASM fallback.
const MODEL_QUANTIZATION = "auto";
const GENERAL_PROMPT =
  "You are a friendly chat assistant on a portfolio site. Answer the user's question concisely in one to three sentences. " +
  "If you don't know, say so. Do not pretend to be Marcelo Marreiros and do not invent facts about him. " +
  "Do not repeat any word or phrase. Answer directly.";
const SYSTEM_PROMPT =
  "Answer questions about Marcelo Marreiros using only the facts provided. " +
  "Write plain, helpful English in one to three sentences. " +
  "Never invent dates, employers, numbers, skills, or facts, and never use general knowledge. " +
  "If the facts do not cover the question, say you don't have that in the CV context and suggest checking the tabs above or LinkedIn. " +
  "Do not repeat any word or phrase. Answer directly.";

let cachedPipeline: TextGenPipeline | null = null;
let pipelinePromise: Promise<TextGenPipeline> | null = null;
let loadedDevice: "webgpu" | "wasm" | null = null;

type PreloadState = {
  status: "idle" | "loading" | "ready" | "error";
  progress: ProgressState | null;
  device: "webgpu" | "wasm" | null;
};

let preloadState: PreloadState = { status: "idle", progress: null, device: null };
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
 * Load the model weights on demand (user tapped "Load Local AI" or asked a
 * question that needs generation). Never runs on page load. Safe to call
 * repeatedly: loadPipeline de-duplicates.
 */
export function loadAskModel(): void {
  if (cachedPipeline) {
    setPreloadState({ status: "ready", progress: null, device: preloadState.device });
    return;
  }
  if (preloadState.status === "loading") return;
  setPreloadState({ status: "loading", progress: null, device: null });
  void loadPipeline((progress) => setPreloadState({ status: "loading", progress, device: null }))
    .then(() => setPreloadState({ status: "ready", progress: null, device: preloadState.device }))
    .catch(() => setPreloadState({ status: "error", progress: null, device: null }));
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

const GENERAL_FALLBACK =
  "That came out garbled, so I discarded it. Try rephrasing the question — or ask about Marcelo's experience, skills, or projects.";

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
      loadedDevice = useWebGpu ? "webgpu" : "wasm";
      cachedPipeline = loaded as unknown as TextGenPipeline;
      setPreloadState({ status: "ready", progress: null, device: loadedDevice });
    } catch {
      if (!useWebGpu) throw new Error("The on-device model could not be loaded.");
      const loaded = await create("wasm");
      loadedDevice = "wasm";
      cachedPipeline = loaded as unknown as TextGenPipeline;
      setPreloadState({ status: "ready", progress: null, device: "wasm" });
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
  unread = 0,
  otherOpen = false,
  onNewAnswer,
  onMinimize,
  onRestore,
  onClose,
  onNavigate,
}: {
  open: boolean;
  desktop?: boolean;
  minimized?: boolean;
  unread?: number;
  otherOpen?: boolean;
  onNewAnswer?: () => void;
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
  const scrollRef = useRef<HTMLDivElement>(null);
  const cancelledRef = useRef(false);
  const requestRef = useRef(0);
  const messageIdRef = useRef(0);

  useEffect(() => {
    if (open && !minimized) inputRef.current?.focus();
  }, [open, minimized]);

  // Always pin to the latest message, like ChatGPT/Claude.
  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTo({
      top: node.scrollHeight,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [thread, status, minimized]);

  useEffect(() => {
    if (status !== "generating") {
      setActivityIndex(0);
      return;
    }
    const interval = setInterval(() => {
      setActivityIndex((index) => (index + 1) % THINKING_VERBS.length);
    }, 2200);
    return () => clearInterval(interval);
  }, [status]);

  if (!open) return null;

  if (minimized) {
    return (
      <button
        type="button"
        onClick={onRestore}
        aria-label={`Expand ASK panel${unread > 0 ? `, ${unread} new answer${unread > 1 ? "s" : ""}` : ""}`}
        aria-expanded={false}
        style={otherOpen && desktop ? { right: 444 } : undefined}
        className="fixed bottom-16 right-4 z-50 flex items-center gap-2 border border-l-4 border-l-accent border-border bg-[hsl(var(--background)/0.98)] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-accent shadow-[inset_0_-2px_0_hsl(38_100%_62%),0_4px_16px_hsl(30_30%_2%/0.6)] transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
      >
        ASK
        <span className="flex items-center gap-1">
          <Bell className="h-3.5 w-3.5" />
          {unread > 0 ? (
            <span className="rounded-full bg-accent px-1.5 text-[11px] font-bold leading-5 text-accent-foreground">{unread}</span>
          ) : null}
        </span>
      </button>
    );
  }

  const busy = status === "loading" || status === "generating";

  function pushMessage(message: Omit<ChatMessage, "id">) {
    setThread((previous) => [...previous, { ...message, id: ++messageIdRef.current }]);
    if (message.role === "assistant") onNewAnswer?.();
  }

  async function ask(rawQuery: string) {
    const trimmed = rawQuery.trim();
    if (!trimmed || busy) return;
    const requestId = ++requestRef.current;
    cancelledRef.current = false;
    setError(null);
    setProgress(null);
    pushMessage({ role: "user", text: trimmed });

    // Deterministic tools first: calculator, converter, clock, random.
    const tool = tryTool(trimmed);
    if (tool) {
      pushMessage({ role: "assistant", text: tool.text, source: "tool", action: tool.action });
      setStatus("ready");
      return;
    }

    const retrieval = matchQa(trimmed);
    if (retrieval) {
      pushMessage({ role: "assistant", text: retrieval.answer, source: "retrieval", entry: retrieval });
      setStatus("ready");
      return;
    }

    // Three tiers: retrieval (instant) above; grounded generation when
    // context matches; free general generation for everything else, so
    // random questions work too.
    const contextEntries = topContextEntries(trimmed);
    const isGeneral = contextEntries.length === 0;

    setStatus("loading");
    try {
      const generator = await loadPipeline((next) => {
        if (requestRef.current === requestId && !cancelledRef.current) setProgress(next);
      });
      if (cancelledRef.current || requestRef.current !== requestId) return;
      setStatus("generating");
      setProgress(null);
      let messages: Array<{ role: string; content: string }>;
      if (isGeneral) {
        messages = [
          { role: "system", content: GENERAL_PROMPT },
          { role: "user", content: trimmed },
        ];
      } else {
        // Facts as a plain list (not Q/A pairs, which the model tries to
        // continue) plus one few-shot example to lock the answer shape.
        const facts = contextEntries.map((entry) => `- ${entry.answer}`).join("\n");
        messages = [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: "Where is Marcelo based?" },
          { role: "assistant", content: "Marcelo is based in Braga, Portugal." },
          {
            role: "user",
            content: `Use only these facts:\n${facts}\n\nQuestion: ${trimmed}`,
          },
        ];
      }
      const startedAt = performance.now();
      const output = await generator(messages, {
        // Model's own generation_config defaults (temp 0.7 / top_p 0.8 /
        // top_k 20 / rep 1.1); grounded answers run a little cooler.
        max_new_tokens: 64,
        temperature: isGeneral ? 0.7 : 0.5,
        top_p: isGeneral ? 0.8 : 0.85,
        top_k: 20,
        repetition_penalty: 1.1,
        do_sample: true,
        return_full_text: false,
      });
      const elapsedSec = (performance.now() - startedAt) / 1000;
      if (cancelledRef.current || requestRef.current !== requestId) return;
      const text = extractGeneratedText(output);
      if (!text) throw new Error("The model returned an empty answer. Try again or ask a simpler question.");
      let tokens = text.split(/\s+/).filter(Boolean).length;
      try {
        const encoded = await (generator as unknown as { tokenizer: (input: string) => Promise<{ input_ids: unknown[] }> }).tokenizer(text);
        if (Array.isArray(encoded.input_ids) && encoded.input_ids.length > 0) tokens = encoded.input_ids.length;
      } catch {
        // Word-count estimate is close enough for the speed readout.
      }
      const stats = {
        device: loadedDevice ?? "wasm",
        tokPerSec: Math.max(1, Math.round(tokens / Math.max(elapsedSec, 0.01))),
      };
      // General answers that turn into a string of questions are rambling.
      if (isGeneral && (text.match(/\?/g) ?? []).length >= 2) {
        pushMessage({ role: "assistant", text: GENERAL_FALLBACK, source: "fallback" });
        setStatus("ready");
        return;
      }
      if (isDegenerateOutput(text)) {
        // Safety net: for grounded questions serve the best context fact
        // rather than a generic fallback — it is a real, retrieved answer.
        const best = contextEntries[0];
        if (best) {
          pushMessage({ role: "assistant", text: best.answer, source: "retrieval", entry: best });
        } else {
          pushMessage({ role: "assistant", text: GENERAL_FALLBACK, source: "fallback" });
        }
        setStatus("ready");
        return;
      }
      if (!isGeneral) {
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
      }
      pushMessage({ role: "assistant", text, source: isGeneral ? "general" : "generated", stats });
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
    <div className="fixed inset-x-3 top-[max(96px,10dvh)] bottom-[max(52px,10dvh)] z-50 flex justify-center bg-black/70 sm:inset-x-6 md:inset-x-auto md:right-0 md:left-auto md:bg-transparent md:pointer-events-none">
      <div
        role="dialog"
        aria-modal={desktop ? undefined : true}
        aria-label="Ask about Marcelo"
        className="panel pointer-events-auto flex h-full w-full max-w-2xl flex-col bg-[hsl(var(--background)/0.98)] p-4 sm:p-6 md:w-[420px] md:max-w-[440px]"
      >
        <div className="mb-4 flex shrink-0 items-center justify-between gap-3">
          <div>
            <p className="mono text-xs uppercase tracking-[0.2em] text-accent">ASK MARCELO</p>
            <p className="mono mt-1 text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
              Local · Qwen2.5-0.5B-Instruct · auto dtype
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

        <div ref={scrollRef} className="chat-scroll min-h-0 flex-1 overflow-y-auto pr-1">
          <p className="text-xs leading-relaxed text-muted-foreground">
            Retrieval answers are instant. Everything else is generated on your device — ask about Marcelo or anything else.
          </p>
          {(preloadState.status === "idle" || preloadState.status === "error") && !busy ? (
            <button
              type="button"
              onClick={loadAskModel}
              className="mt-4 inline-flex min-h-11 items-center bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90"
            >
              Load Local AI (~461 MB)
            </button>
          ) : null}
          {(preloadState.status === "idle" || preloadState.status === "error") && !busy ? (
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Runs 100% on your device — 0 server calls. It warms up in the background once you enter the site, or tap Load to start it now.
            </p>
          ) : null}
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
                    [{message.source === "retrieval" ? "retrieval" : message.source === "fallback" ? "fallback" : message.source === "general" ? "general" : message.source === "tool" ? "tool" : "generated"}]
                  </p>
                  <p className="text-sm leading-relaxed sm:text-base">{message.text}</p>
                  {message.source === "generated" ? (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Generated on your device from the Q&amp;A context only.
                    </p>
                  ) : null}
                  {message.stats ? (
                    <p className="mono mt-2 text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
                      {message.stats.device} · {message.stats.tokPerSec} tok/s · 0 server calls
                    </p>
                  ) : null}
                  {message.action ? (
                    <a
                      href={message.action.href}
                      target="_blank"
                      rel="noreferrer"
                      className="mono mt-3 inline-flex min-h-11 items-center px-1 py-2 text-xs text-accent transition-colors hover:text-foreground"
                    >
                      {message.action.label} ↗
                    </a>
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
          <p className="mt-4 flex items-baseline gap-1 text-sm text-muted-foreground" aria-live="polite">
            <span>{THINKING_VERBS[activityIndex]}</span>
            <span aria-hidden="true" className="inline-flex gap-0.5">
              {[0, 1, 2].map((dot) => (
                <span key={dot} className="thinking-dot" style={{ animationDelay: `${dot * 0.2}s` }}>
                  ·
                </span>
              ))}
            </span>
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
            {preloadState.device ? ` · ${preloadState.device}` : ""}
          </p>
          <p className="shrink-0">
            {status === "loading" || preloadState.status === "loading"
              ? "● Loading…"
              : modelLoaded
                ? "● Ready · 0 server calls"
                : preloadState.status === "error"
                  ? "● Load failed"
                  : "○ Not loaded"}
          </p>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            const sent = query;
            setQuery("");
            void ask(sent);
          }}
          className="mt-3 flex shrink-0 items-center gap-2 border border-border bg-background/60 p-2 focus-within:ring-2 focus-within:ring-accent/60"
        >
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
          Runs locally (WebGPU preferred, WASM fallback). CV answers use the Q&amp;A context only; general answers use
          the model&apos;s own knowledge — a small model can be wrong, so check the CV or LinkedIn for the authoritative
          version.
        </p>
      </div>
    </div>
  );
}
