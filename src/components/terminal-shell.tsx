"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { AskPanel } from "@/components/ask-panel";
import { Bootloader } from "@/components/bootloader";
import { EasterEggTerminal } from "@/components/easter-egg-terminal";
import { PanelEntrance } from "@/components/panel-entrance";
import { PhosphorBackground } from "@/components/phosphor-background";
import { CertsTab } from "@/components/tabs/certs-tab";
import { EducationTab } from "@/components/tabs/education-tab";
import { ExperienceTab } from "@/components/tabs/experience-tab";
import { ProjectsTab } from "@/components/tabs/projects-tab";
import { SummaryTab } from "@/components/tabs/summary-tab";
import Image from "next/image";
import { ArrowUpRight, Check, Link2, Share2 } from "lucide-react";
import { animateTabIndicator } from "@/lib/animate";
import { TABS, type TabId } from "@/lib/tabs";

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
const SM_AND_UP_QUERY = "(min-width: 640px)";
const MENU_ENTER_FALLBACK_MS = 60;
const MENU_CLOSE_DURATION_MS = 200;

function scrollTabIntoView(tablist: HTMLDivElement, tab: HTMLAnchorElement) {
  const tabLeft = tab.offsetLeft;
  const tabRight = tabLeft + tab.offsetWidth;
  if (tabLeft < tablist.scrollLeft) tablist.scrollLeft = tabLeft;
  else if (tabRight > tablist.scrollLeft + tablist.clientWidth) tablist.scrollLeft = tabRight - tablist.clientWidth;
}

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
  const [shellClosing, setShellClosing] = useState(false);
  const [shellMinimized, setShellMinimized] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [askClosing, setAskClosing] = useState(false);
  const [askMinimized, setAskMinimized] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [menuClosing, setMenuClosing] = useState(false);
  const [menuEntered, setMenuEntered] = useState(false);
  const [clock, setClock] = useState("");
  const [linkFeedback, setLinkFeedback] = useState<"copy" | "share" | null>(null);
  const linkFeedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flashLinkFeedback = useCallback((kind: "copy" | "share") => {
    setLinkFeedback(kind);
    if (linkFeedbackTimer.current) clearTimeout(linkFeedbackTimer.current);
    linkFeedbackTimer.current = setTimeout(() => setLinkFeedback(null), 1600);
  }, []);

  const shareSiteLink = useCallback(async () => {
    const shareData = { title: "Marcelo Marreiros", url: window.location.href };
    if (typeof navigator.share === "function") {
      try {
        await navigator.share(shareData);
      } catch (dismissedShareSheet) {
        void dismissedShareSheet;
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(shareData.url);
      flashLinkFeedback("share");
    } catch (unavailableShareDestination) {
      void unavailableShareDestination;
    }
  }, [flashLinkFeedback]);

  const copySiteLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      flashLinkFeedback("copy");
    } catch (clipboardUnavailable) {
      void clipboardUnavailable;
      await shareSiteLink();
    }
  }, [flashLinkFeedback, shareSiteLink]);
  const activeTab = selectedTab ?? hashTab;
  const tabRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const tablistRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const activeTabRef = useRef<TabId>("summary");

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
    setSelectedTab(id);
  }, []);

  type PanelKind = "shell" | "ask";

  const minimizePanel = useCallback((panel: PanelKind) => {
    if (panel === "shell") setShellMinimized(true);
    else setAskMinimized(true);
  }, []);

  const openOrRestorePanel = useCallback(
    (panel: PanelKind) => {
      if (panel === "shell") {
        if (askOpen) minimizePanel("ask");
        setShellClosing(false);
        setShellMinimized(false);
        setShellOpen(true);
      } else {
        if (shellOpen) minimizePanel("shell");
        setAskClosing(false);
        setAskMinimized(false);
        setAskOpen(true);
      }
    },
    [askOpen, shellOpen, minimizePanel],
  );

  const closePanel = useCallback(
    (panel: PanelKind) => {
      if (panel === "shell") {
        if (shellMinimized) {
          setShellOpen(false);
          setShellMinimized(false);
          return;
        }
        if (!shellClosing) setShellClosing(true);
      } else {
        if (askMinimized) {
          setAskOpen(false);
          setAskMinimized(false);
          return;
        }
        if (!askClosing) setAskClosing(true);
      }
    },
    [shellMinimized, askMinimized, shellClosing, askClosing],
  );

  const handlePanelExited = useCallback((panel: PanelKind) => {
    if (panel === "shell") {
      setShellOpen(false);
      setShellClosing(false);
    } else {
      setAskOpen(false);
      setAskClosing(false);
    }
  }, []);

  const togglePanel = useCallback(
    (panel: PanelKind) => {
      if (panel === "shell") {
        if (shellClosing || !shellOpen || shellMinimized) openOrRestorePanel("shell");
        else minimizePanel("shell");
      } else {
        if (askClosing || !askOpen || askMinimized) openOrRestorePanel("ask");
        else minimizePanel("ask");
      }
    },
    [shellOpen, askOpen, shellClosing, askClosing, shellMinimized, askMinimized, openOrRestorePanel, minimizePanel],
  );

  const openMenu = useCallback(() => {
    setMenuClosing(false);
    setMenuEntered(false);
    setMenuMounted(true);
  }, []);

  const closeMenu = useCallback(() => {
    if (!menuMounted) return;
    setMenuEntered(false);
    setMenuClosing(true);
    setTimeout(() => {
      setMenuMounted(false);
      setMenuClosing(false);
    }, MENU_CLOSE_DURATION_MS);
  }, [menuMounted]);

  useEffect(() => {
    if (!menuMounted) return;
    const menuEnterFrame = requestAnimationFrame(() => setMenuEntered(true));
    const menuEnterFallbackTimer = setTimeout(() => setMenuEntered(true), MENU_ENTER_FALLBACK_MS);
    return () => {
      cancelAnimationFrame(menuEnterFrame);
      clearTimeout(menuEnterFallbackTimer);
    };
  }, [menuMounted]);

  useEffect(() => {
    const mediaQuery = window.matchMedia(SM_AND_UP_QUERY);
    const handleViewportReachingSm = () => {
      if (mediaQuery.matches) closeMenu();
    };
    mediaQuery.addEventListener("change", handleViewportReachingSm);
    return () => mediaQuery.removeEventListener("change", handleViewportReachingSm);
  }, [closeMenu]);

  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  useEffect(() => {
    const moveIndicator = () => {
      const indicator = indicatorRef.current;
      const index = TABS.findIndex((tab) => tab.id === activeTab);
      const target = tabRefs.current[index];
      if (indicator && target) animateTabIndicator(indicator, target);
    };
    moveIndicator();
    const list = tablistRef.current;
    const target = tabRefs.current[TABS.findIndex((tab) => tab.id === activeTab)];
    if (list && target) scrollTabIntoView(list, target);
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
      if (tab) {
        selectTab(tab.id);
        if (menuMounted) closeMenu();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [booted, selectTab, menuMounted, closeMenu]);

  useEffect(() => {
    if (!booted) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (menuMounted) closeMenu();
        else if (shellOpen) closePanel("shell");
        else if (askOpen) closePanel("ask");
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
      togglePanel("shell");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [booted, shellOpen, askOpen, menuMounted, closePanel, togglePanel, closeMenu]);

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

  const mobilePanelOpen = !isDesktop && !shellMinimized && !askMinimized && (shellOpen || askOpen);
  const bezelInert = mounted && (!booted || mobilePanelOpen);

  return (
    <>
      <div className="bezel relative flex h-[100dvh] flex-col overflow-hidden" inert={bezelInert}>
        <PhosphorBackground active={booted} tab={activeTab} />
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
          <Image src="/mm-logo.jpg" alt="Marcelo Marreiros" width={28} height={28} priority className="h-7 w-7 shrink-0 object-cover" />
          <h1 className="mono absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center text-xs leading-snug tracking-[0.2em] text-accent sm:static sm:translate-x-0 sm:translate-y-0 sm:text-left sm:text-sm">
            <span className="block sm:inline">MARCELO MARREIROS</span>{" "}
            <span className="block sm:inline">
              <span className="hidden sm:inline">{"// "}</span>SOFTWARE ENGINEER
            </span>
          </h1>
          <button
            type="button"
            onClick={openMenu}
            aria-expanded={menuMounted}
            aria-controls="mobile-nav"
            aria-label="Open navigation menu"
            className="pressable ml-auto inline-flex min-h-11 shrink-0 items-center gap-2 border border-border px-3 text-xs tracking-wider text-muted-foreground transition-colors hover:border-accent/70 hover:text-accent sm:hidden"
          >
            <span aria-hidden="true" className="flex flex-col gap-1">
              <span className="block h-px w-4 bg-current" />
              <span className="block h-px w-4 bg-current" />
              <span className="block h-px w-4 bg-current" />
            </span>
          </button>
        </header>

        <div
          ref={tablistRef}
          role="tablist"
          aria-label="Portfolio sections"
          className="relative z-10 hidden overflow-x-auto border-b border-border bg-[hsl(var(--background)/0.85)] sm:flex"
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

        {menuMounted ? (
          <>
            <div
              aria-hidden="true"
              onClick={closeMenu}
              className="fixed inset-0 z-40 bg-black/70 transition-opacity duration-300 sm:hidden"
              style={{ opacity: menuEntered && !menuClosing ? 1 : 0 }}
            />
            <aside
              id="mobile-nav"
              role="dialog"
              aria-modal="true"
              aria-label="Section navigation"
              className="fixed bottom-0 right-0 top-0 z-50 flex w-[min(320px,85vw)] flex-col border-l border-border bg-[hsl(var(--background))] p-4 sm:hidden"
              style={{
                transform: menuClosing || !menuEntered ? "translateX(100%)" : "translateX(0)",
                transition: menuClosing
                  ? "transform 200ms cubic-bezier(0.3, 0, 0.8, 0.15)"
                  : "transform 300ms cubic-bezier(0.05, 0.7, 0.1, 1)",
              }}
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <p className="mono text-xs uppercase tracking-[0.2em] text-accent">NAV</p>
                <button
                  type="button"
                  onClick={closeMenu}
                  aria-label="Close navigation menu"
                  className="pressable inline-flex min-h-11 min-w-11 items-center justify-center border border-border text-lg leading-none text-muted-foreground transition-colors hover:border-accent/70 hover:text-accent"
                >
                  ×
                </button>
              </div>
              <nav aria-label="Sections" className="flex flex-col gap-2">
                {TABS.map((tab, index) => {
                  const isActive = tab.id === activeTab;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        selectTab(tab.id);
                        closeMenu();
                      }}
                      aria-current={isActive ? "page" : undefined}
                      className={`pressable flex min-h-12 items-center justify-between gap-3 border px-4 py-3 text-left text-xs tracking-wider transition-colors ${
                        isActive
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border text-muted-foreground hover:border-accent/70 hover:text-accent"
                      }`}
                    >
                      <span>
                        [{index + 1}] {tab.label}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </aside>
          </>
        ) : null}

        <main
          className={`relative z-10 min-h-0 flex-1 overflow-hidden transition-[margin] ${
            shellClosing || askClosing
              ? "duration-200 ease-[cubic-bezier(0.3,0,0.8,0.15)]"
              : "duration-300 ease-[cubic-bezier(0.05,0.7,0.1,1)]"
          } ${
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
              className={`panel mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-8 ${activeTab === "summary" ? "bg-[hsl(var(--card)/0.18)]" : ""}`}
            >
              <PanelEntrance key={activeTab}>{activeContent}</PanelEntrance>
            </div>
          </div>
        </main>

        <footer className="relative z-10 flex min-h-11 flex-wrap items-center gap-x-4 gap-y-1 border-t border-border bg-[hsl(var(--background)/0.9)] px-4 py-2 text-xs sm:px-6">
          <a
            href="https://github.com/mmarreir/meet-marcelo"
            target="_blank"
            rel="noreferrer"
            className="mono hidden min-h-11 items-center gap-1 text-accent transition-colors hover:text-foreground md:inline-flex"
          >
            meet-marcelo repo
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <span className="hidden sm:inline">HOST: meet-marcelo.vercel.app</span>
          <span className="hidden items-center gap-1 md:flex">
            <button
              type="button"
              onClick={() => void copySiteLink()}
              aria-label={linkFeedback === "copy" ? "Link copied" : "Copy link to this site"}
              title="Copy link"
              className="pressable inline-flex min-h-11 min-w-11 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-accent/70 hover:text-accent"
            >
              {linkFeedback === "copy" ? <Check className="h-4 w-4 text-accent" /> : <Link2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => void shareSiteLink()}
              aria-label="Share this site"
              title="Share"
              className="pressable inline-flex min-h-11 min-w-11 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-accent/70 hover:text-accent"
            >
              {linkFeedback === "share" ? <Check className="h-4 w-4 text-accent" /> : <Share2 className="h-4 w-4" />}
            </button>
          </span>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              aria-pressed={shellOpen}
              onClick={() => togglePanel("shell")}
              className={`pressable inline-flex min-h-11 w-[68px] items-center justify-center border px-2 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 ${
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
              onClick={() => togglePanel("ask")}
              className={`pressable inline-flex min-h-11 w-[68px] items-center justify-center border px-2 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 ${
                askOpen
                  ? "border-accent bg-accent text-accent-foreground"
                  : "hoverable border-border text-muted-foreground hover:border-accent/70 hover:text-accent"
              }`}
            >
              ASK
            </button>
            <span aria-hidden="true" className="ml-2 h-6 w-px bg-border" />
            <span className="tabular-nums">{clock}</span>
          </div>
        </footer>
      </div>

      {booted && shellOpen ? (
        <EasterEggTerminal
          open
          desktop={isDesktop}
          minimized={shellMinimized}
          closing={shellClosing}
          onMinimize={() => minimizePanel("shell")}
          onClose={() => closePanel("shell")}
          onExited={() => handlePanelExited("shell")}
          onOpenTab={(id) => {
            selectTab(id);
            closePanel("shell");
          }}
        />
      ) : null}

      {booted && askOpen ? (
        <AskPanel
          open
          desktop={isDesktop}
          minimized={askMinimized}
          closing={askClosing}
          onMinimize={() => minimizePanel("ask")}
          onClose={() => closePanel("ask")}
          onExited={() => handlePanelExited("ask")}
          onNavigate={(id) => {
            selectTab(id);
            closePanel("ask");
          }}
        />
      ) : null}

      {mounted && !booted ? <Bootloader onEnter={() => setBooted(true)} /> : null}
    </>
  );
}
