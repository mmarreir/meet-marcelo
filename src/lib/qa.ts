export type QaEntry = {
  q: string;
  keywords: string[];
  answer: string;
  tab: "summary" | "experience" | "education" | "certs" | "projects";
};

export const QA: QaEntry[] = [
  {
    q: "Hi!",
    keywords: ["hi", "hello", "hey", "sup", "yo", "hiya", "greetings", "good morning", "good afternoon", "good evening"],
    answer:
      "Hi! I'm the portfolio assistant for Marcelo Marreiros. Ask about his experience, skills, projects, education, or certs — or open one of the tabs at the top.",
    tab: "summary",
  },
  {
    q: "Which model powers Ask?",
    keywords: ["qwen", "which model", "what model", "powered by", "llm", "ai model", "local model", "gpt", "chatbot", "ask model"],
    answer:
      "Ask runs Qwen2.5-0.5B-Instruct locally in your browser, with no server or API keys. Matched questions answer instantly from the Q&A set; anything else is generated on your device from those facts only, so a small model can still get things wrong. Check the CV or LinkedIn for the authoritative version.",
    tab: "summary",
  },
  {
    q: "What is your current role?",
    keywords: ["current role", "now working", "current job", "alten", "asml", "software engineer", "position"],
    answer:
      "Marcelo is a Software Engineer at ALTEN (for ASML) since May 2026, focused on build systems and large-scale C++ environments.",
    tab: "experience",
  },
  {
    q: "Where do you live?",
    keywords: ["where do you live", "location", "live", "based", "braga", "portugal", "where are you from"],
    answer: "Marcelo is based in Braga, Portugal.",
    tab: "summary",
  },
  {
    q: "Are you open to relocation or remote work?",
    keywords: ["relocation", "relocate", "remote", "move", "open to work", "available"],
    answer: "Yes. Marcelo is open to remote work and relocation, and is based in Braga, Portugal.",
    tab: "summary",
  },
  {
    q: "What is your tech stack?",
    keywords: ["stack", "tech stack", "technologies", "what stack", "tools", "languages", "frameworks", "c++", "cpp"],
    answer:
      "His core skills are C++, Bazel, gRPC, Protobuf, distributed systems, SQL, build systems, and developer tooling.",
    tab: "summary",
  },
  {
    q: "Who is Marcelo Marreiros?",
    keywords: ["who is marcelo", "about marcelo", "name", "introduce yourself", "bio"],
    answer:
      "Marcelo Marreiros is a software engineer based in Braga, Portugal, focused on build systems, tooling, and production-grade backend integration in large-scale C++ environments.",
    tab: "summary",
  },
  {
    q: "What do you work on day to day?",
    keywords: ["day to day", "daily work", "responsibilities", "what do you do"],
    answer:
      "He works on build systems, development workflows, and tooling in complex C++ codebases, with a focus on large-scale environments at ASML.",
    tab: "experience",
  },
  {
    q: "What experience do you have with Bazel?",
    keywords: ["bazel", "build systems", "builds"],
    answer:
      "At Tlantic for Sonae he maintained Bazel builds in a modular Bazel-based POS architecture and worked on code generation, versioning, and build and deployment workflows.",
    tab: "experience",
  },
  {
    q: "What experience do you have with gRPC and Protobuf?",
    keywords: ["grpc", "protobuf", "protocol buffers", "service contracts", "rpc"],
    answer:
      "He has maintained protobuf contracts and gRPC integrations across modular components at Tlantic, supporting modular communication through Protocol Buffers and gRPC.",
    tab: "experience",
  },
  {
    q: "What C++ experience do you have?",
    keywords: ["c++", "cpp", "cplusplus", "c plus plus"],
    answer:
      "He works in large-scale C++ environments, currently at ASML through ALTEN, and previously in modular C++ architecture work for Sonae POS at Tlantic.",
    tab: "experience",
  },
  {
    q: "What is your Tlantic and Sonae history?",
    keywords: ["tlantic", "sonae", "unifo", "modularization", "pos"],
    answer:
      "He joined Tlantic as an intern in Sep 2020, returned as a trainee in Jul 2024, then became a junior and later an associate software developer on the Unifo Modularization Project for Sonae POS.",
    tab: "experience",
  },
  {
    q: "What is the ASML project?",
    keywords: ["asml project", "asml", "alten"],
    answer:
      "At ALTEN for ASML he works on the ASML project, focused on build systems and large-scale C++ environments and development workflows in complex C++ codebases.",
    tab: "experience",
  },
  {
    q: "What did you do at Braga3DPrint?",
    keywords: ["braga3dprint", "3d printing", "makerworld", "models"],
    answer:
      "As a 3D Printing Engineer from Apr 2023 to Jun 2024 he published 200+ models with 100,000+ downloads and ranked 6th most-followed designer on MakerWorld on Feb 19, 2024.",
    tab: "experience",
  },
  {
    q: "What experience do you have with distributed systems?",
    keywords: ["distributed systems", "distributed", "microservices", "backend"],
    answer:
      "Distributed systems are part of his core skills, alongside C++, Bazel, gRPC, and Protobuf, and he has integrated gRPC and Protobuf across modular backend components.",
    tab: "summary",
  },
  {
    q: "Have you worked on POS modernization?",
    keywords: ["pos modernization", "modernization", "monolith", "modular"],
    answer:
      "Yes. He contributed to migrating from a monolith to a modular C++ architecture at Tlantic for Sonae POS.",
    tab: "experience",
  },
  {
    q: "What tooling have you built?",
    keywords: ["tooling", "static analysis", "formatting", "diagnostics", "developer tooling", "internal tools"],
    answer:
      "He built internal static analysis and formatting tooling, and internal diagnostics tooling for Linux system-level issues across module lifecycle and service behavior at Tlantic.",
    tab: "experience",
  },
  {
    q: "Do you have Linux experience?",
    keywords: ["linux", "system level", "diagnostics", "os"],
    answer:
      "Yes. At Tlantic he built internal diagnostics tooling and resolved Linux system-level issues across module lifecycle and service behavior.",
    tab: "experience",
  },
  {
    q: "Have you worked with React Native?",
    keywords: ["react native", "mobile", "ios", "android", "app"],
    answer:
      "Yes. As a Tlantic intern from Sep 2020 to Aug 2021 he co-developed a mobile POS app using React Native and integrated existing Tlantic services for retail flows.",
    tab: "experience",
  },
  {
    q: "Do you know SQL?",
    keywords: ["sql", "postgres", "postgresql", "database", "databases"],
    answer: "SQL is listed among his core skills, alongside C++, Bazel, gRPC, Protobuf, and build systems.",
    tab: "summary",
  },
  {
    q: "Where did you study?",
    keywords: ["education", "study", "studied", "university", "minho", "degree", "master", "masters"],
    answer:
      "He completed an Integrated Master's in Biomedical Engineering (Medical Informatics) at the University of Minho.",
    tab: "education",
  },
  {
    q: "What was your dissertation or thesis project?",
    keywords: ["dissertation", "thesis", "fmdeploy", "masters project", "research project"],
    answer:
      "His dissertation artifact is fmdeploy, linked from the Education tab as the thesis repo at github.com/mmarreir/fmdeploy.",
    tab: "education",
  },
  {
    q: "What is your publication?",
    keywords: ["publication", "published", "paper", "research", "pcos", "igi global", "machine learning"],
    answer:
      "His IGI Global publication, dated Apr 1, 2022, is Classification of Polycystic Ovary Syndrome Based on Correlation Weight Using Machine Learning. A Random Forest model reached 93.06% accuracy.",
    tab: "projects",
  },
  {
    q: "What certifications do you have?",
    keywords: ["certifications", "certificates", "certified", "credentials"],
    answer:
      "He holds five Anthropic certificates completed in May 2026, plus four older Udemy and Udemy Business certificates in C++, object-oriented design, and React Native.",
    tab: "certs",
  },
  {
    q: "What Anthropic certifications do you have?",
    keywords: ["anthropic", "claude", "ai fluency", "claude code"],
    answer:
      "In May 2026 he completed AI Fluency: Framework & Foundations, Claude Code in Action, Introduction to Claude Cowork, Claude Code 101, and Claude 101, all from Anthropic.",
    tab: "certs",
  },
  {
    q: "What Udemy certifications do you have?",
    keywords: ["udemy", "structural design patterns", "beginning c++", "object oriented"],
    answer:
      "From Udemy and Udemy Business he has certificates in Structural Design Patterns in Modern C++, Object Oriented Programming and Design, Beginning C++ Programming, and React Native.",
    tab: "certs",
  },
  {
    q: "How can I contact you?",
    keywords: ["contact", "email", "reach you", "get in touch", "linkedin"],
    answer: "The best way to contact Marcelo is on LinkedIn at linkedin.com/in/marcelo-marreiros.",
    tab: "summary",
  },
  {
    q: "What is your GitHub?",
    keywords: ["github", "repos", "repositories", "code", "profile"],
    answer: "His GitHub profile is github.com/mmarreir.",
    tab: "summary",
  },
  {
    q: "Where can I find your CV?",
    keywords: ["cv", "resume", "curriculum", "pdf"],
    answer: "A PDF CV is available from the Download CV button on the Summary tab.",
    tab: "summary",
  },
  {
    q: "What is LayerRate?",
    keywords: ["layer-rate", "layerrate", "layer rate", "pricing calculator", "3d print pricing"],
    answer:
      "LayerRate is a pricing calculator for 3D prints that shows material, machine time, power, labor, and failed prints in the quote. Its calculation core takes grams, hours, power, and fees and returns a full cost breakdown.",
    tab: "projects",
  },
  {
    q: "What is nofussqr?",
    keywords: ["nofussqr", "qr", "qr code"],
    answer: "nofussqr is a QR code generator that runs in the browser, so the text and logo stay on the device.",
    tab: "projects",
  },
  {
    q: "What is torrid?",
    keywords: ["torrid", "temperature", "cpu", "gpu", "tray monitor", "vram"],
    answer:
      "torrid is a Windows tray monitor for CPU and GPU temperatures, with hot spot and VRAM readings and toast alerts.",
    tab: "projects",
  },
  {
    q: "What is power-genie?",
    keywords: ["power-genie", "power genie", "power plan", "power plans"],
    answer: "power-genie is a Windows tray tool that switches power plans when a chosen app starts or closes.",
    tab: "projects",
  },
  {
    q: "What is the Bambu Lab connection?",
    keywords: ["bambu", "bambu lab", "a1", "featured"],
    answer:
      "One of his 3D designs was featured in the announcement of the Bambu Lab A1, an announcement that has reached 30M+ views.",
    tab: "projects",
  },
  {
    q: "What is meet-marcelo?",
    keywords: ["meet-marcelo", "this site", "website", "portfolio", "next.js"],
    answer: "meet-marcelo is this terminal-styled portfolio site, built with Next.js 16, React 19, and TypeScript.",
    tab: "projects",
  },
  {
    q: "How long have you worked at Tlantic?",
    keywords: ["how long", "tlantic timeline", "years"],
    answer:
      "He worked at Tlantic as an intern from Sep 2020 to Aug 2021, then returned as a trainee in Jul 2024 and progressed to associate software developer by Feb 2026.",
    tab: "experience",
  },
  {
    q: "Are you a backend engineer?",
    keywords: ["backend", "back end", "backend engineer", "server"],
    answer:
      "He is a software engineer focused on backend integration, build systems, and tooling in large-scale C++ environments, using gRPC and Protobuf across modular components.",
    tab: "summary",
  },
  {
    q: "What languages do you speak?",
    keywords: ["languages", "portuguese", "english", "speak"],
    answer:
      "The site does not list spoken languages. His professional work and publications are in English, and he is based in Portugal.",
    tab: "summary",
  },
];

const STOPWORDS = new Set([
  "a",
  "an",
  "the",
  "is",
  "are",
  "was",
  "were",
  "do",
  "does",
  "did",
  "you",
  "your",
  "i",
  "me",
  "my",
  "to",
  "of",
  "in",
  "on",
  "at",
  "for",
  "and",
  "or",
  "but",
  "what",
  "when",
  "where",
  "who",
  "how",
  "can",
  "could",
  "please",
  "tell",
  "about",
  "with",
  "from",
  "by",
  "as",
  "it",
  "its",
  "this",
  "that",
  "have",
  "has",
  "had",
  "be",
  "been",
  "am",
  "if",
  "any",
  "some",
]);

function tokenize(value: string): string[] {
  return value
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 0 && !STOPWORDS.has(token));
}

function normalizePhrase(value: string): string {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

const GREETING_TOKENS = new Set([
  "hi",
  "hello",
  "hey",
  "sup",
  "yo",
  "hiya",
  "greetings",
  "good",
  "morning",
  "afternoon",
  "evening",
  "there",
  "marcelo",
]);

export function matchQa(query: string): QaEntry | null {
  const normalizedQuery = normalizePhrase(query);
  if (!normalizedQuery) return null;
  // Greeting-only messages (hi / hello / sup / yo, optionally with "Marcelo"
  // or "good morning") are smalltalk: answer from retrieval, never generate.
  const rawTokens = normalizedQuery.split(/[^a-z0-9]+/).filter(Boolean);
  if (
    rawTokens.length > 0 &&
    rawTokens.some((token) => ["hi", "hello", "hey", "sup", "yo", "hiya", "greetings"].includes(token)) &&
    rawTokens.every((token) => GREETING_TOKENS.has(token))
  ) {
    const greeting = QA.find((entry) => entry.q === "Hi!");
    if (greeting) return greeting;
  }
  const queryTokens = new Set(tokenize(query));
  if (queryTokens.size === 0) return null;

  let best: QaEntry | null = null;
  let bestScore = 0;

  for (const entry of QA) {
    // Greetings are handled above; short keywords like "hi"/"yo" would
    // otherwise substring-match inside ordinary words ("this", ...).
    if (entry.q === "Hi!") continue;
    let score = 0;
    const keywordTokens = new Set<string>();
    for (const keyword of entry.keywords) {
      const phrase = normalizePhrase(keyword);
      if (new RegExp(`\\b${phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(normalizedQuery)) {
        score += 4;
      }
      for (const token of tokenize(keyword)) {
        if (token.length >= 3) keywordTokens.add(token);
      }
    }
    for (const token of keywordTokens) {
      if (queryTokens.has(token)) score += 1;
    }
    for (const token of tokenize(entry.q)) {
      if (queryTokens.has(token)) score += 0.5;
    }
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }

  // Require a phrase match (4) or two token hits (2): a single token like
  // "work" is too weak to answer from, and should go to generation with
  // context instead of producing a wrong retrieval answer.
  return bestScore < 2 ? null : best;
}
