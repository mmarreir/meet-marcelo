"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { AskPanel, loadAskModel } from "@/components/ask-panel";
import { Bootloader } from "@/components/bootloader";
import { EasterEggTerminal } from "@/components/easter-egg-terminal";
import { PanelEntrance } from "@/components/panel-entrance";
import { PhosphorBackground } from "@/components/phosphor-background";
import { CertsTab } from "@/components/tabs/certs-tab";
import { EducationTab } from "@/components/tabs/education-tab";
import { ExperienceTab } from "@/components/tabs/experience-tab";
import { ProjectsTab } from "@/components/tabs/projects-tab";
import { SummaryTab } from "@/components/tabs/summary-tab";
import { animatePanelIn, animatePanelOut, animateTabIndicator } from "@/lib/animate";

const TABS = [
  { id: "summary", label: "SUMMARY" },
  { id: "experience", label: "EXPERIENCE" },
  { id: "education", label: "EDUCATION" },
  { id: "certs", label: "CERTS" },
  { id: "projects", label: "PROJECTS" },
] as const;

type TabId = (typeof TABS)[number]["id"];

function parseHash(hash: string): TabId | null {
  const id = hash.replace(/^#/, "");
  return TABS.some((tab) => tab.id === id) ? (id as TabId) : null;
}

function formatClock(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function subscribeToClient() {
  return () => {};
}

function subscribeToHash(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener("hashchange", callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener("hashchange", callback);
  };
}

function getHashTab(): TabId {
  return parseHash(window.location.hash) ?? "summary";
}

const DESKTOP_QUERY = "(min-width: 768px)";

function subscribeToDesktop(callback: () => void) {
  const mediaQuery = window.matchMedia(DESKTOP_QUERY);
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

function getIsDesktop(): boolean {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

export function TerminalShell() {
  const mounted = useSyncExternalStore(subscribeToClient, () => true, () => false);
  const isDesktop = useSyncExternalStore(subscribeToDesktop, getIsDesktop, () => false);
  const hashTab = useSyncExternalStore(subscribeToHash, getHashTab, () => "summary" as TabId);
  const [selectedTab, setSelectedTab] = useState<TabId | null>(null);
  const [booted, setBooted] = useState(false);
  const [shellOpen, setShellOpen] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [shellMinimized, setShellMinimized] = useState(false);
  const [askMinimized, setAskMinimized] = useState(false);
  const [clock, setClock] = useState("");
  const activeTab = selectedTab ?? hashTab;
  const panelRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const activeTabRef = useRef<TabId>("summary");
  const initialPanelInRef = useRef(false);

  const selectTab = useCallback((id: TabId, options?: { focus?: boolean; push?: boolean }) => {
    const previous = activeTabRef.current;
    if (previous === id) {
      if (options?.focus) {
        const index = TABS.findIndex((tab) => tab.id === id);
        tabRefs.current[index]?.focus();
      }
      return;
    }
    activeTabRef.current = id;
    if (options?.push !== false) {
      window.history.pushState(null, "", `#${id}`);
    }
    if (options?.focus) {
      const index = TABS.findIndex((tab) => tab.id === id);
      tabRefs.current[index]?.focus();
    }
    if (!panelRef.current) {
      setSelectedTab(id);
      return;
    }
    animatePanelOut(panelRef.current, () => { setSelectedTab(id); requestAnimationFrame(() => panelRef.current && animatePanelIn(panelRef.current)); });
  }, []);

  const [askUnread, setAskUnread] = useState(0);
  const askMinimizedRef = useRef(false);

  useEffect(() => {
    askMinimizedRef.current = askMinimized;
  }, [askMinimized]);

  // Only one panel expanded at a time. Opening a panel expands it and
  // minimizes (keeps mounted) the other, so both can sit as tabs.
  // Closing unmounts.
  const openShell = useCallback(() => {
    if (askOpen && !askMinimized) setAskMinimized(true);
    setShellMinimized(false);
    setShellOpen(true);
  }, [askOpen, askMinimized]);

  const openAsk = useCallback(() => {
    if (shellOpen && !shellMinimized) setShellMinimized(true);
    setAskMinimized(false);
    setAskUnread(0);
    setAskOpen(true);
  }, [shellOpen, shellMinimized]);

  const closeShell = useCallback(() => {
    setShellOpen(false);
    setShellMinimized(false);
  }, []);

  const closeAsk = useCallback(() => {
    setAskOpen(false);
    setAskMinimized(false);
  }, []);

  const toggleShell = useCallback(() => {
    if (shellMinimized) {
      setShellMinimized(false);
      return;
    }
    if (shellOpen) setShellMinimized(true);
    else openShell();
  }, [shellMinimized, shellOpen, openShell]);

  const toggleAsk = useCallback(() => {
    if (askMinimized) {
      setAskMinimized(false);
      setAskUnread(0);
      return;
    }
    if (askOpen) setAskMinimized(true);
    else openAsk();
  }, [askMinimized, askOpen, openAsk]);

  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  useEffect(() => {
    if (initialPanelInRef.current) return;
    initialPanelInRef.current = true;
    if (panelRef.current) animatePanelIn(panelRef.current);
  }, []);

  // Warm the Ask model once the user is inside the site, so it is READY
  // by the time they open ASK. Idle-scheduled: never blocks the boot.
  useEffect(() => {
    if (!booted) return;
    const idleWindow = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (handle: number) => void;
    };
    if (typeof idleWindow.requestIdleCallback === "function") {
      const handle = idleWindow.requestIdleCallback(loadAskModel, { timeout: 3000 });
      return () => idleWindow.cancelIdleCallback?.(handle);
    }
    const timeout = setTimeout(loadAskModel, 2000);
    return () => clearTimeout(timeout);
  }, [booted]);

  useEffect(() => {
    const moveIndicator = () => {
      const indicator = indicatorRef.current;
      const index = TABS.findIndex((tab) => tab.id === activeTab);
      const target = tabRefs.current[index];
      if (indicator && target) animateTabIndicator(indicator, target);
    };
    moveIndicator();
    window.addEventListener("resize", moveIndicator);
    return () => window.removeEventListener("resize", moveIndicator);
  }, [activeTab]);

  useEffect(() => {
    const update = () => setClock(formatClock(new Date()));
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!booted) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key < "1" || event.key > "5") return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const tab = TABS[Number(event.key) - 1];
      if (tab) selectTab(tab.id);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [booted, selectTab]);

  useEffect(() => {
    if (!booted) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (shellOpen) closeShell();
        else if (askOpen) closeAsk();
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key !== "`") return;
      const target = event.target as HTMLElement | null;
      const isField =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (isField && !shellOpen) return;
      event.preventDefault();
      // Backtick restores a minimized SHELL, minimizes an expanded one,
      // and opens (and expands) it otherwise.
      if (shellMinimized) {
        setShellMinimized(false);
      } else if (shellOpen) {
        setShellMinimized(true);
      } else {
        openShell();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [booted, shellOpen, askOpen, shellMinimized, closeShell, closeAsk, openShell]);

  useEffect(() => {
    const onHashChange = () => {
      selectTab(getHashTab(), { push: false });
    };
    window.addEventListener("popstate", onHashChange);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      window.removeEventListener("popstate", onHashChange);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [selectTab]);

  const onTabListKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const index = tabRefs.current.findIndex((tab) => tab === event.target);
    if (index === -1) return;
    let nextIndex: number;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        nextIndex = (index + 1) % TABS.length;
        break;
      case "ArrowLeft":
      case "ArrowUp":
        nextIndex = (index - 1 + TABS.length) % TABS.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = TABS.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    selectTab(TABS[nextIndex].id, { focus: true });
  };

  const activeContent =
    activeTab === "summary" ? (
      <SummaryTab />
    ) : activeTab === "experience" ? (
      <ExperienceTab />
    ) : activeTab === "education" ? (
      <EducationTab />
    ) : activeTab === "certs" ? (
      <CertsTab />
    ) : (
      <ProjectsTab />
    );

  return (
    <>
      <div
        className="bezel relative flex h-[100dvh] flex-col overflow-hidden"
        // Desktop side panels are non-modal: the page stays usable.
        // Mobile modals (and pre-boot) still inert the bezel.
        inert={
          mounted &&
          (!booted || (!isDesktop && !shellMinimized && !askMinimized && (shellOpen || askOpen)))
        }
      >
        <PhosphorBackground active={booted && activeTab === "summary"} />
        <div aria-hidden="true" className="vignette" />
        <div aria-hidden="true" className="crt-flicker" />

        <a
          href="#panel"
          onClick={(event) => {
            event.preventDefault();
            document.getElementById("panel")?.focus({ preventScroll: true });
          }}
          className="sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:left-4 focus-visible:top-4 focus-visible:z-[60] focus-visible:border focus-visible:border-accent focus-visible:bg-accent focus-visible:px-4 focus-visible:py-3 focus-visible:text-sm focus-visible:font-semibold focus-visible:text-accent-foreground"
        >
          Skip to content
        </a>

        <header className="relative z-10 flex min-h-11 items-center gap-3 border-b border-border bg-[hsl(var(--background)/0.85)] px-4 py-2 sm:px-6">
          <span
            aria-hidden="true"
            className="mono shrink-0 text-xl font-bold leading-none text-accent"
            style={{ textShadow: "0 0 8px hsl(32 100% 50% / 0.8), 0 0 24px hsl(30 100% 45% / 0.45)" }}
          >
            MM
          </span>
          <h1 className="mono text-xs tracking-[0.2em] text-accent sm:text-sm">MARCELO // SOFTWARE ENGINEER</h1>
        </header>

        <div
          role="tablist"
          aria-label="Portfolio sections"
          className="relative z-10 flex overflow-x-auto border-b border-border bg-[hsl(var(--background)/0.85)]"
          onKeyDown={onTabListKeyDown}
        >
          {TABS.map((tab, index) => {
            const isActive = tab.id === activeTab;
            return (
              <a
                key={tab.id}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                role="tab"
                id={`tab-${tab.id}`}
                href={`#${tab.id}`}
                aria-selected={isActive}
                aria-controls="panel"
                tabIndex={isActive ? 0 : -1}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
                  event.preventDefault();
                  selectTab(tab.id);
                }}
                className={`pressable flex min-h-11 shrink-0 items-center border-r border-border px-4 py-3 text-xs tracking-wider transition-colors ${
                  isActive
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:text-accent"
                }`}
              >
                [{index + 1}] {tab.label}
              </a>
            );
          })}
          <span
            ref={indicatorRef}
            aria-hidden="true"
            className="absolute bottom-0 left-0 h-[2px] bg-accent"
          />
        </div>

        <main
          className={`relative z-10 min-h-0 flex-1 overflow-hidden transition-[margin] duration-300 ease-out ${
            isDesktop && ((shellOpen && !shellMinimized) || (askOpen && !askMinimized)) ? "md:mr-[432px]" : ""
          }`}
        >
          <div
            id="panel"
            tabIndex={-1}
            role="tabpanel"
            aria-labelledby={`tab-${activeTab}`}
            className="h-full overflow-y-auto px-4 py-4 sm:px-6 sm:py-6"
          >
            <div
              ref={panelRef}
              className={`panel mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-8 ${activeTab === "summary" ? "bg-[hsl(var(--card)/0.18)]" : ""}`}
            >
              <PanelEntrance key={activeTab}>{activeContent}</PanelEntrance>
            </div>
          </div>
        </main>

        <footer className="relative z-10 flex min-h-11 flex-wrap items-center gap-x-4 gap-y-1 border-t border-border bg-[hsl(var(--background)/0.9)] px-4 py-2 text-xs sm:px-6">
          <span className="text-green-400">SYS: ONLINE</span>
          <span className="hidden sm:inline">HOST: meet-marcelo.vercel.app</span>
          <span className="hidden sm:flex items-center gap-1" role="group" aria-label="Keyboard navigation">
            <span className="mr-1">KEYS</span>
            {TABS.map((tab, index) => (
              <button
                key={tab.id}
                type="button"
                aria-label={`Go to ${tab.label.charAt(0) + tab.label.slice(1).toLowerCase()}`}
                aria-current={tab.id === activeTab ? "true" : undefined}
                onClick={() => selectTab(tab.id)}
                className={`pressable inline-flex min-h-11 min-w-11 items-center justify-center border px-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 ${
                  tab.id === activeTab
                    ? "border-accent bg-accent text-accent-foreground"
                    : "hoverable border-border text-muted-foreground hover:border-accent/70 hover:text-accent"
                }`}
              >
                {index + 1}
              </button>
            ))}
          </span>
          <button
            type="button"
            aria-pressed={shellOpen}
            onClick={toggleShell}
            className={`pressable inline-flex min-h-11 items-center border px-2 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 ${
              shellOpen
                ? "border-accent bg-accent text-accent-foreground"
                : "hoverable border-border text-muted-foreground hover:border-accent/70 hover:text-accent"
            }`}
          >
            SHELL
          </button>
          <button
            type="button"
            aria-pressed={askOpen}
            onClick={toggleAsk}
            className={`pressable inline-flex min-h-11 items-center border px-2 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 ${
              askOpen
                ? "border-accent bg-accent text-accent-foreground"
                : "hoverable border-border text-muted-foreground hover:border-accent/70 hover:text-accent"
            }`}
          >
            ASK
          </button>
          <span className="ml-auto tabular-nums">{clock}</span>
        </footer>
      </div>

      {booted && shellOpen ? (
        <EasterEggTerminal
          open
          desktop={isDesktop}
          minimized={shellMinimized}
          onMinimize={() => setShellMinimized(true)}
          onRestore={() => setShellMinimized(false)}
          onClose={closeShell}
          onOpenTab={(id) => {
            selectTab(id);
            closeShell();
          }}
        />
      ) : null}

      {booted && askOpen ? (
        <AskPanel
          open
          desktop={isDesktop}
          minimized={askMinimized}
          unread={askUnread}
          onNewAnswer={() => {
            if (askMinimizedRef.current) setAskUnread((count) => count + 1);
          }}
          onMinimize={() => setAskMinimized(true)}
          onRestore={() => {
            setAskMinimized(false);
            setAskUnread(0);
          }}
          onClose={closeAsk}
          onNavigate={(id) => {
            selectTab(id);
            closeAsk();
          }}
        />
      ) : null}

      {mounted && !booted ? <Bootloader onEnter={() => setBooted(true)} /> : null}
    </>
  );
}
