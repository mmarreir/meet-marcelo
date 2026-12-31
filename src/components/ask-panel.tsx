"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowUp, Minus, X } from "lucide-react";
import { QA, matchQa, type QaEntry } from "@/lib/qa";
import { tryTool } from "@/lib/tools";

type TabValue = QaEntry["tab"];

type GeneratedContent = string | Array<{ type?: string; text?: string }>;
type GeneratedMessage = { role?: string; content?: GeneratedContent };
type TextGenPipeline = (
  input: string | Array<{ role: string; content: string }>,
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
      return `Downloading model${progress.file ? `: ${progress.file}` : ""}…`;
    case "initiate":
      return "Decompressing model…";
    case "progress":
      return progress.percent !== null
        ? `Downloading model: ${progress.percent}%`
        : `Downloading model${progress.file ? `: ${progress.file}` : ""}…`;
    case "done":
      return "Warming up the model…";
    default:
      return "Preparing the on-device model…";
  }
}

type Status = "idle" | "loading" | "generating" | "ready" | "error" | "cancelled";

const MODEL_ID = "onnx-community/Qwen3-0.6B-ONNX-OPT";
const TESTED_MODEL_REVISION = "4799e655597b49210adb5c1ebe5b9d3bd04005a0";
const SHADER_F16_FEATURE = "shader-f16";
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

const GENERAL_TEMPERATURE = 0.7;
const GROUNDED_TEMPERATURE = 0.5;
const GENERAL_TOP_P = 0.8;
const GROUNDED_TOP_P = 0.85;
const MODEL_TOP_K = 20;
const MODEL_REPETITION_PENALTY = 1.1;
const MODEL_MAX_NEW_TOKENS = 64;
const ENTERED_FALLBACK_DELAY_MS = 60;
const RAMBLING_GENERAL_ANSWER_MIN_QUESTION_MARKS = 2;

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

function normalizeForComparison(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

const DEGENERATE_MIN_LENGTH = 3;
const DEGENERATE_DOMINANT_CHAR_RATIO = 0.6;
const DEGENERATE_MIN_WORD_COUNT = 6;
const DEGENERATE_MIN_UNIQUE_WORD_RATIO = 0.45;
const DEGENERATE_DOMINANT_WORD_RATIO = 0.3;
const DEGENERATE_MIN_BIGRAM_COUNT = 6;
const DEGENERATE_DOMINANT_BIGRAM_RATIO = 0.25;

function isDegenerateOutput(text: string, query?: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length < DEGENERATE_MIN_LENGTH) return true;
  const echoesQuery =
    query !== undefined && query.length > 0 && normalizeForComparison(trimmed) === normalizeForComparison(query);
  if (echoesQuery) return true;
  const withoutWhitespace = trimmed.replace(/\s+/g, "");
  const charCounts = new Map<string, number>();
  for (const char of withoutWhitespace) charCounts.set(char, (charCounts.get(char) ?? 0) + 1);
  const dominantCharCount = Math.max(...charCounts.values());
  if (dominantCharCount / withoutWhitespace.length > DEGENERATE_DOMINANT_CHAR_RATIO) return true;
  const words = trimmed.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  if (words.length >= DEGENERATE_MIN_WORD_COUNT) {
    const unique = new Set(words).size;
    if (unique / words.length < DEGENERATE_MIN_UNIQUE_WORD_RATIO) return true;
    const wordCounts = new Map<string, number>();
    for (const word of words) wordCounts.set(word, (wordCounts.get(word) ?? 0) + 1);
    if (Math.max(...wordCounts.values()) / words.length > DEGENERATE_DOMINANT_WORD_RATIO) return true;
    const bigrams = words.slice(0, -1).map((word, index) => `${word} ${words[index + 1]}`);
    if (bigrams.length >= DEGENERATE_MIN_BIGRAM_COUNT) {
      const bigramCounts = new Map<string, number>();
      for (const bigram of bigrams) bigramCounts.set(bigram, (bigramCounts.get(bigram) ?? 0) + 1);
      if (Math.max(...bigramCounts.values()) / bigrams.length > DEGENERATE_DOMINANT_BIGRAM_RATIO) return true;
    }
  }
  return false;
}

const DEGENERATE_FALLBACK =
  "That answer came out garbled, so I discarded it. Try asking about experience, skills, projects, education, certs, or contact, or open one of the tabs at the top.";

const GENERAL_FALLBACK =
  "That came out garbled, so I discarded it. Try rephrasing the question, or ask about Marcelo's experience, skills, or projects.";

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

const KEYWORD_WORD_BOUNDARY_MATCH_SCORE = 4;
const KEYWORD_TOKEN_MATCH_SCORE = 1;
const KEYWORD_TOKEN_MIN_LENGTH = 3;
const MIN_KEYWORD_TOKEN_HITS_TO_QUALIFY = 2;
const ANSWER_PREFIX_TIE_BREAK_MIN_TOKEN_LENGTH = 4;
const ANSWER_PREFIX_TIE_BREAK_SCORE = 0.5;
const GREETING_ENTRY_QUESTION = "Hi!";

function matchesKeywordAtWordBoundary(keyword: string, queryLower: string): boolean {
  return new RegExp(`\\b${escapeRegExp(keyword.toLowerCase())}\\b`).test(queryLower);
}

function isMultiWordPhrase(keyword: string): boolean {
  return keyword.includes(" ");
}

function sharesPrefixWith(token: string, other: string): boolean {
  return token.startsWith(other) || other.startsWith(token);
}

function topContextEntries(query: string, limit = 2): QaEntry[] {
  const queryTokens = new Set(tokenize(query));
  const queryLower = query.toLowerCase();
  const scored = QA.map((entry) => {
    let score = 0;
    let multiWordPhraseMatched = false;
    let keywordTokenHits = 0;
    for (const keyword of entry.keywords) {
      if (matchesKeywordAtWordBoundary(keyword, queryLower)) {
        score += KEYWORD_WORD_BOUNDARY_MATCH_SCORE;
        if (isMultiWordPhrase(keyword)) multiWordPhraseMatched = true;
      }
      for (const token of tokenize(keyword)) {
        if (token.length >= KEYWORD_TOKEN_MIN_LENGTH && queryTokens.has(token)) {
          score += KEYWORD_TOKEN_MATCH_SCORE;
          keywordTokenHits += 1;
        }
      }
    }
    for (const token of tokenize(`${entry.q} ${entry.answer}`)) {
      if (
        token.length >= ANSWER_PREFIX_TIE_BREAK_MIN_TOKEN_LENGTH &&
        [...queryTokens].some(
          (queryToken) =>
            queryToken.length >= ANSWER_PREFIX_TIE_BREAK_MIN_TOKEN_LENGTH && sharesPrefixWith(token, queryToken),
        )
      ) {
        score += ANSWER_PREFIX_TIE_BREAK_SCORE;
      }
    }
    return {
      entry,
      score,
      qualifies: multiWordPhraseMatched || keywordTokenHits >= MIN_KEYWORD_TOKEN_HITS_TO_QUALIFY,
    };
  }).sort((a, b) => b.score - a.score);
  return scored
    .filter((item) => item.qualifies && item.entry.q !== GREETING_ENTRY_QUESTION)
    .slice(0, limit)
    .map((item) => item.entry);
}

const GROUNDING_MIN_GENERATED_WORDS = 4;
const GROUNDING_MIN_OVERLAP_RATIO = 0.5;
const GROUNDING_MIN_OVERLAP_WORD_COUNT = 2;

function isGroundedInContext(text: string, contextEntries: QaEntry[]): boolean {
  const contextWords = new Set(
    contextEntries.flatMap((entry) => tokenize(`${entry.q} ${entry.answer} ${entry.keywords.join(" ")}`)),
  );
  const generatedWords = [...new Set(tokenize(text))];
  const overlap = generatedWords.filter((word) => contextWords.has(word)).length;
  return (
    generatedWords.length < GROUNDING_MIN_GENERATED_WORDS ||
    (overlap / generatedWords.length >= GROUNDING_MIN_OVERLAP_RATIO && overlap >= GROUNDING_MIN_OVERLAP_WORD_COUNT)
  );
}

function renderChatPromptWithoutThinking(
  generator: TextGenPipeline,
  messages: Array<{ role: string; content: string }>,
): string | Array<{ role: string; content: string }> {
  try {
    const tokenizer = (generator as unknown as {
      tokenizer: {
        apply_chat_template: (
          input: Array<{ role: string; content: string }>,
          options: Record<string, unknown>,
        ) => string;
      };
    }).tokenizer;
    return tokenizer.apply_chat_template(messages, {
      tokenize: false,
      add_generation_prompt: true,
      enable_thinking: false,
    });
  } catch {
    return messages;
  }
}

const GENERIC_MODEL_ERROR_MESSAGE = "The on-device model could not answer. Try a simpler question.";

function sanitizeGenerationError(caught: unknown): string {
  console.error("ASK generation failed:", caught);
  return GENERIC_MODEL_ERROR_MESSAGE;
}

function stripSpecialTokens(text: string, replacement = ""): string {
  return text.replace(/<\|[^|]*\|>/g, replacement);
}

function cleanGeneratedText(text: string): string {
  return stripSpecialTokens(text.replace(/<think>[\s\S]*?<\/think>/g, "").replace(/<\/?think>/gi, "")).trim();
}

function extractGeneratedText(output: Array<{ generated_text: string | GeneratedMessage[] }>): string {
  const first = output[0];
  if (!first) return "";
  const generated = first.generated_text;
  if (Array.isArray(generated)) {
    const assistant = [...generated].reverse().find((message) => message.role === "assistant");
    if (!assistant) return "";
    const content = assistant.content;
    if (typeof content === "string") return cleanGeneratedText(content);
    if (Array.isArray(content)) {
      return cleanGeneratedText(content.map((part) => part.text ?? "").join(""));
    }
    return "";
  }
  if (typeof generated === "string") {
    const marker = generated.lastIndexOf("<|im_start|>assistant");
    const raw = marker !== -1 ? generated.slice(marker + "<|im_start|>assistant".length) : generated;
    return cleanGeneratedText(raw);
  }
  return "";
}

const MAX_QUERY_LENGTH = 500;

function sanitizeQuery(query: string): string {
  return stripSpecialTokens(query, " ")
    .replace(/<\/?think>/gi, " ")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isSafeActionHref(href: string): boolean {
  try {
    const url = new URL(href);
    return url.protocol === "https:" && url.hostname === "www.google.com";
  } catch {
    return false;
  }
}

async function pickDevice(): Promise<{ device: "webgpu" | "wasm"; dtype: "q4" | "q4f16" }> {
  const gpu = (navigator as unknown as {
    gpu?: { requestAdapter: () => Promise<{ features?: Set<string> } | null> };
  }).gpu;
  if (!gpu) return { device: "wasm", dtype: "q4" };
  try {
    const adapter = await gpu.requestAdapter();
    if (!adapter) return { device: "wasm", dtype: "q4" };
    const adapterSupportsShaderF16 = adapter.features?.has(SHADER_F16_FEATURE) === true;
    return { device: "webgpu", dtype: adapterSupportsShaderF16 ? "q4f16" : "q4" };
  } catch {
    return { device: "wasm", dtype: "q4" };
  }
}

async function loadPipeline(onProgress: (progress: ProgressState) => void): Promise<TextGenPipeline> {
  if (cachedPipeline) return cachedPipeline;
  if (pipelinePromise) return pipelinePromise;

  pipelinePromise = (async () => {
    const { pipeline, env } = await import("@huggingface/transformers");
    env.allowLocalModels = false;
    const { device, dtype } = await pickDevice();
    const useWebGpu = device === "webgpu";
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
    const create = (targetDevice: "webgpu" | "wasm", targetDtype: "q4" | "q4f16") =>
      pipeline("text-generation", MODEL_ID, {
        revision: TESTED_MODEL_REVISION,
        dtype: targetDtype,
        device: targetDevice,
        progress_callback: progressCallback,
      });
    try {
      const loaded = useWebGpu ? await create("webgpu", dtype) : await create("wasm", "q4");
      loadedDevice = useWebGpu ? "webgpu" : "wasm";
      cachedPipeline = loaded as unknown as TextGenPipeline;
      setPreloadState({ status: "ready", progress: null, device: loadedDevice });
    } catch {
      if (!useWebGpu) throw new Error("The on-device model could not be loaded.");
      const loaded = await create("wasm", "q4");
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
  closing = false,
  onMinimize,
  onClose,
  onExited,
  onNavigate,
}: {
  open: boolean;
  desktop?: boolean;
  minimized?: boolean;
  closing?: boolean;
  onMinimize?: () => void;
  onClose: () => void;
  onExited?: () => void;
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
  const inFlightRef = useRef(false);
  const requestRef = useRef(0);
  const messageIdRef = useRef(0);
  const [entered, setEntered] = useState(false);
  const onExitedRef = useRef(onExited);
  const exitCalledRef = useRef(false);

  useEffect(() => {
    onExitedRef.current = onExited;
  }, [onExited]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setEntered(!minimized));
    const enteredFallbackTimer = setTimeout(() => setEntered(!minimized), ENTERED_FALLBACK_DELAY_MS);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(enteredFallbackTimer);
    };
  }, [minimized]);

  useEffect(() => {
    if (!closing) {
      exitCalledRef.current = false;
      return;
    }
    const timer = setTimeout(() => {
      if (!exitCalledRef.current) {
        exitCalledRef.current = true;
        onExitedRef.current?.();
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [closing]);

  useEffect(() => {
    if (open && !minimized) inputRef.current?.focus();
  }, [open, minimized]);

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

  const busy = status === "loading" || status === "generating";

  function pushMessage(message: Omit<ChatMessage, "id">) {
    setThread((previous) => [...previous, { ...message, id: ++messageIdRef.current }].slice(-60));
  }

  async function ask(rawQuery: string) {
    const raw = rawQuery.trim();
    if (!raw || busy || inFlightRef.current) return;
    if (raw.length > MAX_QUERY_LENGTH) {
      pushMessage({
        role: "assistant",
        text: `Please keep questions under ${MAX_QUERY_LENGTH} characters. Short questions get the best answers here.`,
        source: "fallback",
      });
      return;
    }
    const trimmed = sanitizeQuery(rawQuery);
    if (!trimmed) return;
    const requestId = ++requestRef.current;
    cancelledRef.current = false;
    setError(null);
    setProgress(null);
    pushMessage({ role: "user", text: trimmed });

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

    const contextEntries = topContextEntries(trimmed);
    const isGeneral = contextEntries.length === 0;

    function serveBestContextEntry(): boolean {
      const bestRetrievedContextEntry = contextEntries[0];
      if (!bestRetrievedContextEntry) return false;
      pushMessage({
        role: "assistant",
        text: bestRetrievedContextEntry.answer,
        source: "retrieval",
        entry: bestRetrievedContextEntry,
      });
      return true;
    }

    inFlightRef.current = true;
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
        const factsAsPlainList = contextEntries.map((entry) => `- ${entry.answer}`).join("\n");
        messages = [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: "Where is Marcelo based?" },
          { role: "assistant", content: "Marcelo is based in Braga, Portugal." },
          {
            role: "user",
            content: `Use only these facts:\n${factsAsPlainList}\n\nQuestion: ${trimmed}`,
          },
        ];
      }
      const startedAt = performance.now();
      const prompt = renderChatPromptWithoutThinking(generator, messages);
      const output = await generator(prompt, {
        max_new_tokens: MODEL_MAX_NEW_TOKENS,
        temperature: isGeneral ? GENERAL_TEMPERATURE : GROUNDED_TEMPERATURE,
        top_p: isGeneral ? GENERAL_TOP_P : GROUNDED_TOP_P,
        top_k: MODEL_TOP_K,
        repetition_penalty: MODEL_REPETITION_PENALTY,
        do_sample: true,
        return_full_text: false,
      });
      const elapsedSec = (performance.now() - startedAt) / 1000;
      if (cancelledRef.current || requestRef.current !== requestId) return;
      const text = extractGeneratedText(output);
      if (!text) throw new Error("The model returned an empty answer. Try again or ask a simpler question.");
      const wordCountTokenEstimate = text.split(/\s+/).filter(Boolean).length;
      let tokens = wordCountTokenEstimate;
      try {
        const encoded = await (generator as unknown as { tokenizer: (input: string) => Promise<{ input_ids: unknown[] }> }).tokenizer(text);
        if (Array.isArray(encoded.input_ids) && encoded.input_ids.length > 0) tokens = encoded.input_ids.length;
      } catch {}
      const stats = {
        device: loadedDevice ?? "wasm",
        tokPerSec: Math.max(1, Math.round(tokens / Math.max(elapsedSec, 0.01))),
      };
      if (isGeneral && (text.match(/\?/g) ?? []).length >= RAMBLING_GENERAL_ANSWER_MIN_QUESTION_MARKS) {
        pushMessage({ role: "assistant", text: GENERAL_FALLBACK, source: "fallback" });
        setStatus("ready");
        return;
      }
      if (isDegenerateOutput(text, trimmed)) {
        if (!serveBestContextEntry()) {
          pushMessage({ role: "assistant", text: GENERAL_FALLBACK, source: "fallback" });
        }
        setStatus("ready");
        return;
      }
      if (!isGeneral && !isGroundedInContext(text, contextEntries)) {
        if (!serveBestContextEntry()) {
          pushMessage({ role: "assistant", text: DEGENERATE_FALLBACK, source: "fallback" });
        }
        setStatus("ready");
        return;
      }
      pushMessage({ role: "assistant", text, source: isGeneral ? "general" : "generated", stats });
      setStatus("ready");
    } catch (caught) {
      if (cancelledRef.current || requestRef.current !== requestId) return;
      setError(sanitizeGenerationError(caught));
      setStatus("error");
    } finally {
      inFlightRef.current = false;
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
    <div
      className="pointer-events-none fixed inset-0 z-50 flex justify-center bg-black/85 transition-opacity duration-300 sm:inset-x-6 sm:top-[100px] sm:bottom-[61px] md:inset-x-auto md:right-0 md:left-auto md:bg-transparent"
      style={{ opacity: closing ? 0 : entered ? 1 : 0 }}
    >
      <div
        role="dialog"
        aria-modal={desktop ? undefined : true}
        aria-label="Ask about Marcelo"
        aria-hidden={minimized}
        inert={minimized}
        className="panel pointer-events-auto flex h-full w-full max-w-2xl flex-col bg-[hsl(var(--background))] p-4 sm:p-6 md:w-[420px] md:max-w-[440px]"
        style={{
          background: "hsl(var(--card))",
          transform: closing || minimized || !entered ? "translateX(100%)" : "translateX(0)",
          transition: closing || minimized
            ? "transform 200ms cubic-bezier(0.3, 0, 0.8, 0.15)"
            : "transform 300ms cubic-bezier(0.05, 0.7, 0.1, 1)",
        }}
      >
        <div className="mb-4 flex shrink-0 items-center justify-between gap-3">
          <div>
            <p className="mono text-xs uppercase tracking-[0.2em] text-accent">ASK</p>
            <p className="mono mt-1 text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
              Qwen3-0.6B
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
            Retrieval answers are instant. Everything else is generated on your device. Ask about Marcelo, or ask anything else.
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
              Runs on your device, with no server involved. Tap Load to download and start it. After that it stays cached in your browser.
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
                      {message.stats.device} · {message.stats.tokPerSec} tok/s
                    </p>
                  ) : null}
                  {message.action && isSafeActionHref(message.action.href) ? (
                    <a
                      href={message.action.href}
                      target="_blank"
                      rel="noopener noreferrer"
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
          <p className="min-w-0 truncate text-accent">Qwen3-0.6B</p>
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
            maxLength={MAX_QUERY_LENGTH}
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
          This is an exercise in running a very small local model, so expect limited answers. It runs on your device,
          on WebGPU when available and WASM otherwise. CV answers come from the Q&amp;A context only. General answers
          come from the model&apos;s own knowledge, and a model this small can be wrong, so check the CV or LinkedIn for
          the authoritative version.
        </p>
      </div>
    </div>
  );
}
