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

function file(content: string | string[]): FileNode {
  return { type: "file", content: Array.isArray(content) ? content : content.split("\n") };
}

function dir(children: Record<string, Node>): DirNode {
  return { type: "dir", children };
}

const TREE: DirNode = dir({
  "README.md": file(
    "meet-marcelo shell. Read-only.\nType help for the command list.\nType open <tab> to jump to a tab.",
  ),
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
  "help                 Show this help",
  "ls [-l]              List the current directory",
  "cd <dir|..|~>        Change directory",
  "pwd                  Print the current directory",
  "cat <file>           Print a file",
  "head -n N <file>     Print the first N lines of a file",
  "tail -n N <file>     Print the last N lines of a file",
  "history              Show command history",
  "echo <text>          Print text",
  "whoami               Print the current user",
  "date                 Print the current date and time",
  "open <tab>           Open a tab: summary, experience, education, certs, projects",
  "clear                Clear the output",
  "exit                 Close this terminal",
];

type Line = { id: number; text: string; input?: boolean };

let lineId = 0;
function makeLine(text: string, input = false): Line {
  lineId += 1;
  return { id: lineId, text, input };
}

function resolvePath(cwd: string[], args: string[]): string[] | null {
  let parts = cwd.slice();
  const target = args[0] ?? "";
  if (target === "" || target === "~") return [];
  if (target === "/") return [];
  const segments = target.split("/").filter((segment) => segment.length > 0 && segment !== ".");
  for (const segment of segments) {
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

const COMMANDS = [
  "help",
  "ls",
  "cd",
  "pwd",
  "cat",
  "head",
  "tail",
  "history",
  "echo",
  "whoami",
  "date",
  "open",
  "clear",
  "exit",
  "quit",
] as const;

const PATH_COMMANDS = new Set(["cd", "cat", "head", "tail"]);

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

/**
 * Candidates for a partial path, as display names (directories carry a
 * trailing "/"). `partial` is resolved relative to `cwd`, including
 * nested paths, "..", "." and "~". Returns null when the parent is not
 * a directory; an empty array when nothing matches.
 */
function completePathCandidates(cwd: string[], partial: string, onlyDirs: boolean): string[] | null {
  const lastSlash = partial.lastIndexOf("/");
  const parentPart = lastSlash === -1 ? "" : partial.slice(0, lastSlash);
  const base = lastSlash === -1 ? partial : partial.slice(lastSlash + 1);
  const parent =
    lastSlash === -1 ? cwd.slice() : resolvePath(cwd, parentPart === "" ? ["/"] : [parentPart]);
  if (!parent) return null;
  const node = lookup(parent);
  if (!node || node.type !== "dir") return null;
  const lowerBase = base.toLowerCase();
  return Object.entries(node.children)
    .filter(([name, child]) => name.toLowerCase().startsWith(lowerBase) && (!onlyDirs || child.type === "dir"))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, child]) => (child.type === "dir" ? `${name}/` : name));
}

function parseCount(args: string[]): { count: number; rest: string[] } {
  let count = 10;
  const rest = args.slice();
  const flagIndex = rest.findIndex((arg) => arg === "-n" || /^-\d+$/.test(arg) || arg.startsWith("-n"));
  if (flagIndex !== -1) {
    const flag = rest[flagIndex];
    if (flag === "-n") {
      const value = Number(rest[flagIndex + 1]);
      if (Number.isFinite(value) && value > 0) count = Math.floor(value);
      rest.splice(flagIndex, 2);
    } else if (flag.startsWith("-n")) {
      const value = Number(flag.slice(2));
      if (Number.isFinite(value) && value > 0) count = Math.floor(value);
      rest.splice(flagIndex, 1);
    } else {
      const value = Number(flag.slice(1));
      if (Number.isFinite(value) && value > 0) count = Math.floor(value);
      rest.splice(flagIndex, 1);
    }
  }
  return { count, rest };
}

function dangerousReply(raw: string): string | null {
  const lower = raw.toLowerCase();
  const command = lower.split(/\s+/)[0] ?? "";
  if (command === "rm") {
    return "Nice try. This filesystem is read-only, and nothing was deleted.";
  }
  if (command === "sudo") {
    if (lower.includes("sandwich")) {
      return "Permission denied. The sandwich is in the kitchen, and sudo does not order food.";
    }
    return "You are already running as marcelo. No password was checked, because nothing here can change.";
  }
  if (["shutdown", "reboot", "poweroff", "halt"].includes(command)) {
    return "Shutdown refused. The portfolio is static, so it survives the weekend anyway.";
  }
  if (["curl", "wget"].includes(command)) {
    return "Outbound requests are off in this sandbox. The contact links live on the tabs instead.";
  }
  if (command === "git") {
    return "This repo is on read-only display. Push from your own machine, not from here.";
  }
  if (["vim", "vi", "nano", "emacs", "code"].includes(command)) {
    return "Opening an editor inside a fake terminal would be too much recursion. Use cat to read, then close the tab.";
  }
  if (["chmod", "chown"].includes(command)) {
    return "777 is a bad idea on a real machine. Here it changes nothing, except your score as a sysadmin.";
  }
  if (["kill", "pkill", "killall"].includes(command)) {
    return "Process 1 is the portfolio. It stays up.";
  }
  if (["dd", "mkfs", "mke2fs", "format"].includes(command)) {
    return "Nice try. This filesystem is read-only, and nothing was deleted.";
  }
  if (
    raw.includes("$(") ||
    raw.includes("`") ||
    raw.includes(">") ||
    raw.includes(";") ||
    raw.includes("&&") ||
    raw.includes("||") ||
    raw.includes("|")
  ) {
    return "Nice try. This filesystem is read-only, and nothing was deleted.";
  }
  return null;
}

export function EasterEggTerminal({
  open,
  desktop = false,
  minimized = false,
  otherOpen = false,
  onMinimize,
  onRestore,
  onClose,
  onOpenTab,
}: {
  open: boolean;
  desktop?: boolean;
  minimized?: boolean;
  otherOpen?: boolean;
  onMinimize?: () => void;
  onRestore?: () => void;
  onClose: () => void;
  onOpenTab?: (tab: TabIdValue) => void;
}) {
  const [lines, setLines] = useState<Line[]>(() => [
    makeLine("meet-marcelo shell (read-only). Type help for commands."),
  ]);
  const [cwd, setCwd] = useState<string[]>([]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && !minimized) inputRef.current?.focus();
  }, [open, minimized]);

  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [lines]);

  if (!open) return null;

  if (minimized) {
    return (
      <button
        type="button"
        onClick={onRestore}
        aria-label="Expand SHELL panel"
        aria-expanded={false}
        style={otherOpen && desktop ? { right: 444 } : undefined}
        className="fixed bottom-16 right-[132px] z-50 flex items-center gap-2 border border-l-4 border-l-accent border-border bg-[hsl(var(--background)/0.98)] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-accent shadow-[inset_0_-2px_0_hsl(38_100%_62%),0_4px_16px_hsl(30_30%_2%/0.6)] transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
      >
        SHELL
      </button>
    );
  }

  const prompt = cwd.length === 0 ? "~" : `~/${cwd.join("/")}`;
  const displayPrompt = `marcelo@meet-marcelo:${prompt}$`;

  function append(text: string | string[]) {
    const values = Array.isArray(text) ? text : text.split("\n");
    setLines((current) => [...current, ...values.map((entry) => makeLine(entry))]);
  }

  function run(raw: string) {
    const trimmed = raw.trim();
    setLines((current) => [...current, makeLine(`${displayPrompt} ${raw}`, true)]);
    if (!trimmed) return;
    setHistory((current) => [...current.slice(-49), trimmed]);
    setHistoryIndex(null);

    const dangerous = dangerousReply(trimmed);
    if (dangerous) {
      append(dangerous);
      return;
    }

    const [command, ...args] = trimmed.split(/\s+/);
    switch (command) {
      case "help":
        append(HELP_LINES);
        break;
      case "ls": {
        const node = lookup(cwd);
        if (!node || node.type !== "dir") {
          append(`ls: ${prompt}: Not a directory`);
          break;
        }
        const showLong = args.includes("-l") || args.includes("-la") || args.includes("-al");
        const entries = Object.entries(node.children).sort(([a], [b]) => a.localeCompare(b));
        append(
          entries.map(([name, child]) =>
            showLong
              ? child.type === "dir"
                ? `drwxr-xr-x  ${name}/`
                : `-rw-r--r--  ${child.content.join("\n").length}  ${name}`
              : child.type === "dir"
                ? `${name}/`
                : name,
          ),
        );
        break;
      }
      case "cd": {
        if (args.length === 0) {
          setCwd([]);
          break;
        }
        const next = resolvePath(cwd, args);
        if (next === null) {
          append("cd: cannot climb above the root");
          break;
        }
        const node = lookup(next);
        if (!node) {
          append(`cd: ${args[0]}: No such directory`);
          break;
        }
        if (node.type !== "dir") {
          append(`cd: ${args[0]}: Not a directory`);
          break;
        }
        setCwd(next);
        break;
      }
      case "pwd":
        append(prompt);
        break;
      case "cat":
      case "head":
      case "tail": {
        const parsed = command === "cat" ? { count: Number.POSITIVE_INFINITY, rest: args } : parseCount(args);
        const target = parsed.rest[0];
        if (!target) {
          append(`${command}: missing file argument`);
          break;
        }
        const resolved = resolvePath(cwd, [target]);
        const node = resolved ? lookup(resolved) : null;
        if (!node) {
          append(`${command}: ${target}: No such file or directory`);
          break;
        }
        if (node.type === "dir") {
          append(`${command}: ${target}: Is a directory`);
          break;
        }
        const selected =
          command === "head" ? node.content.slice(0, parsed.count) : command === "tail" ? node.content.slice(-parsed.count) : node.content;
        append(selected.length > 0 ? selected : "");
        break;
      }
      case "history":
        append([...history, trimmed].map((entry, index) => `  ${index + 1}  ${entry}`));
        break;
      case "clear":
        setLines([]);
        break;
      case "echo":
        append(args.join(" "));
        break;
      case "whoami":
        append("marcelo");
        break;
      case "date":
        append(new Date().toLocaleString());
        break;
      case "open": {
        const target = (args[0] ?? "").toLowerCase();
        if ((TAB_IDS as readonly string[]).includes(target)) {
          if (onOpenTab) {
            onOpenTab(target as TabIdValue);
          } else {
            window.location.hash = target;
            onClose();
          }
        } else {
          append(`open: unknown tab "${target}". Try: ${TAB_IDS.join(", ")}`);
        }
        break;
      }
      case "exit":
      case "quit":
        onClose();
        break;
      default:
        append(`command not found: ${command}. Type help for the command list.`);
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
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.setSelectionRange(nextCursor, nextCursor);
      });
    };

    // First token: complete against the command whitelist.
    if (tokenStart === 0) {
      if (!token) return;
      const candidates = COMMANDS.filter((entry) => entry.startsWith(token));
      if (candidates.length === 0 || candidates.includes(token as (typeof COMMANDS)[number])) return;
      if (candidates.length === 1) {
        replaceToken(candidates[0]);
        return;
      }
      const prefix = longestCommonPrefix([...candidates]);
      if (prefix.length > token.length) replaceToken(prefix);
      else append([...candidates]);
      return;
    }

    // `open` completes tab names, not files.
    if (command === "open") {
      if (preceding.length !== 1 || !token) return;
      const candidates = TAB_IDS.filter((entry) => entry.startsWith(token));
      if (candidates.length === 0 || candidates.includes(token as TabIdValue)) return;
      if (candidates.length === 1) {
        replaceToken(candidates[0]);
        return;
      }
      const prefix = longestCommonPrefix([...candidates]);
      if (prefix.length > token.length) replaceToken(prefix);
      else append([...candidates]);
      return;
    }

    // Path commands complete against the virtual tree relative to cwd.
    if (command && PATH_COMMANDS.has(command)) {
      if (token.startsWith("-")) return;
      // The value after "-n" for head/tail is a count, not a path.
      if (preceding[preceding.length - 1] === "-n") return;
      const candidates = completePathCandidates(cwd, token, command === "cd");
      if (!candidates || candidates.length === 0) return;
      // A directory candidate already ends in "/", so re-Tabbing it
      // explores its children instead of re-completing the same name.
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
        append(candidates);
      }
      return;
    }
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Tab" && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      completeCurrentToken(event.currentTarget);
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      run(value);
      setValue("");
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (history.length === 0) return;
      const next = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(next);
      setValue(history[next] ?? "");
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (historyIndex === null) return;
      const next = historyIndex + 1;
      if (next >= history.length) {
        setHistoryIndex(null);
        setValue("");
      } else {
        setHistoryIndex(next);
        setValue(history[next] ?? "");
      }
      return;
    }
    if (event.ctrlKey && event.key.toLowerCase() === "c") {
      event.preventDefault();
      append("^C");
      setValue("");
      return;
    }
    if (event.ctrlKey && event.key.toLowerCase() === "l") {
      event.preventDefault();
      setLines([]);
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
        aria-label="Easter egg terminal"
        className="panel pointer-events-auto flex h-full w-full max-w-3xl flex-col bg-[hsl(var(--background)/0.98)] p-4 md:w-[420px] md:max-w-[440px]"
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="mono text-xs uppercase tracking-[0.2em] text-accent">SHELL - READ ONLY</p>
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
        <div ref={scrollRef} className="chat-scroll min-h-0 flex-1 overflow-y-auto whitespace-pre-wrap text-sm leading-relaxed">
          {lines.map((line) => (
            <p key={line.id} className={line.input ? "text-accent" : "text-foreground/90"}>
              {line.text}
            </p>
          ))}
        </div>
        <form
          className="mt-3 flex items-center gap-2 border-t border-border pt-3"
          onSubmit={(event) => {
            event.preventDefault();
            run(value);
            setValue("");
          }}
        >
          <label htmlFor="easter-egg-terminal-input" className="mono shrink-0 text-accent">
            {displayPrompt}
          </label>
          <input
            id="easter-egg-terminal-input"
            ref={inputRef}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={onKeyDown}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
            aria-label="Terminal command"
          />
        </form>
      </div>
    </div>
  );
}
