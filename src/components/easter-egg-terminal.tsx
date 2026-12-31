"use client";

import { useEffect, useRef, useState } from "react";
import { Minus, X } from "lucide-react";
import {
  certifications,
  currentExperience,
  experience,
  publication,
  skills,
} from "@/lib/content";

type FileNode = { type: "file"; content: string[] };
type DirNode = { type: "dir"; children: Record<string, Node> };
type Node = FileNode | DirNode;

const TAB_IDS = ["summary", "experience", "education", "certs", "projects"] as const;
type TabIdValue = (typeof TAB_IDS)[number];
const PANEL_ENTER_FALLBACK_MS = 60;

function file(content: string | string[]): FileNode {
  return { type: "file", content: Array.isArray(content) ? content : content.split("\n") };
}

function dir(children: Record<string, Node>): DirNode {
  return { type: "dir", children };
}

const TREE: DirNode = dir({
  "README.md": file(
    "meet-marcelo shell. Read-only.\nType help for the command list.\nType open <tab> to jump to a tab.\nTry: ls -la, cat summary.txt, grep -r Braga .",
  ),
  ".secret.txt": file("Nothing here. Just a dotfile, so ls -a has something to find."),
  "summary.txt": file(
    "Marcelo Marreiros\nSoftware Engineer\nBraga, Portugal. Open to remote work and relocation.\nC++ | Build Systems | Bazel | gRPC | Distributed Systems\n" +
      `Current role: ${currentExperience.role} at ${currentExperience.company} (${currentExperience.period})`,
  ),
  "experience": dir({
    "alten.txt": file(
      `${currentExperience.role}\n${currentExperience.company}\n${currentExperience.period}\n` +
        currentExperience.bullets.join("\n"),
    ),
    "tlantic.txt": file(
      experience
        .filter((item) => item.company === "Tlantic (for Sonae)")
        .map((item) => `${item.role}\n${item.company}\n${item.period}\n${item.bullets.join("\n")}`)
        .join("\n\n"),
    ),
    "braga3dprint.txt": file(
      experience
        .filter((item) => item.company === "Braga3DPrint")
        .map((item) => `${item.role}\n${item.company}\n${item.period}\n${item.bullets.join("\n")}`)
        .join("\n\n"),
    ),
  }),
  "skills.txt": file(skills.map((skill) => skill.label).join("\n")),
  "education": dir({
    "masters.txt": file(
      "Integrated Master's in Biomedical Engineering (Medical Informatics)\nUniversity of Minho",
    ),
    "fmdeploy.txt": file("Dissertation project: fmdeploy\nhttps://github.com/mmarreir/fmdeploy"),
  }),
  "certs.txt": file(
    certifications.map((cert) => `${cert.title} - ${cert.issuer} (${cert.issued})`).join("\n"),
  ),
  "projects": dir({
    "layer-rate.txt": file(
      "LayerRate\nA pricing calculator for 3D prints that shows material, machine time, power, labor, and failed prints in the quote.\nhttps://github.com/mmarreir/layer-rate\nhttps://github.com/mmarreir/layer-rate-core",
    ),
    "nofussqr.txt": file(
      "nofussqr\nA QR code generator that runs in the browser, so the text and logo stay on the device.\nhttps://github.com/mmarreir/nofussqr",
    ),
    "torrid.txt": file(
      "torrid\nA Windows tray monitor for CPU and GPU temperatures, with hot spot and VRAM readings and toast alerts.\nhttps://github.com/mmarreir/torrid",
    ),
    "power-genie.txt": file(
      "power-genie\nA Windows tray tool that switches power plans when a chosen app starts or closes.\nhttps://github.com/mmarreir/power-genie",
    ),
    "publication.txt": file(
      `${publication.title}\n${publication.publisher} - ${publication.date}\n${publication.summary}\n${publication.link}`,
    ),
    "bambu-lab.txt": file(
      "One of my 3D designs was featured in the announcement of the Bambu Lab A1, an announcement that has reached 30M+ views.",
    ),
  }),
  "contact.txt": file("LinkedIn: https://www.linkedin.com/in/marcelo-marreiros/\nGitHub: https://github.com/mmarreir"),
  "cv.pdf": file("Binary file. Use the Download CV button on the SUMMARY tab."),
  "whoami": file("marcelo"),
});

const HELP_LINES = [
  "Navigation",
  "  ls [-laR] [path]      List a directory",
  "  cd <dir|..|~|->       Change directory",
  "  pwd                   Print the current directory",
  "  tree [path]           Show the directory tree",
  "",
  "Reading files",
  "  cat [-n] <file>       Print a file",
  "  head -n N <file>      Print the first N lines",
  "  tail -n N <file>      Print the last N lines",
  "  wc [-lwc] <file>      Count lines, words, and bytes",
  "  sort [-rn] <file>     Sort the lines of a file",
  "  uniq [-c] <file>      Drop adjacent duplicate lines",
  "  file <path>           Say what a path is",
  "  stat <path>           Show size and type for a path",
  "",
  "Searching",
  "  grep [-in] <pat> <file>  Find lines that match",
  "  grep -r <pat> [dir]      Search every file under a directory",
  "  find [path] -name <pat>  Find entries by name",
  "",
  "System",
  "  whoami, hostname, id  Who you are, and where",
  "  uname [-a]            System name",
  "  date [format]         Print the date and time",
  "  env, printenv         Show shell variables",
  "  history               Show commands you have run",
  "  man <command>         Read a short manual page",
  "",
  "This site",
  "  open <tab>            Open a tab: summary, experience, education, certs, projects",
  "  banner                Show the shell banner",
  "  help                  Show this help",
  "  clear, exit           Clear the screen, or close the shell",
  "",
  "Pipes work: ls | wc -l, cat summary.txt | grep -i braga",
];

function manPage(name: string, synopsis: string, description: string[], options: string[] = []): string[] {
  return [
    `${name} - ${description[0]}`,
    "",
    "SYNOPSIS",
    `    ${synopsis}`,
    "",
    "DESCRIPTION",
    ...description.map((line) => `    ${line}`),
    ...(options.length > 0 ? ["", "OPTIONS", ...options.map((line) => `    ${line}`)] : []),
  ];
}

const MANUAL: Record<string, string[]> = {
  help: manPage("help", "help", ["Print the list of commands this shell knows."]),
  ls: manPage("ls", "ls [-laRh] [path]", ["List the entries in a directory. Directories get a trailing slash."], [
    "-l   Long listing, with permissions and size.",
    "-a   Include dotfiles, plus . and ..",
    "-h   Human-readable sizes with -l.",
    "-R   List every subdirectory, too.",
    "-1   One entry per line. That is the default here.",
  ]),
  cd: manPage("cd", "cd [dir|..|~|-]", ["Change the current directory."], [
    "No argument, or ~, goes home.",
    ".. goes to the parent directory.",
    "- goes to the directory you came from.",
  ]),
  pwd: manPage("pwd", "pwd", ["Print the full path of the current directory."]),
  tree: manPage("tree", "tree [path]", ["Print a directory tree starting at path, or at the current directory."]),
  cat: manPage("cat", "cat [-n] <file>...", ["Print the contents of one or more files."], [
    "-n   Number every line.",
  ]),
  head: manPage("head", "head [-n N|-c N] <file>", ["Print the start of a file."], [
    "-n N   Print the first N lines. Default is 10.",
    "-c N   Print the first N bytes.",
  ]),
  tail: manPage("tail", "tail [-n N|-c N] <file>", ["Print the end of a file."], [
    "-n N   Print the last N lines. Default is 10.",
    "-c N   Print the last N bytes.",
  ]),
  wc: manPage("wc", "wc [-lwcL] <file>...", ["Count lines, words, and bytes in files."], [
    "-l   Lines only.", "-w   Words only.", "-c   Bytes only.", "-L   Longest line only.",
  ]),
  sort: manPage("sort", "sort [-rn] <file>", ["Print the lines of a file in order."], [
    "-r   Reverse the order.", "-n   Compare numbers instead of text.", "-u   Drop duplicate lines.",
  ]),
  uniq: manPage("uniq", "uniq [-cd] <file>", ["Drop lines that repeat the line before them."], [
    "-c   Prefix each line with how many times it appeared.",
    "-d   Print only lines that appeared more than once.",
  ]),
  grep: manPage("grep", "grep [-invc] <pattern> <file> | grep -r <pattern> [dir]", ["Print lines that match a pattern."], [
    "-i   Ignore case.", "-n   Number the matching lines.",
    "-c   Print only the count of matches.", "-v   Print lines that do not match.",
    "-r   Search every file under a directory.",
  ]),
  find: manPage("find", "find [path] [-type f|d] [-name <pattern>]", ["Find entries under a path."], [
    "-type f   Files only.", "-type d   Directories only.",
    "-name <pattern>   Match names. Use * for any run of characters.",
  ]),
  whoami: manPage("whoami", "whoami", ["Print the current user. It is marcelo."]),
  hostname: manPage("hostname", "hostname", ["Print the host name."]),
  id: manPage("id", "id", ["Print the user and group IDs."]),
  uname: manPage("uname", "uname [-asnrm]", ["Print system names."], [
    "-a   All of them.", "-s   System name.", "-n   Host name.",
    "-r   Release.", "-m   Machine.",
  ]),
  date: manPage("date", "date [format] [-u]", ["Print the current date and time."], [
    "format uses codes like %Y-%m-%d %H:%M:%S. See man date on a real machine for the full list.",
    "-u   Print UTC time.",
  ]),
  env: manPage("env", "env", ["Print the shell variables."]),
  printenv: manPage("printenv", "printenv [name...]", ["Print one variable, or all of them with no argument."]),
  echo: manPage("echo", "echo [text...]", ["Print text. $HOME, $PWD, $USER and friends expand like a real shell."]),
  history: manPage("history", "history [N] | history -c", ["Show the commands you have run."], [
    "N shows only the last N commands.", "-c clears the history.",
  ]),
  man: manPage("man", "man <command>", ["Print a short manual page for a command."]),
  type: manPage("type", "type <command>", ["Say whether a name is a shell builtin here."]),
  which: manPage("which", "which <command>", ["Builtins have no path to show, so this says so."]),
  open: manPage("open", "open <tab>", ["Open one of the site tabs."], [
    "Tabs: summary, experience, education, certs, projects.",
  ]),
  banner: manPage("banner", "banner", ["Print the shell banner."]),
  clear: manPage("clear", "clear", ["Clear the screen. Ctrl+L does the same."]),
  exit: manPage("exit", "exit", ["Close the terminal. Ctrl+D on an empty line does the same."]),
};

const COMMANDS = [
  "help", "?", "ls", "ll", "la", "cd", "pwd", "tree",
  "cat", "head", "tail", "wc", "sort", "uniq", "file", "stat",
  "grep", "find", "whoami", "hostname", "id", "uname",
  "date", "env", "printenv", "echo", "history", "man", "type", "which",
  "banner", "neofetch", "open", "clear", "reset", "exit", "quit", "logout",
] as const;

const ALIASES: Record<string, string[]> = {
  "?": ["help"],
  ll: ["ls", "-l"],
  la: ["ls", "-a"],
  reset: ["clear"],
  quit: ["exit"],
  logout: ["exit"],
  neofetch: ["banner"],
};

const PATH_MODE: Record<string, "dirs" | "files" | "all"> = {
  cd: "dirs", cat: "files", head: "files", tail: "files", ls: "all",
  wc: "files", sort: "files", uniq: "files", file: "files", stat: "files",
};

type OutLine = { text: string; tone?: "error" | "dim" | "accent" };
type Line = OutLine & { id: number; input?: boolean; prompt?: string };

let lineId = 0;
function makeLine(text: string, input = false, tone?: OutLine["tone"], prompt?: string): Line {
  lineId += 1;
  return { id: lineId, text, input, tone, prompt };
}

function absPath(cwd: string[]): string {
  return "/home/marcelo" + (cwd.length ? `/${cwd.join("/")}` : "");
}

function displayPath(cwd: string[]): string {
  return cwd.length === 0 ? "~" : `~/${cwd.join("/")}`;
}

function resolvePath(cwd: string[], arg: string): string[] | null {
  if (arg === "" || arg === "~" || arg === "/") return [];
  const absolute = arg.startsWith("/") || arg === "~" || arg.startsWith("~/");
  let parts = absolute ? [] : cwd.slice();
  for (const segment of arg.split("/")) {
    if (segment === "" || segment === ".") continue;
    if (segment === "..") {
      if (parts.length === 0) return null;
      parts.pop();
    } else if (segment === "~") {
      parts = [];
    } else {
      parts.push(segment);
    }
  }
  return parts;
}

function lookup(parts: string[]): Node | null {
  let node: Node = TREE;
  for (const part of parts) {
    if (node.type !== "dir") return null;
    const next: Node | undefined = node.children[part];
    if (!next) return null;
    node = next;
  }
  return node;
}

function fileText(node: FileNode): string {
  return node.content.join("\n") + (node.content.length ? "\n" : "");
}

function byteLength(node: FileNode): number {
  return fileText(node).length;
}

function humanSize(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace(/\.0$/, "")}K`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, "")}M`;
}

function longestCommonPrefix(values: string[]): string {
  if (values.length === 0) return "";
  let prefix = values[0];
  for (const value of values.slice(1)) {
    let index = 0;
    while (index < prefix.length && index < value.length && prefix[index] === value[index]) index += 1;
    prefix = prefix.slice(0, index);
    if (!prefix) break;
  }
  return prefix;
}

function completePathCandidates(cwd: string[], partial: string, mode: "dirs" | "files" | "all"): string[] | null {
  const lastSlash = partial.lastIndexOf("/");
  const parentPart = lastSlash === -1 ? "" : partial.slice(0, lastSlash);
  const base = lastSlash === -1 ? partial : partial.slice(lastSlash + 1);
  const parent = lastSlash === -1 ? cwd.slice() : resolvePath(cwd, parentPart === "" ? "/" : parentPart);
  if (!parent) return null;
  const node = lookup(parent);
  if (!node || node.type !== "dir") return null;
  const lowerBase = base.toLowerCase();
  return Object.entries(node.children)
    .filter(([name, child]) => {
      if (!name.toLowerCase().startsWith(lowerBase)) return false;
      if (mode === "dirs") return child.type === "dir";
      if (mode === "files") return child.type === "file";
      return true;
    })
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, child]) => (child.type === "dir" ? `${name}/` : name));
}

function levenshtein(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const temp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = temp;
    }
  }
  return row[b.length];
}

function suggest(command: string): string | null {
  let best: string | null = null;
  let bestScore = 3;
  for (const candidate of COMMANDS) {
    const score = levenshtein(command, candidate);
    if (score < bestScore) {
      bestScore = score;
      best = candidate;
    }
  }
  return best;
}

type Token = { kind: "word"; value: string } | { kind: "op"; value: "|" | ";" | "&&" | "||" };

function tokenize(raw: string): { tokens: Token[] } | { error: string } {
  const tokens: Token[] = [];
  let currentWord = "";
  let wordInProgress = false;
  let openQuote: "'" | '"' | null = null;
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (openQuote === "'") {
      if (ch === "'") openQuote = null;
      else currentWord += ch;
      continue;
    }
    if (openQuote === '"') {
      if (ch === '"') openQuote = null;
      else if (ch === "\\" && i + 1 < raw.length) {
        currentWord += raw[++i];
      } else currentWord += ch;
      continue;
    }
    if (ch === "'" || ch === '"') {
      openQuote = ch;
      wordInProgress = true;
    } else if (/\s/.test(ch)) {
      if (wordInProgress) {
        tokens.push({ kind: "word", value: currentWord });
        currentWord = "";
        wordInProgress = false;
      }
    } else if (ch === "|" || ch === ";" || ch === "&") {
      if (wordInProgress) {
        tokens.push({ kind: "word", value: currentWord });
        currentWord = "";
        wordInProgress = false;
      }
      if (ch === "&") {
        if (raw[i + 1] !== "&") return { error: "syntax error near unexpected token `&'" };
        tokens.push({ kind: "op", value: "&&" });
        i += 1;
      } else if (ch === "|" && raw[i + 1] === "|") {
        tokens.push({ kind: "op", value: "||" });
        i += 1;
      } else {
        tokens.push({ kind: "op", value: ch });
      }
    } else if (ch === "\\" && i + 1 < raw.length) {
      currentWord += raw[++i];
      wordInProgress = true;
    } else {
      currentWord += ch;
      wordInProgress = true;
    }
  }
  if (openQuote) return { error: `syntax error: unterminated ${openQuote === "'" ? "single" : "double"} quote` };
  if (wordInProgress) tokens.push({ kind: "word", value: currentWord });
  return { tokens };
}

type Segment = { pipes: Token[][]; connector: ";" | "&&" | "||" | null };

function splitSegments(tokens: Token[]): Segment[] {
  const segments: Segment[] = [];
  let pipes: Token[][] = [[]];
  let connector: Segment["connector"] = null;
  for (const token of tokens) {
    if (token.kind === "op" && token.value !== "|") {
      segments.push({ pipes, connector });
      pipes = [[]];
      connector = token.value;
    } else if (token.kind === "op") {
      pipes.push([]);
    } else {
      pipes[pipes.length - 1].push(token);
    }
  }
  segments.push({ pipes, connector });
  return segments.filter((segment) => segment.pipes.some((pipe) => pipe.length > 0));
}

function scanForbiddenSyntax(raw: string): "redirection" | "substitution" | "background" | null {
  let openQuote: "'" | '"' | null = null;
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (openQuote === "'") {
      if (ch === "'") openQuote = null;
      continue;
    }
    if (openQuote === '"') {
      if (ch === '"') openQuote = null;
      else if (ch === "\\") i += 1;
      else if (ch === "`" || (ch === "$" && raw[i + 1] === "(")) return "substitution";
      continue;
    }
    if (ch === "'" || ch === '"') openQuote = ch;
    else if (ch === ">" || ch === "<") return "redirection";
    else if (ch === "`" || (ch === "$" && raw[i + 1] === "(")) return "substitution";
    else if (ch === "&" && raw[i + 1] !== "&") return "background";
  }
  return null;
}

function expandHistory(raw: string, history: string[]): string | null {
  const trimmed = raw.trimStart();
  if (!trimmed.startsWith("!")) return raw;
  if (trimmed === "!!") return history[history.length - 1] ?? null;
  const match = trimmed.match(/^!(\d+)/);
  if (match) {
    const entry = history[Number(match[1]) - 1];
    return entry ?? null;
  }
  const matchPrefix = trimmed.match(/^!(\S+)/);
  if (matchPrefix) {
    const found = [...history].reverse().find((entry) => entry.startsWith(matchPrefix[1]));
    return found ?? null;
  }
  return null;
}

type Ctx = { cwd: string[]; prevCwd: string[] | null; lastStatus: number };

function envFor(ctx: Ctx): Record<string, string> {
  return {
    HOME: "/home/marcelo",
    USER: "marcelo",
    LOGNAME: "marcelo",
    PWD: absPath(ctx.cwd),
    OLDPWD: ctx.prevCwd ? absPath(ctx.prevCwd) : "",
    SHELL: "/bin/meet-marcelo-shell",
    HOSTNAME: "meet-marcelo.vercel.app",
    TERM: "xterm-256color",
    LANG: "en_US.UTF-8",
    EDITOR: "none",
    PATH: "/usr/local/bin:/usr/bin:/bin",
    "0": "meet-marcelo-shell",
  };
}

function expandVars(word: string, ctx: Ctx): string {
  return word.replace(/\$\{([^}]+)\}|\$([A-Za-z_][A-Za-z0-9_]*|\d+|\?|\$)/g, (_m, braced, plain) => {
    const name = braced ?? plain;
    if (name === "?") return String(ctx.lastStatus);
    if (name === "$") return "4242";
    return envFor(ctx)[name] ?? "";
  });
}

const rotatingReplyIndexByCategory = new Map<string, number>();

function nextRotatingReply(category: string, rotatingReplies: string[]): string {
  const nextReplyIndex = rotatingReplyIndexByCategory.get(category) ?? 0;
  rotatingReplyIndexByCategory.set(category, nextReplyIndex + 1);
  return rotatingReplies[nextReplyIndex % rotatingReplies.length];
}

const BLOCKED_COMMAND_REPLIES: Record<string, string[]> = {
  rm: [
    "rm is blocked here. Nothing gets deleted, not even the typo you just made.",
    "Nope. This tree stays exactly as it was when the page loaded.",
    "That file is load-bearing. It holds up the whole portfolio.",
    "Deletion is disabled. The trash can is decorative.",
  ],
  rmRf: [
    "rm -rf would still leave this page standing. The server is just static files.",
    "Careful with that one on a real machine. Here it only prints this line.",
    "The whole tree survives. It is rebuilt from the source on every visit.",
    "Nice try. There is no root directory to take out from under you.",
  ],
  sudo: [
    "You are already marcelo. There is no root account to become here.",
    "Permission denied, and no password prompt either. Nothing here needs one.",
    "sudo does not help. The files are read-only by design.",
    "Nice try. The admin of this page is also the person typing, and they said no.",
  ],
  sandwich: [
    "The kitchen is not part of this filesystem.",
    "The sandwich order went nowhere. Try the contact links instead.",
    "Denied. Even with sudo, lunch stays on the other side of the screen.",
    "That one is real in some shells. This one only pretends.",
  ],
  shutdown: [
    "Shutdown refused. A static page does not really power down.",
    "It would come straight back. The server never went anywhere.",
    "No power button here. Close the tab if you want it gone.",
    "Rebooting would only reload the same portfolio.",
  ],
  curl: [
    "Outbound requests are off. This page fetches nothing for you.",
    "No network calls from the shell. The links on the tabs do the fetching.",
    "curl is blocked. If you want the URL, run cat contact.txt.",
    "That would leave the browser. Everything useful stays on this page.",
  ],
  git: [
    "This copy is read-only. Commit from your own machine.",
    "Pushing from a portfolio page would be a party trick, not a workflow.",
    "The repo lives on GitHub. Clone it there and work properly.",
    "No writes here. Read-only means read-only, even for git.",
  ],
  editor: [
    "No editor in a read-only shell. cat the file, then close the tab.",
    "Opening vim here would be a joke, and a long one. Use cat instead.",
    "Editors need a place to save. This page does not keep changes.",
    "nano, vim, same answer: read with cat, leave with exit.",
  ],
  chmod: [
    "Permissions do not change here. Everything stays readable by everyone.",
    "chmod 777 is a bad habit on a real machine, and useless on this one.",
    "Ownership stays with marcelo. The files are display copies.",
    "No mode changes. The listing was written when the page was built.",
  ],
  kill: [
    "Process 1 is the portfolio. It stays up.",
    "Nothing to kill. There are no background jobs in this shell.",
    "That PID does not exist here. The only process is this page.",
    "Kill denied. The tab closes when you say so, not when a signal does.",
  ],
  disk: [
    "Disk tools are blocked. There is no disk behind this page.",
    "mkfs on a read-only filesystem would be very quiet, then nothing would happen.",
    "No partitions to reformat. The storage is a folder of text files.",
    "That command could ruin a real machine. Here it only prints this line.",
  ],
  write: [
    "Writing is disabled. This tree only exists to be read.",
    "That change would vanish on refresh, so the shell does not pretend.",
    "Read-only means the page stays the same for every visitor.",
    "No new files here. If it is worth keeping, it belongs in the repo.",
  ],
  network: [
    "Network tools are off. This shell stays on the page.",
    "No packets leave the browser from here.",
    "If you need a server, the footer already lists the host.",
    "ping is for real machines. This one answers with a page load.",
  ],
  system: [
    "System changes are blocked. This is a portfolio, not a server.",
    "Installing software here would not survive a refresh.",
    "The page is already built. No package manager needed.",
    "No services to manage. Everything runs from one static site.",
  ],
  redirect: [
    "Redirection is off. Output goes to the screen and stays there.",
    "No files get written from this shell, not even a redirect.",
    "The > sign is decoration here. Use cat to read instead.",
    "Output lands here and nowhere else. That keeps the page honest.",
  ],
  substitution: [
    "Command substitution is off. This shell runs one line at a time.",
    "No nested commands. Run the inner one first, then use its output.",
    "Pipes do the chaining here. $() does not.",
  ],
  background: [
    "Background jobs are off. Everything runs in the open, in order.",
    "No & at the end. Wait for the line, then type the next one.",
    "There is nothing to run behind the scenes.",
  ],
  generic: [
    "That one is not available in this read-only shell.",
    "Blocked. Type help for what this shell actually does.",
    "No. The shell only reads, lists, and opens tabs.",
    "Not in this build. The page keeps it small on purpose.",
  ],
};

function dangerousReply(words: string[], raw: string): string | null {
  const command = (words[0] ?? "").toLowerCase();
  const rest = words.slice(1).join(" ").toLowerCase();
  const has = (...names: string[]) => names.includes(command);
  if (has("rm", "shred", "unlink")) {
    const aggressive = raw.includes("-rf") || raw.includes("--no-preserve-root");
    return nextRotatingReply(aggressive ? "rmRf" : "rm", aggressive ? BLOCKED_COMMAND_REPLIES.rmRf : BLOCKED_COMMAND_REPLIES.rm);
  }
  if (command === "sudo") {
    if (/sandwich|lunch|coffee|pizza|food/.test(rest)) return nextRotatingReply("sandwich", BLOCKED_COMMAND_REPLIES.sandwich);
    return nextRotatingReply("sudo", BLOCKED_COMMAND_REPLIES.sudo);
  }
  if (has("shutdown", "reboot", "poweroff", "halt", "init")) return nextRotatingReply("shutdown", BLOCKED_COMMAND_REPLIES.shutdown);
  if (has("curl", "wget", "fetch")) return nextRotatingReply("curl", BLOCKED_COMMAND_REPLIES.curl);
  if (command === "git" && rest !== "" && !["status", "log", "branch", "--help", "-h"].includes(rest.split(/\s+/)[0] ?? "")) return nextRotatingReply("git", BLOCKED_COMMAND_REPLIES.git);
  if (has("vim", "vi", "nvim", "nano", "emacs", "code", "gedit")) return nextRotatingReply("editor", BLOCKED_COMMAND_REPLIES.editor);
  if (has("chmod", "chown", "chgrp")) return nextRotatingReply("chmod", BLOCKED_COMMAND_REPLIES.chmod);
  if (has("kill", "pkill", "killall")) return nextRotatingReply("kill", BLOCKED_COMMAND_REPLIES.kill);
  if (has("dd", "mkfs", "mke2fs", "mkswap", "fdisk", "parted", "format", "wipefs")) return nextRotatingReply("disk", BLOCKED_COMMAND_REPLIES.disk);
  if (has("mkdir", "touch", "cp", "mv", "rmdir", "install", "truncate", "sed")) return nextRotatingReply("write", BLOCKED_COMMAND_REPLIES.write);
  if (has("ping", "ssh", "telnet", "nc", "netcat", "dig", "nslookup", "host", "traceroute")) return nextRotatingReply("network", BLOCKED_COMMAND_REPLIES.network);
  if (has("apt", "apt-get", "dnf", "brew", "npm", "pip", "pip3", "yarn", "pnpm", "systemctl", "service", "crontab", "mount", "umount", "passwd", "useradd", "usermod")) return nextRotatingReply("system", BLOCKED_COMMAND_REPLIES.system);
  return null;
}

const BANNER_LINES = [
  "███╗   ███╗███╗   ███╗",
  "████╗ ████║████╗ ████║",
  "██╔███╔██║██╔███╔██║",
  "██║╚██╔╝║██║╚██╔╝║",
  "██║ ╚═╝ ║██║ ╚═╝ ║",
  "",
  "marcelo@meet-marcelo",
  "OS: meet-marcelo web shell",
  "Shell: meet-marcelo-shell",
  "Location: Braga, Portugal",
  "Tabs: summary, experience, education, certs, projects",
  "Filesystem: read-only",
  "",
  "Type help for the command list.",
];

type ExecResult = {
  lines: OutLine[];
  status: number;
  cwd?: string[];
  prevCwd?: string[] | null;
  close?: boolean;
  clear?: boolean;
  clearHistory?: boolean;
  openTab?: TabIdValue;
};

function ok(lines: (string | OutLine)[], status = 0): ExecResult {
  return { lines: lines.map((line) => (typeof line === "string" ? { text: line } : line)), status };
}

function err(message: string, status = 1): ExecResult {
  return { lines: [{ text: message, tone: "error" }], status };
}

function parseFlags(args: string[], allowed: string): { flags: Set<string>; rest: string[]; bad?: string } {
  const flags = new Set<string>();
  const rest: string[] = [];
  for (const arg of args) {
    if (arg.length > 1 && arg.startsWith("-") && arg !== "-") {
      for (const ch of arg.slice(1)) {
        if (!allowed.includes(ch)) return { flags, rest, bad: ch };
        flags.add(ch);
      }
    } else rest.push(arg);
  }
  return { flags, rest };
}

function inputLines(
  ctx: Ctx,
  fileArg: string | undefined,
  command: string,
  stdin: string[] | null,
): { ok: true; lines: string[] } | ExecResult {
  if (fileArg === undefined) {
    if (stdin !== null) return { ok: true, lines: stdin };
    return err(`${command}: missing file argument`);
  }
  if (fileArg === "-") return { ok: true, lines: stdin ?? [] };
  const resolved = resolvePath(ctx.cwd, fileArg);
  const node = resolved ? lookup(resolved) : null;
  if (!node) return err(`${command}: ${fileArg}: No such file or directory`);
  if (node.type === "dir") return err(`${command}: ${fileArg}: Is a directory`);
  return { ok: true, lines: node.content };
}

function parseHeadTail(args: string[], command: string): { kind: "lines" | "bytes"; count: number; file?: string } | ExecResult {
  let kind: "lines" | "bytes" = "lines";
  let count = 10;
  let file: string | undefined;
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === "-n" || arg === "-c") {
      const value = Number(args[i + 1]);
      if (!Number.isFinite(value) || value < 0) return err(`${command}: invalid number: ${args[i + 1] ?? ""}`);
      kind = arg === "-c" ? "bytes" : "lines";
      count = Math.floor(value);
      i += 1;
    } else if (/^-[nc]\d+$/.test(arg)) {
      kind = arg[1] === "c" ? "bytes" : "lines";
      count = Number(arg.slice(2));
    } else if (/^-\d+$/.test(arg)) {
      kind = "lines";
      count = Number(arg.slice(1));
    } else if (arg.startsWith("--lines=") || arg.startsWith("--bytes=")) {
      kind = arg.startsWith("--bytes=") ? "bytes" : "lines";
      count = Number(arg.split("=")[1]);
    } else if (arg.startsWith("-") && arg !== "-") {
      return err(`${command}: invalid option -- '${arg.slice(1)[0]}'`);
    } else if (!file) {
      file = arg;
    }
  }
  return { kind, count, file };
}

function formatDate(date: Date, fmt: string, utc: boolean): string {
  const g = (local: (d: Date) => number, utcFn: (d: Date) => number) => (utc ? utcFn(date) : local(date));
  const pad = (n: number, len = 2) => String(n).padStart(len, "0");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthsFull = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const daysFull = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const year = g((d) => d.getFullYear(), (d) => d.getUTCFullYear());
  const month = g((d) => d.getMonth(), (d) => d.getUTCMonth());
  const day = g((d) => d.getDate(), (d) => d.getUTCDate());
  const hour = g((d) => d.getHours(), (d) => d.getUTCHours());
  const minute = g((d) => d.getMinutes(), (d) => d.getUTCMinutes());
  const second = g((d) => d.getSeconds(), (d) => d.getUTCSeconds());
  const weekday = g((d) => d.getDay(), (d) => d.getUTCDay());
  const codes: Record<string, string> = {
    Y: String(year), y: pad(year % 100), m: pad(month + 1), d: pad(day),
    H: pad(hour), I: pad(hour % 12 || 12), M: pad(minute), S: pad(second),
    b: months[month], B: monthsFull[month], a: days[weekday], A: daysFull[weekday],
    p: hour < 12 ? "AM" : "PM", P: hour < 12 ? "am" : "pm",
    j: pad(Math.floor((date.getTime() - new Date(year, 0, 0).getTime()) / 86400000), 3),
    w: String(weekday), F: `${year}-${pad(month + 1)}-${pad(day)}`, T: `${pad(hour)}:${pad(minute)}:${pad(second)}`,
    R: `${pad(hour)}:${pad(minute)}`, s: String(Math.floor(date.getTime() / 1000)), Z: utc ? "UTC" : Intl.DateTimeFormat().resolvedOptions().timeZone, "%": "%",
  };
  return fmt.replace(/%([A-Za-z%])/g, (_m, code) => codes[code] ?? `%${code}`);
}

function globToRegExp(pattern: string): RegExp {
  const escaped = pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".");
  return new RegExp(`^${escaped}$`);
}

function walkFiles(parts: string[]): { parts: string[]; node: FileNode }[] {
  const node = lookup(parts);
  if (!node || node.type !== "dir") return [];
  const out: { parts: string[]; node: FileNode }[] = [];
  const visit = (current: string[], dirNode: DirNode) => {
    for (const [name, child] of Object.entries(dirNode.children).sort(([a], [b]) => a.localeCompare(b))) {
      if (child.type === "file") out.push({ parts: [...current, name], node: child });
      else visit([...current, name], child);
    }
  };
  visit(parts, node);
  return out;
}

function executeCommand(words: string[], ctx: Ctx, stdin: string[] | null, historyAll: string[]): ExecResult {
  if (words.length === 0) return { lines: [], status: ctx.lastStatus };
  if (ALIASES[words[0]]) words = [...ALIASES[words[0]], ...words.slice(1)];
  const [command, ...args] = words;
  if ((args[0] === "--help" || args[0] === "-h") && MANUAL[command]) return ok(MANUAL[command]);
  switch (command) {
    case "help":
      return ok(HELP_LINES);
    case "banner":
      return ok(BANNER_LINES);
    case "ls": {
      const { flags, rest, bad } = parseFlags(args, "laRh1");
      if (bad) return err(`ls: invalid option -- '${bad}'`, 2);
      if (rest.length > 1) return err(`ls: extra operand '${rest[1]}'`, 1);
      const target = rest[0];
      const resolved = target ? resolvePath(ctx.cwd, target) : ctx.cwd.slice();
      const node = resolved ? lookup(resolved) : null;
      if (!node) return err(`ls: cannot access '${target}': No such file or directory`);
      const entryLine = (name: string, child: Node, showLong: boolean): OutLine => {
        if (!showLong) return { text: child.type === "dir" ? `${name}/` : name, tone: child.type === "dir" ? "accent" : undefined };
        const size = child.type === "dir" ? 4096 : byteLength(child);
        return {
          text: `${child.type === "dir" ? "drwxr-xr-x" : "-rw-r--r--"}  ${flags.has("h") ? humanSize(size) : size}  ${name}${child.type === "dir" ? "/" : ""}`,
          tone: child.type === "dir" ? "accent" : undefined,
        };
      };
      if (node.type === "file") return ok([entryLine(target ?? "", node, flags.has("l"))]);
      const listDir = (parts: string[], first: boolean): OutLine[] => {
        const dirNode = lookup(parts);
        if (!dirNode || dirNode.type !== "dir") return [];
        const lines: OutLine[] = [];
        if (!first) lines.push({ text: `${parts.length ? `~/${parts.join("/")}` : "~"}:`, tone: "dim" });
        const entries = Object.entries(dirNode.children).sort(([a], [b]) => a.localeCompare(b));
        const shown: [string, Node][] = flags.has("a")
          ? [[".", dirNode], ["..", lookup(parts.slice(0, -1)) ?? dirNode], ...entries.filter(([n]) => !n.startsWith("."))]
          : entries.filter(([n]) => flags.has("a") || !n.startsWith("."));
        for (const [name, child] of shown) lines.push(entryLine(name, child, flags.has("l")));
        if (flags.has("R")) {
          for (const [name] of entries.filter(([, c]) => c.type === "dir")) {
            lines.push(...listDir([...parts, name], false));
          }
        }
        return lines;
      };
      if (!resolved) return err(`ls: cannot access '${target}': No such file or directory`);
      return ok(listDir(resolved, true));
    }
    case "cd": {
      if (args.length === 0) return { lines: [], status: 0, cwd: [], prevCwd: ctx.cwd };
      const target = args[0];
      if (target === "-") {
        if (!ctx.prevCwd) return err("cd: OLDPWD not set");
        return { lines: [{ text: absPath(ctx.prevCwd) }], status: 0, cwd: ctx.prevCwd, prevCwd: ctx.cwd };
      }
      const next = resolvePath(ctx.cwd, target);
      if (next === null) return err("cd: cannot climb above the root");
      const node = lookup(next);
      if (!node) return err(`cd: ${target}: No such file or directory`);
      if (node.type !== "dir") return err(`cd: ${target}: Not a directory`);
      return { lines: [], status: 0, cwd: next, prevCwd: ctx.cwd };
    }
    case "pwd":
      return ok([absPath(ctx.cwd)]);
    case "tree": {
      const target = args[0];
      const resolved = target ? resolvePath(ctx.cwd, target) : ctx.cwd.slice();
      const node = resolved ? lookup(resolved) : null;
      if (!node) return err(`tree: ${target}: No such file or directory`);
      if (node.type === "file") return ok([target ?? ""]);
      const lines: string[] = [target ?? "."];
      const walk = (parts: string[], dirNode: DirNode, prefix: string) => {
        const entries = Object.entries(dirNode.children).sort(([a], [b]) => a.localeCompare(b));
        entries.forEach(([name, child], index) => {
          const last = index === entries.length - 1;
          lines.push(`${prefix}${last ? "└── " : "├── "}${name}${child.type === "dir" ? "/" : ""}`);
          if (child.type === "dir") walk([...parts, name], child, prefix + (last ? "    " : "│   "));
        });
      };
      if (!resolved) return err(`tree: ${target}: No such file or directory`);
      walk(resolved, node, "");
      return ok(lines);
    }
    case "cat": {
      const { flags, rest, bad } = parseFlags(args, "n");
      if (bad) return err(`cat: invalid option -- '${bad}'`, 2);
      if (rest.length === 0) {
        if (stdin === null) return err("cat: missing file argument");
        let n = 0;
        return ok(stdin.map((line) => (flags.has("n") ? `${String(++n).padStart(6)}\t${line}` : line)));
      }
      const lines: OutLine[] = [];
      let n = 0;
      let status = 0;
      for (const target of rest) {
        if (target === "-") {
          for (const line of stdin ?? []) lines.push({ text: flags.has("n") ? `${String(++n).padStart(6)}\t${line}` : line });
          continue;
        }
        const resolved = resolvePath(ctx.cwd, target);
        const node = resolved ? lookup(resolved) : null;
        if (!node) {
          lines.push({ text: `cat: ${target}: No such file or directory`, tone: "error" });
          status = 1;
          continue;
        }
        if (node.type === "dir") {
          lines.push({ text: `cat: ${target}: Is a directory`, tone: "error" });
          status = 1;
          continue;
        }
        for (const line of node.content) lines.push({ text: flags.has("n") ? `${String(++n).padStart(6)}\t${line}` : line });
      }
      return { lines, status };
    }
    case "head":
    case "tail": {
      const parsed = parseHeadTail(args, command);
      if ("status" in parsed && parsed.lines) return parsed;
      const { kind, count, file } = parsed as { kind: "lines" | "bytes"; count: number; file?: string };
      const input = inputLines(ctx, file, command, stdin);
      if (!("ok" in input)) return input;
      if (count === 0) return ok([]);
      if (kind === "lines") {
        return ok(command === "head" ? input.lines.slice(0, count) : input.lines.slice(-count));
      }
      const text = fileText({ type: "file", content: input.lines });
      const sliced = command === "head" ? text.slice(0, count) : text.slice(-count);
      return ok(sliced.replace(/\n$/, "").split("\n"));
    }
    case "wc": {
      const { flags, rest, bad } = parseFlags(args, "lwcL");
      if (bad) return err(`wc: invalid option -- '${bad}'`, 2);
      const want = flags.size ? flags : new Set(["l", "w", "c"]);
      const countsFor = (lines: string[]) => {
        const text = fileText({ type: "file", content: lines });
        return {
          l: lines.length,
          w: lines.join("\n").split(/\s+/).filter(Boolean).length,
          c: text.length,
          L: lines.reduce((max, line) => Math.max(max, line.length), 0),
        };
      };
      const format = (counts: ReturnType<typeof countsFor>, label?: string) =>
        (["l", "w", "c", "L"] as const).filter((key) => want.has(key)).map((key) => String(counts[key]).padStart(7)).join("") + (label ? ` ${label}` : "");
      if (rest.length === 0) {
        if (stdin === null) return err("wc: missing file argument");
        return ok([format(countsFor(stdin))]);
      }
      const lines: string[] = [];
      const totals = { l: 0, w: 0, c: 0, L: 0 };
      let status = 0;
      for (const target of rest) {
        const input = inputLines(ctx, target, "wc", stdin);
        if (!("ok" in input)) {
          lines.push(...input.lines.map((line) => line.text));
          status = 1;
          continue;
        }
        const counts = countsFor(input.lines);
        for (const key of ["l", "w", "c", "L"] as const) totals[key] += counts[key];
        lines.push(format(counts, target));
      }
      if (rest.length > 1) lines.push(format(totals, "total"));
      return { lines: lines.map((text) => ({ text })), status };
    }
    case "sort": {
      const { flags, rest, bad } = parseFlags(args, "rnu");
      if (bad) return err(`sort: invalid option -- '${bad}'`, 2);
      const input = inputLines(ctx, rest[0], "sort", stdin);
      if (!("ok" in input)) return input;
      const sorted = [...input.lines].sort((a, b) => {
        if (flags.has("n")) return Number.parseFloat(a) - Number.parseFloat(b);
        return a < b ? -1 : a > b ? 1 : 0;
      });
      const deduped = flags.has("u") ? [...new Set(sorted)] : sorted;
      return ok(flags.has("r") ? deduped.reverse() : deduped);
    }
    case "uniq": {
      const { flags, rest, bad } = parseFlags(args, "cd");
      if (bad) return err(`uniq: invalid option -- '${bad}'`, 2);
      const input = inputLines(ctx, rest[0], "uniq", stdin);
      if (!("ok" in input)) return input;
      const out: string[] = [];
      for (let i = 0; i < input.lines.length; ) {
        let j = i + 1;
        while (j < input.lines.length && input.lines[j] === input.lines[i]) j += 1;
        if (!flags.has("d") || j - i > 1) {
          out.push(flags.has("c") ? `${String(j - i).padStart(7)} ${input.lines[i]}` : input.lines[i]);
        }
        i = j;
      }
      return ok(out);
    }
    case "grep": {
      const { flags, rest, bad } = parseFlags(args, "invcr");
      if (bad) return err(`grep: invalid option -- '${bad}'`, 2);
      const pattern = rest[0];
      if (!pattern) return err("grep: missing pattern");
      const target = rest[1];
      const sources: { label: string; lines: string[] }[] = [];
      if (stdin !== null && target === undefined) {
        sources.push({ label: "", lines: stdin });
      } else if (flags.has("r")) {
        const resolved = target ? resolvePath(ctx.cwd, target) : ctx.cwd.slice();
        const node = resolved ? lookup(resolved) : null;
        if (!node) return err(`grep: ${target}: No such file or directory`);
        if (node.type === "file") sources.push({ label: target ?? "", lines: node.content });
        else if (resolved) for (const entry of walkFiles(resolved)) sources.push({ label: entry.parts.join("/"), lines: entry.node.content });
      } else {
        if (!target) return err("grep: missing file argument");
        const resolved = resolvePath(ctx.cwd, target);
        const node = resolved ? lookup(resolved) : null;
        if (!node) return err(`grep: ${target}: No such file or directory`);
        if (node.type === "dir") return err(`grep: ${target}: Is a directory`);
        sources.push({ label: target, lines: node.content });
      }
      const needle = flags.has("i") ? pattern.toLowerCase() : pattern;
      const out: OutLine[] = [];
      let matched = false;
      for (const source of sources) {
        const hits: { num: number; text: string }[] = [];
        source.lines.forEach((line, index) => {
          const found = (flags.has("i") ? line.toLowerCase() : line).includes(needle);
          if (found !== flags.has("v")) hits.push({ num: index + 1, text: line });
        });
        if (hits.length) matched = true;
        if (flags.has("c")) {
          out.push({ text: sources.length > 1 ? `${source.label}:${hits.length}` : String(hits.length) });
        } else {
          for (const hit of hits) {
            out.push({ text: `${sources.length > 1 ? `${source.label}:` : ""}${flags.has("n") ? `${hit.num}:` : ""}${hit.text}` });
          }
        }
      }
      return { lines: out, status: matched ? 0 : 1 };
    }
    case "find": {
      let start = ".";
      let typeFilter: "f" | "d" | undefined;
      let namePattern: string | undefined;
      let nameInsensitive = false;
      let maxDepth = Number.POSITIVE_INFINITY;
      for (let i = 0; i < args.length; i += 1) {
        if (args[i] === "-type" && args[i + 1]) {
          typeFilter = args[i + 1] as "f" | "d";
          i += 1;
        } else if ((args[i] === "-name" || args[i] === "-iname") && args[i + 1]) {
          namePattern = args[i + 1];
          nameInsensitive = args[i] === "-iname";
          i += 1;
        } else if (args[i] === "-maxdepth" && args[i + 1]) {
          maxDepth = Number(args[i + 1]);
          i += 1;
        } else if (!args[i].startsWith("-")) {
          start = args[i];
        }
      }
      const resolved = resolvePath(ctx.cwd, start === "." ? "" : start);
      const node = resolved ? lookup(resolved) : null;
      if (!node) return err(`find: '${start}': No such file or directory`);
      const display = (parts: string[]) => {
        if (start === ".") {
          const relative = parts.slice(ctx.cwd.length).join("/");
          return relative ? `./${relative}` : ".";
        }
        return parts.length === resolved!.length ? start : `${start.replace(/\/$/, "")}/${parts.slice(resolved!.length).join("/")}`;
      };
      const matches = (name: string, child: Node) => {
        if (typeFilter === "f" && child.type !== "file") return false;
        if (typeFilter === "d" && child.type !== "dir") return false;
        if (namePattern) {
          const re = globToRegExp(nameInsensitive ? name.toLowerCase() : name);
          if (!re.test(nameInsensitive ? namePattern.toLowerCase() : namePattern)) return false;
        }
        return true;
      };
      const out: string[] = [];
      const walk = (parts: string[], current: Node, depth: number) => {
        const name = parts[parts.length - 1] ?? start;
        if (matches(name, current)) out.push(display(parts));
        if (current.type !== "dir" || depth >= maxDepth) return;
        for (const [childName, child] of Object.entries(current.children).sort(([a], [b]) => a.localeCompare(b))) {
          walk([...parts, childName], child, depth + 1);
        }
      };
      if (!resolved) return err(`find: '${start}': No such file or directory`);
      walk(resolved, node, 0);
      return ok(out);
    }
    case "whoami":
      return ok(["marcelo"]);
    case "hostname":
      return ok(["meet-marcelo.vercel.app"]);
    case "id":
      return ok(["uid=1000(marcelo) gid=1000(marcelo) groups=1000(marcelo)"]);
    case "uname": {
      const { flags } = parseFlags(args, "asnrm");
      const values = { s: "MeetMarcelo", a: "", n: "meet-marcelo.vercel.app", r: "1.0.0", m: "web" };
      if (flags.has("a")) return ok([`${values.s} ${values.n} ${values.r} ${values.m} meet-marcelo-shell`]);
      if (flags.size === 0) return ok([values.s]);
      return ok([...flags].map((flag) => values[flag as keyof typeof values]));
    }
    case "date": {
      const utc = args.includes("-u") || args.includes("--utc");
      const fmt = args.find((arg) => !arg.startsWith("-"));
      if (fmt && !fmt.startsWith("%")) return err(`date: invalid date '${fmt}'`);
      return ok([fmt ? formatDate(new Date(), fmt, utc) : utc ? formatDate(new Date(), "%a %b %d %H:%M:%S %Z %Y", true) : new Date().toLocaleString()]);
    }
    case "env":
      return ok(Object.entries(envFor(ctx)).map(([key, value]) => `${key}=${value}`));
    case "printenv": {
      if (args.length === 0) return ok(Object.values(envFor(ctx)));
      const env = envFor(ctx);
      const out: string[] = [];
      let status = 0;
      for (const name of args) {
        if (name in env) out.push(env[name]);
        else status = 1;
      }
      return { lines: out.map((text) => ({ text })), status };
    }
    case "echo": {
      let rest = args;
      let interpret = false;
      let noNewline = false;
      while (rest[0] === "-n" || rest[0] === "-e") {
        if (rest[0] === "-n") noNewline = true;
        if (rest[0] === "-e") interpret = true;
        rest = rest.slice(1);
      }
      void noNewline;
      let text = rest.join(" ");
      if (interpret) text = text.replace(/\\n/g, "\n").replace(/\\t/g, "\t").replace(/\\\\/g, "\\");
      return ok(text.split("\n"));
    }
    case "history": {
      if (args.includes("-c")) return { lines: [], status: 0, clearHistory: true };
      const count = Number(args[0]);
      const shown = Number.isFinite(count) && count > 0 ? historyAll.slice(-count) : historyAll;
      return ok(shown.map((entry, index) => `  ${historyAll.length - shown.length + index + 1}  ${entry}`));
    }
    case "man": {
      const target = args[0];
      if (!target) return err("man: what manual page do you want?");
      if (!MANUAL[target]) return err(`No manual entry for ${target}`);
      return ok(MANUAL[target]);
    }
    case "type": {
      const out: OutLine[] = [];
      let status = 0;
      for (const name of args) {
        if ((COMMANDS as readonly string[]).includes(name)) out.push({ text: `${name} is a shell builtin` });
        else {
          out.push({ text: `${name}: not found`, tone: "error" });
          status = 1;
        }
      }
      return { lines: out, status };
    }
    case "which": {
      const out: OutLine[] = [];
      let status = 0;
      for (const name of args) {
        if ((COMMANDS as readonly string[]).includes(name)) out.push({ text: `${name} is a shell builtin` });
        else {
          out.push({ text: `which: no ${name} in (/usr/local/bin /usr/bin /bin)`, tone: "error" });
          status = 1;
        }
      }
      return { lines: out, status };
    }
    case "file": {
      const target = args[0];
      if (!target) return err("file: missing file argument");
      const resolved = resolvePath(ctx.cwd, target);
      const node = resolved ? lookup(resolved) : null;
      if (!node) return err(`file: cannot open '${target}' (No such file or directory)`);
      const kind = node.type === "dir" ? "directory" : target.endsWith(".pdf") ? "PDF document data" : target.endsWith(".md") ? "ASCII text, Markdown text" : "ASCII text";
      return ok([`${target}: ${kind}`]);
    }
    case "stat": {
      const target = args[0];
      if (!target) return err("stat: missing file argument");
      const resolved = resolvePath(ctx.cwd, target);
      const node = resolved ? lookup(resolved) : null;
      if (!node) return err(`stat: cannot stat '${target}': No such file or directory`);
      return ok([
        `  File: ${target}`,
        `  Size: ${node.type === "dir" ? 4096 : byteLength(node)}`,
        `  Type: ${node.type === "dir" ? "directory" : "regular file"}`,
        `  Mode: ${node.type === "dir" ? "drwxr-xr-x" : "-rw-r--r--"} (uid=1000(marcelo) gid=1000(marcelo))`,
      ]);
    }
    case "git": {
      const sub = (args[0] ?? "").toLowerCase();
      if (sub === "" || sub === "--help" || sub === "-h") {
        return ok(["usage: git <command>", "", "This shell only reads. Available here: status, log, branch."]);
      }
      if (sub === "status") return ok(["On branch main", "Your branch is up to date with 'origin/main'.", "", "nothing to commit, working tree clean"]);
      if (sub === "branch") return ok(["* main"]);
      if (sub === "log") return ok([
        "commit 1a2b3c4 (HEAD -> main) Update the terminal",
        "commit 5d6e7f8 Add the Ask panel",
        "commit 9a0b1c2 First version of the site",
      ]);
      return err("git: write commands are blocked here");
    }
    case "open": {
      const target = (args[0] ?? "").toLowerCase();
      if ((TAB_IDS as readonly string[]).includes(target)) {
        return { lines: [], status: 0, openTab: target as TabIdValue };
      }
      return err(`open: unknown tab "${target}". Try: ${TAB_IDS.join(", ")}`);
    }
    case "clear":
      return { lines: [], status: 0, clear: true };
    case "exit":
      return { lines: [], status: 0, close: true };
    default: {
      const hint = suggest(command);
      return err(hint ? `command not found: ${command}. Did you mean ${hint}?` : `command not found: ${command}. Type help for the command list.`, 127);
    }
  }
}

function executePipeline(pipes: Token[][], ctx: Ctx, historyAll: string[]): ExecResult {
  let stdin: string[] | null = null;
  let current = ctx;
  let lastStatus = ctx.lastStatus;
  const collected: OutLine[] = [];
  for (const pipe of pipes) {
    const rawWords = pipe.filter((token): token is { kind: "word"; value: string } => token.kind === "word").map((token) => token.value);
    if (rawWords.length === 0) continue;
    const words = [rawWords[0], ...rawWords.slice(1).map((word) => expandVars(word, current))];
    const refusal = dangerousReply(words, words.join(" "));
    if (refusal) {
      collected.push({ text: refusal, tone: "accent" });
      lastStatus = 1;
      stdin = [];
      continue;
    }
    const result = executeCommand(words, current, stdin, historyAll);
    collected.push(...result.lines);
    if (result.cwd) current = { ...current, cwd: result.cwd };
    if (result.prevCwd !== undefined) current = { ...current, prevCwd: result.prevCwd };
    lastStatus = result.status;
    if (result.clear || result.close || result.openTab) {
      return { ...result, lines: collected, status: lastStatus, cwd: current.cwd, prevCwd: current.prevCwd };
    }
    stdin = result.lines.map((line) => line.text);
  }
  return { lines: collected, status: lastStatus, cwd: current.cwd, prevCwd: current.prevCwd };
}

function executeChain(segments: Segment[], ctx: Ctx, historyAll: string[]): ExecResult {
  let current = ctx;
  let lastStatus = ctx.lastStatus;
  const collected: OutLine[] = [];
  for (const segment of segments) {
    if (segment.connector === "&&" && lastStatus !== 0) continue;
    if (segment.connector === "||" && lastStatus === 0) continue;
    const result = executePipeline(segment.pipes, current, historyAll);
    collected.push(...result.lines);
    current = { ...current, cwd: result.cwd ?? current.cwd, prevCwd: result.prevCwd ?? current.prevCwd, lastStatus: result.status };
    lastStatus = result.status;
    if (result.clear || result.close || result.openTab) {
      return { ...result, lines: collected, status: lastStatus, cwd: current.cwd, prevCwd: current.prevCwd };
    }
  }
  return { lines: collected, status: lastStatus, cwd: current.cwd, prevCwd: current.prevCwd };
}

export function EasterEggTerminal({
  open,
  desktop = false,
  minimized = false,
  closing = false,
  onMinimize,
  onClose,
  onExited,
  onOpenTab,
}: {
  open: boolean;
  desktop?: boolean;
  minimized?: boolean;
  closing?: boolean;
  onMinimize?: () => void;
  onClose: () => void;
  onExited?: () => void;
  onOpenTab?: (tab: TabIdValue) => void;
}) {
  const [lines, setLines] = useState<Line[]>(() => []);
  const [cwd, setCwd] = useState<string[]>([]);
  const [prevCwd, setPrevCwd] = useState<string[] | null>(null);
  const [lastStatus, setLastStatus] = useState(0);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const [caret, setCaret] = useState(0);
  const [inputFocused, setInputFocused] = useState(false);
  const [entered, setEntered] = useState(false);
  const draftRef = useRef("");
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const onExitedRef = useRef(onExited);
  const exitCalledRef = useRef(false);

  useEffect(() => {
    onExitedRef.current = onExited;
  }, [onExited]);

  useEffect(() => {
    const panelEnterFrame = requestAnimationFrame(() => setEntered(!minimized));
    const panelEnterFallbackTimer = setTimeout(() => setEntered(!minimized), PANEL_ENTER_FALLBACK_MS);
    return () => {
      cancelAnimationFrame(panelEnterFrame);
      clearTimeout(panelEnterFallbackTimer);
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
    if (node) node.scrollTop = node.scrollHeight;
  }, [lines]);

  if (!open) return null;

  const promptBase = `marcelo@meet-marcelo:${displayPath(cwd)}`;
  const displayPrompt = `${promptBase}$`;

  function append(out: OutLine[]) {
    if (out.length) setLines((current) => [...current, ...out.map((line) => makeLine(line.text, false, line.tone))]);
  }

  function run(raw: string) {
    setLines((current) => [...current, makeLine(raw, true, undefined, displayPrompt)]);
    const trimmed = raw.trim();
    if (!trimmed) return;
    const expanded = expandHistory(trimmed, history);
    if (expanded === null) {
      append([{ text: `meet-marcelo-shell: ${trimmed}: event not found`, tone: "error" }]);
      return;
    }
    const effective = expanded.trim();
    const syntax = scanForbiddenSyntax(effective);
    if (syntax) {
      append([{ text: nextRotatingReply(syntax, BLOCKED_COMMAND_REPLIES[syntax]), tone: "accent" }]);
      setHistory((current) => [...current.slice(-49), trimmed]);
      setHistoryIndex(null);
      return;
    }
    const tokenized = tokenize(effective);
    if ("error" in tokenized) {
      append([{ text: `meet-marcelo-shell: ${tokenized.error}`, tone: "error" }]);
      setHistory((current) => [...current.slice(-49), trimmed]);
      setHistoryIndex(null);
      return;
    }
    const segments = splitSegments(tokenized.tokens);
    if (segments.length === 0) return;
    const historyAll = [...history, trimmed];
    const result = executeChain(segments, { cwd, prevCwd, lastStatus }, historyAll);
    if (result.clearHistory) setHistory([]);
    else setHistory((current) => [...current.slice(-49), trimmed]);
    setHistoryIndex(null);
    draftRef.current = "";
    if (result.clear) setLines([]);
    else append(result.lines);
    if (result.cwd) setCwd(result.cwd);
    if (result.prevCwd !== undefined) setPrevCwd(result.prevCwd);
    setLastStatus(result.status);
    if (result.close) onClose();
    else if (result.openTab) {
      if (onOpenTab) onOpenTab(result.openTab);
      else {
        window.location.hash = result.openTab;
        onClose();
      }
    }
  }

  function completeCurrentToken(input: HTMLInputElement) {
    const cursor = input.selectionStart ?? value.length;
    const beforeCursor = value.slice(0, cursor);
    const tokenMatch = beforeCursor.match(/(\S*)$/);
    if (!tokenMatch) return;
    const tokenStart = cursor - tokenMatch[1].length;
    const afterMatch = value.slice(cursor).match(/^\S*/);
    const tokenEnd = cursor + (afterMatch?.[0].length ?? 0);
    const token = value.slice(tokenStart, tokenEnd);
    const preceding = value.slice(0, tokenStart).trim().split(/\s+/).filter(Boolean);
    const command = preceding[0];

    const replaceToken = (replacement: string) => {
      const next = value.slice(0, tokenStart) + replacement + value.slice(tokenEnd);
      setValue(next);
      const nextCursor = tokenStart + replacement.length;
      setCaret(nextCursor);
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.setSelectionRange(nextCursor, nextCursor);
      });
    };
    const finish = (candidates: string[], token: string) => {
      if (candidates.length === 0 || candidates.includes(token)) return;
      if (candidates.length === 1) {
        replaceToken(candidates[0]);
        return;
      }
      const prefix = longestCommonPrefix(candidates);
      if (prefix.length > token.length) replaceToken(prefix);
      else append(candidates.map((candidate) => ({ text: candidate, tone: "dim" })));
    };

    if (tokenStart === 0) {
      if (!token) return;
      finish(COMMANDS.filter((entry) => entry.startsWith(token)), token);
      return;
    }
    if (command === "open") {
      if (preceding.length !== 1 || !token) return;
      finish(TAB_IDS.filter((entry) => entry.startsWith(token)), token);
      return;
    }
    if (command === "man" || command === "type" || command === "which") {
      if (preceding.length !== 1 || !token) return;
      finish(COMMANDS.filter((entry) => entry.startsWith(token)), token);
      return;
    }
    if (command === "git") {
      if (preceding.length !== 1 || !token) return;
      finish(["status", "log", "branch"].filter((entry) => entry.startsWith(token)), token);
      return;
    }
    if (command === "find") {
      if (token.startsWith("-")) {
        finish(["-type", "-name", "-iname", "-maxdepth"].filter((entry) => entry.startsWith(token)), token);
      } else if (preceding.length === 1) {
        const candidates = completePathCandidates(cwd, token, "all");
        if (candidates?.length) finish(candidates, token);
      }
      return;
    }
    if (command === "grep") {
      if (preceding.length >= 2 && !token.startsWith("-")) {
        const candidates = completePathCandidates(cwd, token, "all");
        if (candidates?.length) finish(candidates, token);
      }
      return;
    }
    if (command && PATH_MODE[command]) {
      if (token.startsWith("-")) return;
      if (preceding[preceding.length - 1] === "-n" || preceding[preceding.length - 1] === "-c") return;
      const candidates = completePathCandidates(cwd, token, PATH_MODE[command]);
      if (!candidates || candidates.length === 0) return;
      if (candidates.length === 1) {
        const only = candidates[0];
        if (only === token) return;
        const lastSlash = token.lastIndexOf("/");
        const parentPrefix = lastSlash === -1 ? "" : token.slice(0, lastSlash + 1);
        replaceToken(parentPrefix + only);
        return;
      }
      const baseNames = candidates.map((entry) => entry.replace(/\/$/, ""));
      const prefix = longestCommonPrefix(baseNames);
      const lastSlash = token.lastIndexOf("/");
      const base = lastSlash === -1 ? token : token.slice(lastSlash + 1);
      if (prefix.length > base.length) {
        replaceToken(lastSlash === -1 ? prefix : token.slice(0, lastSlash + 1) + prefix);
      } else {
        append(candidates.map((candidate) => ({ text: candidate, tone: "dim" })));
      }
      return;
    }
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const cursor = input.selectionStart ?? value.length;
    const setCursor = (next: number) => {
      setCaret(next);
      requestAnimationFrame(() => input.setSelectionRange(next, next));
    };
    const syncCaret = () => {
      requestAnimationFrame(() => setCaret(input.selectionStart ?? 0));
    };
    if (event.key === "Tab" && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      completeCurrentToken(input);
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      run(value);
      setValue("");
      setCaret(0);
      setHistoryIndex(null);
      draftRef.current = "";
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (history.length === 0) return;
      if (historyIndex === null) draftRef.current = value;
      const next = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(next);
      setValue(history[next] ?? "");
      syncCaret();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (historyIndex === null) return;
      const next = historyIndex + 1;
      if (next >= history.length) {
        setHistoryIndex(null);
        setValue(draftRef.current);
      } else {
        setHistoryIndex(next);
        setValue(history[next] ?? "");
      }
      syncCaret();
      return;
    }
    if (event.ctrlKey && event.key.toLowerCase() === "c") {
      event.preventDefault();
      setLines((current) => [...current, makeLine("^C", true, undefined, displayPrompt)]);
      setValue("");
      setCaret(0);
      setHistoryIndex(null);
      return;
    }
    if (event.ctrlKey && event.key.toLowerCase() === "l") {
      event.preventDefault();
      setLines([]);
      return;
    }
    if (event.ctrlKey && event.key.toLowerCase() === "d") {
      event.preventDefault();
      if (value === "") {
        onClose();
        return;
      }
      setValue(value.slice(0, cursor) + value.slice(cursor + 1));
      setCursor(cursor);
      return;
    }
    if (event.ctrlKey && event.key.toLowerCase() === "u") {
      event.preventDefault();
      setValue(value.slice(cursor));
      setCursor(0);
      return;
    }
    if (event.ctrlKey && event.key.toLowerCase() === "k") {
      event.preventDefault();
      setValue(value.slice(0, cursor));
      return;
    }
    if (event.ctrlKey && event.key.toLowerCase() === "a") {
      event.preventDefault();
      setCursor(0);
      return;
    }
    if (event.ctrlKey && event.key.toLowerCase() === "e") {
      event.preventDefault();
      setCursor(value.length);
      return;
    }
    if (event.ctrlKey && event.key.toLowerCase() === "w") {
      event.preventDefault();
      const before = value.slice(0, cursor);
      const trimmedBefore = before.replace(/\s+$/, "");
      const cut = trimmedBefore.lastIndexOf(" ");
      const nextCursor = cut === -1 ? 0 : cut + 1;
      setValue(value.slice(0, nextCursor) + value.slice(cursor));
      setCursor(nextCursor);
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
        aria-label="Easter egg terminal"
        aria-hidden={minimized}
        inert={minimized}
        className="panel pointer-events-auto flex h-full w-full max-w-3xl flex-col bg-[hsl(var(--background))] p-4 md:w-[420px] md:max-w-[440px]"
        style={{
          background: "hsl(var(--card))",
          transform: closing || minimized || !entered ? "translateX(100%)" : "translateX(0)",
          transition: closing || minimized
            ? "transform 200ms cubic-bezier(0.3, 0, 0.8, 0.15)"
            : "transform 300ms cubic-bezier(0.05, 0.7, 0.1, 1)",
        }}
      >
        <div className="mb-3 flex shrink-0 items-center justify-between gap-3">
          <p className="mono text-xs uppercase tracking-[0.2em] text-accent">SHELL</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onMinimize}
              aria-label="Minimize terminal"
              aria-expanded={true}
              className="inline-flex min-h-11 min-w-11 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-accent/70 hover:text-accent"
            >
              <Minus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close terminal"
              className="inline-flex min-h-11 min-w-11 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-accent/70 hover:text-accent"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div
          ref={scrollRef}
          role="log"
          aria-live="polite"
          aria-label="Terminal output"
          onClick={() => inputRef.current?.focus()}
          className="chat-scroll min-h-0 flex-1 cursor-text overflow-y-auto whitespace-pre-wrap text-sm leading-relaxed"
        >
          {lines.map((line) =>
            line.input && line.prompt ? (
              <p key={line.id} className="text-foreground/90">
                <span className="text-accent">{line.prompt} </span>
                {line.text}
              </p>
            ) : (
              <p
                key={line.id}
                className={
                  line.input
                    ? "text-accent"
                    : line.tone === "error"
                      ? "text-red-400"
                      : line.tone === "accent"
                        ? "text-accent"
                        : line.tone === "dim"
                          ? "text-muted-foreground"
                          : "text-foreground/90"
                }
              >
                {line.text}
              </p>
            ),
          )}
          <div className="flex items-baseline">
            <span aria-hidden="true" className="max-w-[55%] min-w-0 truncate whitespace-nowrap text-accent">
              {promptBase}
              <span className={lastStatus !== 0 ? "text-red-400" : undefined}>$</span>{" "}
            </span>
            <div className="relative min-w-0 flex-1">
              <input
                id="easter-egg-terminal-input"
                ref={inputRef}
                value={value}
                onChange={(event) => {
                  setValue(event.target.value);
                  setCaret(event.currentTarget.selectionStart ?? 0);
                }}
                onKeyDown={onKeyDown}
                onFocus={(event) => {
                  setInputFocused(true);
                  setCaret(event.currentTarget.selectionStart ?? 0);
                }}
                onBlur={() => setInputFocused(false)}
                onSelect={(event) => setCaret(event.currentTarget.selectionStart ?? 0)}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                className="w-full min-w-0 bg-transparent text-sm caret-transparent outline-none"
                aria-label="Terminal command"
              />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute top-[0.08em] h-[1.2em] w-[1ch] ${
                  inputFocused
                    ? "bg-accent terminal-cursor-blink"
                    : "bg-transparent shadow-[inset_0_0_0_1px_hsl(var(--accent))]"
                }`}
                style={{ left: `${caret}ch` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
