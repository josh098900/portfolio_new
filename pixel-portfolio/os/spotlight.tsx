"use client";

import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import { notes, notePreview, noteText, type Note } from "@/content/notes";
import { projects, type Project } from "@/content/projects";
import { AppIcon, Glyph, type GlyphName } from "./icons";
import { useLive } from "./live";
import { setTheme, usePrefs, useTheme } from "./prefs";
import { apps, homeRoute, readyApps, type AppId, type Route } from "./routes";
import { playSound } from "./sound";
import { useOS } from "./store";
import { VoiceButton } from "./voice";
import styles from "./spotlight.module.css";

type Kind = "App" | "Project" | "Note" | "Action" | "Calculator" | "Assistant";

type BaseEntry = {
  id: string;
  kind: Kind;
  title: string;
  detail: string;
  text: string;
};

type Entry =
  | (BaseEntry & { kind: "App"; app: AppId; route: Route })
  | (BaseEntry & { kind: "Project"; app: "projects"; route: Route; project: Project })
  | (BaseEntry & { kind: "Note"; app: "notes"; route: Route; note: Note })
  | (BaseEntry & { kind: "Action"; glyph: GlyphName; tint: string; run: () => void })
  | (BaseEntry & { kind: "Calculator"; expression: string; value: string })
  | (BaseEntry & { kind: "Assistant"; question: string });

const staticIndex: Entry[] = [
  ...readyApps.map(app => ({
    id: `app-${app}`,
    kind: "App" as const,
    title: apps[app].name,
    detail: apps[app].description,
    text: apps[app].description,
    app,
    route: { app, sub: app === homeRoute.app ? homeRoute.sub : [] },
  })),
  ...projects.map(project => ({
    id: `project-${project.slug}`,
    kind: "Project" as const,
    title: project.title,
    detail: project.category,
    text: [project.description, project.intro, ...project.technologies].join(" "),
    app: "projects" as const,
    route: { app: "projects" as const, sub: [project.slug] },
    project,
  })),
  ...notes.map(note => ({
    id: `note-${note.id}`,
    kind: "Note" as const,
    title: note.title,
    detail: `Note in ${note.folder}`,
    text: noteText(note),
    app: "notes" as const,
    route: { app: "notes" as const, sub: [note.id] },
    note,
  })),
];

const suggestions = (["notes", "projects", "resume", "contact", "messages"] as AppId[])
  .filter(app => apps[app].ready)
  .slice(0, 4)
  .map(app => staticIndex.find(e => e.id === `app-${app}`)!);

const filters: { kind: "App" | "Project" | "Note" | "Action"; label: string; icon: GlyphName }[] = [
  { kind: "App", label: "Apps", icon: "apps" },
  { kind: "Project", label: "Projects", icon: "folder" },
  { kind: "Note", label: "Notes", icon: "note" },
  { kind: "Action", label: "Actions", icon: "sparkles" },
];

/** Safe arithmetic parser for Spotlight calculator (no eval / Function). */
function evaluateMath(raw: string): string | null {
  const pct = raw.trim().match(/^(-?\d+(?:\.\d+)?)\s*%\s*of\s*(-?\d+(?:\.\d+)?)$/i);
  if (pct) {
    const res = (Number(pct[1]) / 100) * Number(pct[2]);
    return Number.isFinite(res) ? formatNum(res) : null;
  }
  const cleaned = raw.replace(/\s+/g, "").replace(/[×x]/gi, "*").replace(/÷/g, "/");
  if (!/^[\d.+\-*/()]+$/.test(cleaned) || !/[+\-*/]/.test(cleaned)) return null;

  let i = 0;
  const peek = () => cleaned[i];
  const parseExpr = (): number => {
    let left = parseTerm();
    while (peek() === "+" || peek() === "-") {
      const op = cleaned[i++];
      const right = parseTerm();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  };
  const parseTerm = (): number => {
    let left = parseFactor();
    while (peek() === "*" || peek() === "/") {
      const op = cleaned[i++];
      const right = parseFactor();
      left = op === "*" ? left * right : left / right;
    }
    return left;
  };
  const parseFactor = (): number => {
    if (peek() === "+") { i++; return parseFactor(); }
    if (peek() === "-") { i++; return -parseFactor(); }
    if (peek() === "(") {
      i++;
      const val = parseExpr();
      if (cleaned[i++] !== ")") return NaN;
      return val;
    }
    const start = i;
    while (i < cleaned.length && /[\d.]/.test(cleaned[i])) i++;
    if (start === i) return NaN;
    return Number(cleaned.slice(start, i));
  };

  const result = parseExpr();
  if (i !== cleaned.length || !Number.isFinite(result)) return null;
  return formatNum(result);
}

function formatNum(value: number) {
  return Number.isInteger(value) ? value.toLocaleString("en-GB") : Number(value.toPrecision(10)).toString();
}

function score(entry: Entry, query: string) {
  const title = entry.title.toLowerCase();
  const bonus = entry.kind === "App" ? 0.5 : 0;
  if (title === query) return 5 + bonus;
  if (title.startsWith(query)) return 3 + bonus;
  if (title.split(/\W+/).some(word => word.startsWith(query))) return 2 + bonus;
  if (entry.text.toLowerCase().includes(query)) return 1;
  return 0;
}

function Preview({ entry, onRun }: { entry: Entry | undefined; onRun: (entry: Entry) => void }) {
  if (!entry) return null;
  if (entry.kind === "Project") {
    const p = entry.project;
    return <aside className={styles.preview} aria-label={`${p.title} preview`}>
      {p.image && <img src={p.image} alt="" className={styles.previewImg} />}
      <span className={styles.previewEyebrow}>{p.category} · {p.status}</span>
      <strong>{p.title}</strong>
      <p>{p.description}</p>
      <ul className={styles.previewTags}>
        {p.technologies.slice(0, 4).map(t => <li key={t}>{t}</li>)}
      </ul>
      <div className={styles.previewActions}>
        <button type="button" className={styles.previewPrimary} onClick={() => onRun(entry)}>Open Case Study</button>
        <a href={p.github} target="_blank" rel="noreferrer" className={styles.previewSecondary}>GitHub</a>
      </div>
    </aside>;
  }
  if (entry.kind === "Note") {
    return <aside className={styles.preview} aria-label={`${entry.title} preview`}>
      <AppIcon app="notes" size={44} />
      <span className={styles.previewEyebrow}>Notes · {entry.note.folder}</span>
      <strong>{entry.title}</strong>
      <p>{notePreview(entry.note)}</p>
      <button type="button" className={styles.previewPrimary} onClick={() => onRun(entry)}>Open Note</button>
    </aside>;
  }
  if (entry.kind === "App") {
    return <aside className={styles.preview} aria-label={`${entry.title} preview`}>
      <AppIcon app={entry.app} size={64} />
      <span className={styles.previewEyebrow}>Application</span>
      <strong>{entry.title}</strong>
      <p>{entry.detail}</p>
      <span className={styles.previewHint}>Press Return to open</span>
    </aside>;
  }
  if (entry.kind === "Calculator") {
    return <aside className={styles.preview} aria-label="Calculator result">
      <span className={styles.previewEyebrow}>Calculator</span>
      <span className={styles.calcBig}>{entry.value}</span>
      <p>{entry.expression}</p>
      <span className={styles.previewHint}>Press Return to copy result</span>
    </aside>;
  }
  if (entry.kind === "Assistant") {
    return <aside className={styles.preview} aria-label="Ask Josh's Assistant">
      <AppIcon app="messages" size={56} />
      <span className={styles.previewEyebrow}>Josh&apos;s Assistant</span>
      <strong>“{entry.question}”</strong>
      <p>Opens Messages and asks Josh&apos;s AI assistant right away.</p>
      <span className={styles.previewHint}>Press Return to ask</span>
    </aside>;
  }
  return <aside className={styles.preview} aria-label={`${entry.title} preview`}>
    <span className={styles.previewBadge} style={{ background: entry.tint }} aria-hidden="true">
      <Glyph name={entry.glyph} size={26} />
    </span>
    <span className={styles.previewEyebrow}>Quick Action</span>
    <strong>{entry.title}</strong>
    <p>{entry.detail}</p>
    <span className={styles.previewHint}>Press Return to run</span>
  </aside>;
}

function SpotlightPanel() {
  const open = useOS(s => s.open);
  const launch = useOS(s => s.launch);
  const reset = useOS(s => s.reset);
  const setOverlay = useOS(s => s.setOverlay);
  const theme = useTheme();
  const spatial = usePrefs(s => s.spatial);
  const setSpatial = usePrefs(s => s.setSpatial);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"App" | "Project" | "Note" | "Action" | null>(null);
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    playSound("pop");
  }, []);

  const close = () => setOverlay(null);

  const actions = useMemo<Entry[]>(() => {
    const dark = theme === "dark";
    return [
      {
        id: "action-theme",
        kind: "Action",
        title: dark ? "Switch to Light Mode" : "Switch to Dark Mode",
        detail: "Appearance",
        text: "dark mode light mode theme appearance toggle",
        glyph: dark ? "sun" : "moon",
        tint: dark ? "#ff9f0a" : "#5e5ce6",
        run: () => setTheme(dark ? "light" : "dark"),
      },
      {
        id: "action-airdrop",
        kind: "Action",
        title: "AirDrop Josh's CV",
        detail: "Download 1-page PDF via AirDrop",
        text: "airdrop cv resume pdf download share",
        glyph: "share",
        tint: "#0a84ff",
        run: () => {
          launch("resume");
          setTimeout(() => window.dispatchEvent(new CustomEvent("josh:airdrop")), 60);
        },
      },
      {
        id: "action-visionos",
        kind: "Action",
        title: spatial ? "Exit visionOS Mode" : "Enter visionOS 3D Mode",
        detail: "Float windows in spatial 3D",
        text: "visionos spatial 3d mode apple vision pro",
        glyph: "vision",
        tint: "#5e5ce6",
        run: () => setSpatial(!spatial),
      },
      {
        id: "action-notifications",
        kind: "Action",
        title: "Open Notification Center",
        detail: "Achievements & hidden gems",
        text: "notifications achievements hidden gems tips clock",
        glyph: "bell",
        tint: "#ff375f",
        run: () => setOverlay("notification-center"),
      },
      {
        id: "action-shortcuts",
        kind: "Action",
        title: "Keyboard Shortcuts",
        detail: "View all JoshOS shortcuts",
        text: "keyboard shortcuts hotkeys help cheatsheet",
        glyph: "keyboard",
        tint: "#32ade6",
        run: () => setOverlay("shortcuts"),
      },
      {
        id: "action-mission",
        kind: "Action",
        title: "Mission Control",
        detail: "View all open windows",
        text: "mission control expose windows overview",
        glyph: "table",
        tint: "#30d158",
        run: () => setOverlay("mission-control"),
      },
      {
        id: "action-magnifier",
        kind: "Action",
        title: "Liquid Glass Magnifier",
        detail: "Refracting lens (or hold ⌥)",
        text: "magnifier lens glass zoom option",
        glyph: "search",
        tint: "#0a84ff",
        run: () => window.dispatchEvent(new CustomEvent("josh:magnifier")),
      },
      {
        id: "action-snow",
        kind: "Action",
        title: "Make it Snow",
        detail: "Snowflakes over the desktop",
        text: "snow weather winter particles sky",
        glyph: "snow",
        tint: "#30b0c7",
        run: () => useLive.getState().setSky("snow"),
      },
      {
        id: "action-rain",
        kind: "Action",
        title: "Make it Rain",
        detail: "Raindrops on the glass",
        text: "rain weather storm drops sky",
        glyph: "rain",
        tint: "#0a84ff",
        run: () => useLive.getState().setSky("rain"),
      },
      {
        id: "action-screensaver",
        kind: "Action",
        title: "Start Screen Saver",
        detail: "Liquid glass hello screen saver",
        text: "screen saver screensaver hello sleep",
        glyph: "sun",
        tint: "#ff9f0a",
        run: () => setOverlay("screensaver"),
      },
      {
        id: "action-reset",
        kind: "Action",
        title: "Reset Desktop",
        detail: "Return to the default About note",
        text: "reset desktop clean up close all windows",
        glyph: "rewatch",
        tint: "#8e8e93",
        run: () => reset(),
      },
    ];
  }, [theme, spatial, launch, reset, setOverlay, setSpatial]);

  const results = useMemo<Entry[]>(() => {
    const trimmed = query.trim();
    const q = trimmed.toLowerCase();
    const all = [...staticIndex, ...actions];
    const pool = filter ? all.filter(e => e.kind === filter) : all;

    if (!q) return filter ? pool : suggestions;

    const list: Entry[] = [];
    if (!filter) {
      const math = evaluateMath(trimmed);
      if (math !== null) {
        list.push({
          id: "calc-result",
          kind: "Calculator",
          title: `= ${math}`,
          detail: "Copy result",
          text: trimmed,
          expression: trimmed,
          value: math,
        });
      }
    }

    const matched = pool
      .map(e => ({ e, s: score(e, q) }))
      .filter(r => r.s > 0)
      .sort((a, b) => b.s - a.s)
      .map(r => r.e)
      .slice(0, 7);

    list.push(...matched);

    const looksLikeQuestion = trimmed.length >= 4 && (trimmed.includes("?") || /^(what|who|why|how|where|when|does|is|can|tell)\b/i.test(trimmed));
    if (!filter && (list.length === 0 || looksLikeQuestion)) {
      list.push({
        id: "ask-assistant",
        kind: "Assistant",
        title: `Ask Josh's Assistant: “${trimmed}”`,
        detail: "Messages AI",
        text: trimmed,
        question: trimmed,
      });
    }

    return list.slice(0, 8);
  }, [query, filter, actions]);

  function choose(entry: Entry) {
    playSound("click");
    if (entry.kind === "Calculator") {
      navigator.clipboard?.writeText(entry.value).catch(() => {});
      setCopied(true);
      setTimeout(() => { setCopied(false); close(); }, 550);
      return;
    }
    if (entry.kind === "Assistant") {
      close();
      useLive.getState().setVoice({ question: entry.question });
      launch("messages");
      return;
    }
    if (entry.kind === "Action") {
      close();
      entry.run();
      return;
    }
    close();
    open(entry.route);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive(i => results.length ? (i + step + results.length) % results.length : 0);
    } else if (event.key === "Enter" && results[active]) {
      event.preventDefault();
      choose(results[active]);
    }
  }

  const safeActive = results[active] ? active : 0;
  const heading = query.trim() ? null : filter ? `${filters.find(f => f.kind === filter)!.label}` : "Suggestions";

  return <div className={styles.backdrop} onPointerDown={e => e.target === e.currentTarget && close()}>
    <div className={styles.panel} role="dialog" aria-modal="true" aria-label="Spotlight">
      <div className={styles.top}>
        <label className={`${styles.bar} glass`}>
          <Glyph name="search" size={24} />
          <input
            autoFocus
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls="spotlight-results"
            aria-activedescendant={results[safeActive] ? `spotlight-${results[safeActive].id}` : undefined}
            aria-autocomplete="list"
            aria-label="Spotlight search"
            placeholder="Search apps, actions, math, or ask Josh's AI…"
            value={query}
            onChange={e => { setQuery(e.target.value); setActive(0); }}
            onKeyDown={onKeyDown}
          />
        </label>
        <VoiceButton className={`${styles.filter} glass`} size={24} />
        {filters.map(f => <button key={f.kind} type="button" className={`${styles.filter} glass`} aria-pressed={filter === f.kind} aria-label={`Only ${f.label.toLowerCase()}`} title={f.label}
          onClick={() => { setFilter(current => current === f.kind ? null : f.kind); setActive(0); }}>
          <Glyph name={f.icon} size={22} />
        </button>)}
      </div>
      {results.length > 0
        ? <div className={`${styles.results} ${styles.split} glass`}>
          <div className={styles.listPane}>
            {heading && <p className={styles.heading}>{heading}</p>}
            <ul id="spotlight-results" role="listbox" aria-label="Results">
              {results.map((entry, i) => <li key={entry.id} id={`spotlight-${entry.id}`} role="option" aria-selected={i === safeActive}
                onPointerMove={() => setActive(i)} onClick={() => choose(entry)}>
                {entry.kind === "Action" ? (
                  <span className={styles.actionGlyph} style={{ background: entry.tint }} aria-hidden="true"><Glyph name={entry.glyph} size={16} /></span>
                ) : entry.kind === "Calculator" ? (
                  <span className={styles.actionGlyph} style={{ background: "#ff9f0a" }} aria-hidden="true"><Glyph name="calculator" size={16} /></span>
                ) : entry.kind === "Assistant" ? (
                  <AppIcon app="messages" size={30} />
                ) : (
                  <AppIcon app={entry.app} size={30} />
                )}
                <span className={styles.title}>{entry.title}</span>
                <span className={styles.detail}>
                  {entry.kind === "Calculator" && copied ? "Copied!" : entry.kind === "App" ? "Application" : entry.detail}
                </span>
              </li>)}
            </ul>
          </div>
          <Preview entry={results[safeActive]} onRun={choose} />
        </div>
        : <p className={`${styles.results} ${styles.empty} glass`}>No results for “{query.trim()}”</p>}
    </div>
  </div>;
}

/** Mounted only while open, so each visit starts with an empty search. */
export function Spotlight() {
  const isOpen = useOS(s => s.overlay === "spotlight");
  return isOpen ? <SpotlightPanel /> : null;
}
