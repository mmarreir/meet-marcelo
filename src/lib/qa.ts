import type { TabId } from "@/lib/tabs";

export type QaEntry = {
  q: string;
  keywords: string[];
  answer: string;
  tab: TabId;
};

export const QA: QaEntry[] = [
  {
    q: "Hi!",
    keywords: ["hi", "hello", "hey", "sup", "yo", "hiya", "greetings", "good morning", "good afternoon", "good evening"],
    answer:
      "Hey. I am Marcelo's assistant, and yes, I am on his side. Ask me about his work, his projects, or why you should hire him. Spoiler: the build systems part is the fun bit.",
    tab: "summary",
  },
  {
    q: "Thanks",
    keywords: ["thanks", "thank you", "thx", "appreciate it", "cheers"],
    answer:
      "Anytime. Now go read the Experience tab and message him on LinkedIn. He is the easy part of this whole process.",
    tab: "summary",
  },
  {
    q: "Bye",
    keywords: ["bye", "goodbye", "see you", "see ya", "later", "gtg"],
    answer:
      "Go get him. LinkedIn: linkedin.com/in/marcelo-marreiros. Tell him the chat sent you.",
    tab: "summary",
  },
  {
    q: "Which model powers Ask?",
    keywords: ["qwen", "which model", "what model", "powered by", "llm", "ai model", "local model", "gpt", "chatbot", "ask model", "are you ai", "is this ai"],
    answer:
      "Ask runs Qwen3-0.6B locally in your browser, no server and no API keys. Matched questions answer instantly from the Q&A set. Anything else is generated on your device, so a small model can still get things wrong. For the real version of everything, check the CV or LinkedIn.",
    tab: "summary",
  },
  {
    q: "Who built this site?",
    keywords: ["who built this", "who made this", "who built", "made this site", "site author"],
    answer:
      "Marcelo did. It is a terminal-styled portfolio built with Next.js 16, React 19, and TypeScript. The Ask chat runs a small model entirely in your browser, which he also wired up himself.",
    tab: "projects",
  },
  {
    q: "What is your current role?",
    keywords: ["current role", "now working", "current job", "alten", "asml", "software engineer", "position"],
    answer:
      "Software Engineer at ALTEN, working for ASML, since May 2026. Large scale C++ environments and build systems. It is the job he has been building toward since the internship in 2020.",
    tab: "experience",
  },
  {
    q: "Where do you live?",
    keywords: ["where do you live", "location", "live", "based", "braga", "portugal", "where are you from", "where is braga"],
    answer:
      "Braga, Portugal. Small city in the north, home of the University of Minho, where he did his degree. He is open to remote work and relocation, so the city is a starting point, not a dealbreaker.",
    tab: "summary",
  },
  {
    q: "Are you open to relocation or remote work?",
    keywords: ["relocation", "relocate", "remote", "move", "open to work", "available", "will you move", "remote or onsite", "work from home", "onsite", "hybrid"],
    answer:
      "Yes to both. He is based in Braga and open to remote work and relocation. If your team is somewhere else, that is a conversation starter, not a problem.",
    tab: "summary",
  },
  {
    q: "What is your tech stack?",
    keywords: ["stack", "tech stack", "technologies", "what stack", "tools", "languages", "frameworks", "c++", "cpp"],
    answer:
      "C++, Bazel, gRPC, Protobuf, distributed systems, SQL, build systems, and developer tooling. That is the short list. The long version is in the Experience tab, where every one of those has a real project behind it.",
    tab: "summary",
  },
  {
    q: "Who is Marcelo Marreiros?",
    keywords: ["who is marcelo", "about marcelo", "name", "introduce yourself", "bio", "tell me about yourself", "about you"],
    answer:
      "Marcelo Marreiros. Software engineer in Braga, Portugal, working on build systems, tooling, and backend integration in large scale C++ environments. He went from intern in 2020 to associate developer by 2026, then moved to ALTEN for ASML. He also runs Braga3DPrint on the side, which is where the 200,000+ downloads came from.",
    tab: "summary",
  },
  {
    q: "What do you work on day to day?",
    keywords: ["day to day", "daily work", "responsibilities", "what do you do"],
    answer:
      "Build systems, development workflows, and tooling in complex C++ codebases. At ASML that means keeping large scale environments buildable and sane, which sounds boring until you have tried the alternative.",
    tab: "experience",
  },
  {
    q: "Why should I hire you?",
    keywords: ["why should i hire", "why hire", "sell yourself", "strengths", "best qualities", "good fit", "fit for", "right person", "why marcelo", "hire marcelo"],
    answer:
      "Because he has done the hard, unglamorous part for six years. He took a monolith apart into modules at Tlantic for Sonae POS, kept Bazel builds working, and wired gRPC and Protobuf across services. Now he does the same thing at ASML scale. Hiring him means the build stops being the thing everyone complains about.",
    tab: "experience",
  },
  {
    q: "What are you looking for?",
    keywords: ["looking for", "next role", "ideal job", "what kind of job", "dream job", "want to do"],
    answer:
      "Build systems and large scale C++ work, ideally in distributed systems territory. Remote or relocation is fine. The pattern in his history is clear: if it is complex, old, and everyone avoids it, he is probably already fixing it.",
    tab: "experience",
  },
  {
    q: "How much experience do you have?",
    keywords: ["years of experience", "how much experience", "experience years", "how long have you worked"],
    answer:
      "Five plus years, counting the start. Intern at Tlantic in Sep 2020, back as a trainee in Jul 2024, associate developer by Feb 2026, then ALTEN for ASML in May 2026. Short version: he has been doing this since before most people decided what they wanted.",
    tab: "experience",
  },
  {
    q: "What is your salary expectation?",
    keywords: ["salary", "pay", "compensation", "how much do you want", "expected salary", "salary expectation", "money"],
    answer:
      "Not on the site, and the chat will not invent a number. That is a real conversation. Message him on LinkedIn and he will give you a straight answer.",
    tab: "summary",
  },
  {
    q: "When can you start?",
    keywords: ["when can you start", "availability", "start date", "notice period", "when are you available", "available to start"],
    answer:
      "Not listed here either. Ask on LinkedIn and he will tell you exactly when. I would not guess on your behalf.",
    tab: "summary",
  },
  {
    q: "Do you have work authorization?",
    keywords: ["visa", "work permit", "authorized", "right to work", "sponsorship", "work authorization"],
    answer:
      "Not stated on the site. He is based in Portugal and open to relocation. Confirm the details with him on LinkedIn before you assume anything.",
    tab: "summary",
  },
  {
    q: "What is your weakness?",
    keywords: ["weakness", "weak point", "improve", "downside", "room to grow"],
    answer:
      "He will probably tell you himself, likely over coffee. The honest version: he would rather rebuild a thing properly than patch it forever. At ASML scale that is a feature. On a tight deadline it can be a headache. Ask him about it and see how he handles the question.",
    tab: "experience",
  },
  {
    q: "What experience do you have with Bazel?",
    keywords: ["bazel", "build systems", "builds"],
    answer:
      "At Tlantic for Sonae he maintained Bazel builds in a modular Bazel-based POS architecture, plus code generation, versioning, and build and deployment workflows. Bazel is the first thing people ask about, and for good reason: it is where he spent the most time.",
    tab: "experience",
  },
  {
    q: "What experience do you have with gRPC and Protobuf?",
    keywords: ["grpc", "protobuf", "protocol buffers", "service contracts", "rpc"],
    answer:
      "He maintained protobuf contracts and gRPC integrations across modular components at Tlantic, keeping communication between services consistent. The Service Contracts card in the Summary tab is the short version.",
    tab: "experience",
  },
  {
    q: "What C++ experience do you have?",
    keywords: ["c++", "cpp", "cplusplus", "c plus plus"],
    answer:
      "Large scale C++ environments, full stop. Currently at ASML through ALTEN, before that modular C++ architecture work on Sonae POS at Tlantic. If your codebase is big and old, he has already been in worse ones.",
    tab: "experience",
  },
  {
    q: "What is your Tlantic and Sonae history?",
    keywords: ["tlantic", "sonae", "unifo", "modularization", "pos"],
    answer:
      "Intern in Sep 2020, trainee again in Jul 2024, then junior and associate software developer on the Unifo Modularization Project for Sonae POS. He stayed because the work was real, and the monolith needed taking apart properly.",
    tab: "experience",
  },
  {
    q: "Why did you leave Tlantic?",
    keywords: ["why did you leave tlantic", "why asml", "why alten", "left tlantic", "new job"],
    answer:
      "The site does not say, and I am not going to invent a reason. He moved from Tlantic to ALTEN for ASML in May 2026. Ask him directly, he likes talking about it.",
    tab: "experience",
  },
  {
    q: "What is the ASML project?",
    keywords: ["asml project", "asml", "alten"],
    answer:
      "At ALTEN for ASML he works on the ASML project, focused on build systems and large-scale C++ environments and development workflows in complex C++ codebases. The short version: the biggest environment he has worked in so far.",
    tab: "experience",
  },
  {
    q: "What did you do at Braga3DPrint?",
    keywords: ["braga3dprint", "3d printing", "makerworld", "models", "hobbies", "free time", "what do you do for fun"],
    answer:
      "3D Printing Engineer from Apr 2023 to Jun 2024. He published 200+ models, passed 100,000+ downloads, and was the 6th most-followed designer on MakerWorld on Feb 19, 2024. One design even landed in the Bambu Lab A1 announcement. It was a side project that accidentally became a career highlight.",
    tab: "experience",
  },
  {
    q: "What experience do you have with distributed systems?",
    keywords: ["distributed systems", "distributed", "microservices", "backend"],
    answer:
      "Distributed systems are part of his core skills, alongside C++, Bazel, gRPC, and Protobuf. He has integrated gRPC and Protobuf across modular backend components at Tlantic. He thinks in services and contracts, not in one giant binary.",
    tab: "summary",
  },
  {
    q: "Have you worked on POS modernization?",
    keywords: ["pos modernization", "modernization", "monolith", "modular"],
    answer:
      "Yes. He contributed to migrating from a monolith to a modular C++ architecture at Tlantic for Sonae POS. That is the project that shaped most of what he does now.",
    tab: "experience",
  },
  {
    q: "Did he use AI tools at work?",
    keywords: [
      "copilot",
      "agentic",
      "ai tools",
      "vscode",
      "vs code",
      "qt creator",
      "code editor",
      "agentic workflows",
      "microsoft copilot",
      "did he use ai",
      "has he used copilot",
      "ai at work",
      "knowledge transfer",
    ],
    answer:
      "Yes. At Tlantic he advocated for moving the team from Qt Creator to VS Code and ran knowledge-transfer sessions on the new setup. Most of the team now uses VS Code. During the modularization work, he piloted agentic development workflows with two colleagues, a three-person pilot starting with Microsoft Copilot in VS Code.",
    tab: "experience",
  },
  {
    q: "What tooling have you built?",
    keywords: ["tooling", "static analysis", "formatting", "diagnostics", "developer tooling", "internal tools"],
    answer:
      "Internal static analysis and formatting tooling, plus internal diagnostics tooling for Linux system-level issues across module lifecycle and service behavior at Tlantic. He builds the tools other developers actually use every day.",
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
      "Yes. As a Tlantic intern from Sep 2020 to Aug 2021 he co-developed a mobile POS app using React Native and integrated existing Tlantic services for retail flows. Mobile was the first chapter, build systems became the career.",
    tab: "experience",
  },
  {
    q: "Do you know frontend work?",
    keywords: ["frontend", "front end", "react", "web development", "javascript", "typescript", "next.js", "ui"],
    answer:
      "Frontend is not his main lane, and he will not pretend otherwise. He has shipped a React Native mobile app and built this very site in Next.js, React 19, and TypeScript. If you need a C++ build systems engineer who can also ship a working web app, you are in the right place.",
    tab: "projects",
  },
  {
    q: "Do you know SQL?",
    keywords: ["sql", "postgres", "postgresql", "database", "databases"],
    answer:
      "SQL is listed among his core skills, alongside C++, Bazel, gRPC, Protobuf, and build systems.",
    tab: "summary",
  },
  {
    q: "Do you have testing experience?",
    keywords: ["testing", "unit tests", "test", "qa"],
    answer:
      "Testing is not called out on the site, so I will not invent a testing stack for him. Build systems work means catching breakage early, but ask him directly what his testing setup looks like and he will answer straight.",
    tab: "experience",
  },
  {
    q: "Where did you study?",
    keywords: ["education", "study", "studied", "university", "minho", "degree", "master", "masters"],
    answer:
      "Integrated Master's in Biomedical Engineering, Medical Informatics track, at the University of Minho. He came to software through medical informatics, which is why his background has a research flavor.",
    tab: "education",
  },
  {
    q: "What was your dissertation or thesis project?",
    keywords: ["dissertation", "thesis", "fmdeploy", "masters project", "research project"],
    answer:
      "His dissertation artifact is fmdeploy, linked from the Education tab as the thesis repo at github.com/mmarreir/fmdeploy. Yes, the thesis had a repo. He is that kind of person.",
    tab: "education",
  },
  {
    q: "What is your publication?",
    keywords: ["publication", "published", "paper", "research", "pcos", "igi global", "machine learning"],
    answer:
      "His IGI Global publication, dated Apr 1, 2022, is Classification of Polycystic Ovary Syndrome Based on Correlation Weight Using Machine Learning. A Random Forest model reached 93.06% accuracy. It came out of his degree work, and it still gets asked about.",
    tab: "projects",
  },
  {
    q: "What certifications do you have?",
    keywords: ["certifications", "certificates", "certified", "credentials"],
    answer:
      "Five Anthropic certificates completed in May 2026, plus four older Udemy and Udemy Business certificates in C++, object-oriented design, and React Native. The Anthropic ones are new, and he clearly went all in on AI tooling.",
    tab: "certs",
  },
  {
    q: "What Anthropic certifications do you have?",
    keywords: ["anthropic", "claude", "ai fluency", "claude code"],
    answer:
      "In May 2026 he completed AI Fluency: Framework & Foundations, Claude Code in Action, Introduction to Claude Cowork, Claude Code 101, and Claude 101, all from Anthropic. Five in one month. He was not messing around.",
    tab: "certs",
  },
  {
    q: "What Udemy certifications do you have?",
    keywords: ["udemy", "structural design patterns", "beginning c++", "object oriented"],
    answer:
      "From Udemy and Udemy Business he has certificates in Structural Design Patterns in Modern C++, Object Oriented Programming and Design, Beginning C++ Programming, and React Native. The foundation layer, back when he was still an intern.",
    tab: "certs",
  },
  {
    q: "How can I contact you?",
    keywords: ["contact", "email", "reach you", "get in touch", "linkedin", "email address", "phone", "number", "interview", "schedule a call", "book a meeting"],
    answer:
      "LinkedIn is the door: linkedin.com/in/marcelo-marreiros. No email or phone on the site. Message him there and say what kind of work you have in mind, and he will reply.",
    tab: "summary",
  },
  {
    q: "What is your GitHub?",
    keywords: ["github", "repos", "repositories", "code", "profile", "prove it", "show me"],
    answer:
      "github.com/mmarreir. The Projects tab has the highlights: LayerRate, nofussqr, torrid, power-genie, plus the Bambu A1 feature. Everything there is his, and most of it is open to look at.",
    tab: "summary",
  },
  {
    q: "Where can I find your CV?",
    keywords: ["cv", "resume", "curriculum", "pdf", "download cv"],
    answer:
      "Hit the Download CV button on the Summary tab. PDF, ready to forward to whoever actually makes the hiring decision.",
    tab: "summary",
  },
  {
    q: "What is LayerRate?",
    keywords: ["layer-rate", "layerrate", "layer rate", "pricing calculator", "3d print pricing"],
    answer:
      "LayerRate is a pricing calculator for 3D prints. It shows material, machine time, power, labor, and failed prints in the quote, and the calculation core takes grams, hours, power, and fees and returns a full cost breakdown. It came out of running Braga3DPrint and pricing prints by feel.",
    tab: "projects",
  },
  {
    q: "What is nofussqr?",
    keywords: ["nofussqr", "qr", "qr code"],
    answer:
      "nofussqr is a QR code generator that runs in the browser, so the text and logo stay on the device. No uploads, no account, no tracking. It is the small, useful kind of project he likes.",
    tab: "projects",
  },
  {
    q: "What is torrid?",
    keywords: ["torrid", "temperature", "cpu", "gpu", "tray monitor", "vram"],
    answer:
      "torrid is a Windows tray monitor for CPU and GPU temperatures, with hot spot and VRAM readings and toast alerts. It exists because he got tired of wondering whether his machine was cooking.",
    tab: "projects",
  },
  {
    q: "What is power-genie?",
    keywords: ["power-genie", "power genie", "power plan", "power plans"],
    answer:
      "power-genie is a Windows tray tool that switches power plans when a chosen app starts or closes. Small tool, real annoyance solved.",
    tab: "projects",
  },
  {
    q: "What is the Bambu Lab connection?",
    keywords: ["bambu", "bambu lab", "a1", "featured"],
    answer:
      "One of his 3D designs was featured in the announcement of the Bambu Lab A1, an announcement that has reached 30M+ views. Yes, his model. Yes, he still mentions it. It is a good story and the numbers back it up.",
    tab: "projects",
  },
  {
    q: "What is meet-marcelo?",
    keywords: ["meet-marcelo", "this site", "website", "portfolio", "next.js"],
    answer:
      "meet-marcelo is this terminal-styled portfolio site, built with Next.js 16, React 19, and TypeScript. The Ask chat runs a small model entirely in your browser. He built the whole thing, tabs and all.",
    tab: "projects",
  },
  {
    q: "How long have you worked at Tlantic?",
    keywords: ["how long", "tlantic timeline", "years"],
    answer:
      "He worked at Tlantic as an intern from Sep 2020 to Aug 2021, then returned as a trainee in Jul 2024 and progressed to associate software developer by Feb 2026. Five plus years across the gap, and the work only got bigger.",
    tab: "experience",
  },
  {
    q: "Are you a backend engineer?",
    keywords: ["backend", "back end", "backend engineer"],
    answer:
      "He is a software engineer focused on backend integration, build systems, and tooling in large-scale C++ environments, using gRPC and Protobuf across modular components. Backend is fair to call it, with build systems as the headline.",
    tab: "summary",
  },
  {
    q: "What languages do you speak?",
    keywords: ["languages", "portuguese", "english", "speak"],
    answer:
      "The site does not list spoken languages. His professional work and publications are in English, and he is based in Portugal. Ask him directly if your team works in Portuguese, he will not dodge it.",
    tab: "summary",
  },
  {
    q: "How old are you?",
    keywords: ["how old", "age", "born", "birthday"],
    answer:
      "Not on the site. And no, the chat will not guess. LinkedIn is the door if you need the full picture.",
    tab: "summary",
  },
  {
    q: "Tell me a joke",
    keywords: ["joke", "make me laugh", "funny", "humor"],
    answer:
      "Why do build systems have so many retries? Because the first try is always a vibe check. Anyway, the serious answer is in the Experience tab.",
    tab: "summary",
  },
  {
    q: "What is your superpower?",
    keywords: ["superpower", "super power", "magic trick", "best at"],
    answer:
      "Turning a monolith into modules and a mess of builds into something that actually ships. He has done it at Sonae POS and now at ASML scale.",
    tab: "experience",
  },
  {
    q: "Do you work weekends?",
    keywords: ["weekends", "weekend", "overtime", "hours"],
    answer:
      "Not stated on the site. Build systems people know the answer is usually when the build breaks. Ask him what his availability looks like.",
    tab: "experience",
  },
];

export const STOPWORDS = new Set([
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

export function tokenize(value: string): string[] {
  return value
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 0 && !STOPWORDS.has(token));
}

function normalizePhrase(value: string): string {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

export const GREETING_ENTRY_Q = "Hi!";
const GREETING_ONLY_TRIGGER_TOKENS = new Set(["hi", "hello", "hey", "sup", "yo", "hiya", "greetings"]);
const GREETING_ONLY_ALLOWED_TOKENS = new Set([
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
const PHRASE_MATCH_SCORE = 4;
const KEYWORD_TOKEN_MATCH_SCORE = 1;
const QUESTION_TOKEN_MATCH_SCORE = 0.5;
const MIN_KEYWORD_TOKEN_LENGTH = 3;
const MIN_KEYWORD_HITS = 2;

function qualifiesForRetrieval(phraseMatched: boolean, keywordHits: number): boolean {
  return phraseMatched || keywordHits >= MIN_KEYWORD_HITS;
}

export type KeywordScan = {
  score: number;
  phraseMatched: boolean;
  multiWordPhraseMatched: boolean;
  keywordHits: number;
};

export function scanKeywords(entry: QaEntry, queryTokens: Set<string>, queryLower: string): KeywordScan {
  let score = 0;
  let phraseMatched = false;
  let multiWordPhraseMatched = false;
  const keywordTokens = new Set<string>();
  for (const keyword of entry.keywords) {
    if (new RegExp(`\\b${normalizePhrase(keyword).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(queryLower)) {
      score += PHRASE_MATCH_SCORE;
      phraseMatched = true;
      if (keyword.includes(" ")) multiWordPhraseMatched = true;
    }
    for (const token of tokenize(keyword)) {
      if (token.length >= MIN_KEYWORD_TOKEN_LENGTH) keywordTokens.add(token);
    }
  }
  let keywordHits = 0;
  for (const token of keywordTokens) {
    if (queryTokens.has(token)) {
      score += KEYWORD_TOKEN_MATCH_SCORE;
      keywordHits += 1;
    }
  }
  return { score, phraseMatched, multiWordPhraseMatched, keywordHits };
}

function matchGreetingOnly(normalizedQuery: string): QaEntry | null {
  const rawTokens = normalizedQuery.split(/[^a-z0-9]+/).filter(Boolean);
  if (
    rawTokens.length > 0 &&
    rawTokens.some((token) => GREETING_ONLY_TRIGGER_TOKENS.has(token)) &&
    rawTokens.every((token) => GREETING_ONLY_ALLOWED_TOKENS.has(token))
  ) {
    return QA.find((entry) => entry.q === GREETING_ENTRY_Q) ?? null;
  }
  return null;
}

export function matchQa(query: string): QaEntry | null {
  const normalizedQuery = normalizePhrase(query);
  if (!normalizedQuery) return null;
  const greeting = matchGreetingOnly(normalizedQuery);
  if (greeting) return greeting;
  const queryTokens = new Set(tokenize(query));
  if (queryTokens.size === 0) return null;

  let best: QaEntry | null = null;
  let bestScore = 0;
  let bestQualifiesForRetrieval = false;

  for (const entry of QA) {
    if (entry.q === GREETING_ENTRY_Q) continue;
    const scan = scanKeywords(entry, queryTokens, normalizedQuery);
    let score = scan.score;
    for (const token of tokenize(entry.q)) {
      if (queryTokens.has(token)) score += QUESTION_TOKEN_MATCH_SCORE;
    }
    if (score > bestScore) {
      bestScore = score;
      best = entry;
      bestQualifiesForRetrieval = qualifiesForRetrieval(scan.phraseMatched, scan.keywordHits);
    }
  }

  return best && bestQualifiesForRetrieval ? best : null;
}
