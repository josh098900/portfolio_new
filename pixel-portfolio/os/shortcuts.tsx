"use client";

import { useEffect, useState } from "react";
import { Glyph } from "./icons";
import { AppIcon } from "./icons";
import { appIds, apps, type AppId } from "./routes";
import type { Shell } from "./shell";
import { playSound } from "./sound";
import { useOS, useOSStore } from "./store";
import styles from "./shortcuts.module.css";

/** macOS-style floating App Switcher triggered with Option+Tab (desktop). */
export function AppSwitcher({ shell }: { shell: Shell | null }) {
  const store = useOSStore();
  const [openApps, setOpenApps] = useState<AppId[] | null>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (shell !== "desktop") return;

    let list: AppId[] | null = null;
    let activeIndex = 0;

    const commit = () => {
      if (!list) return;
      const chosen = list[activeIndex];
      list = null;
      setOpenApps(null);
      if (chosen) {
        playSound("click");
        const win = store.getState().windows[chosen];
        if (win) store.getState().open({ app: chosen, sub: win.sub });
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey && event.key === "Tab") {
        const windows = store.getState().windows;
        const running = appIds
          .filter(app => Boolean(windows[app]))
          .sort((a, b) => (windows[b]!.z - windows[a]!.z));
        if (running.length < 2) return;
        event.preventDefault();
        if (!list) {
          list = running;
          activeIndex = event.shiftKey ? running.length - 1 : 1;
          playSound("pop");
        } else {
          const step = event.shiftKey ? -1 : 1;
          activeIndex = (activeIndex + step + list.length) % list.length;
          playSound("click");
        }
        setOpenApps([...list]);
        setIndex(activeIndex);
      } else if (event.key === "Escape" && list) {
        event.preventDefault();
        list = null;
        setOpenApps(null);
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === "Alt" && list) commit();
    };

    const onBlur = () => {
      if (list) { list = null; setOpenApps(null); }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [shell, store]);

  if (!openApps) return null;

  return <div className={styles.switcherBackdrop} role="dialog" aria-label="App Switcher">
    <div className={`${styles.switcher} glass`}>
      {openApps.map((app, i) => (
        <button
          key={app}
          type="button"
          className={styles.switcherItem}
          data-selected={i === index || undefined}
          onClick={() => {
            const win = store.getState().windows[app];
            if (win) store.getState().open({ app, sub: win.sub });
            setOpenApps(null);
          }}
        >
          <AppIcon app={app} size={60} />
          <span>{apps[app].name}</span>
        </button>
      ))}
    </div>
  </div>;
}

const shortcutGroups: { title: string; rows: { keys: string[]; label: string }[] }[] = [
  {
    title: "Navigation & Search",
    rows: [
      { keys: ["⌘", "K"], label: "Open Spotlight (search, math, actions & AI)" },
      { keys: ["⌥", "Tab"], label: "Switch between open windows" },
      { keys: ["⌃", "↑"], label: "Open Mission Control" },
      { keys: ["⌘", "/"], label: "Show or hide this shortcuts sheet" },
      { keys: ["Esc"], label: "Close overlays, Quick Look, or menus" },
    ],
  },
  {
    title: "Hidden Gestures & Details",
    rows: [
      { keys: ["Hold ⌥"], label: "Activate Liquid Glass Magnifier lens" },
      { keys: ["Space"], label: "Quick Look a focused project in Projects" },
      { keys: ["Right-Click"], label: "Desktop, Dock, and window title bar menus" },
      { keys: ["Drag Edge"], label: "Tile windows to halves or quarters" },
      { keys: ["Clock"], label: "Open Notification Center & Explore tips" },
    ],
  },
];

export function ShortcutsSheet() {
  const isOpen = useOS(s => s.overlay === "shortcuts");
  const setOverlay = useOS(s => s.setOverlay);

  if (!isOpen) return null;
  const close = () => setOverlay(null);

  return <div className={styles.backdrop} onPointerDown={e => e.target === e.currentTarget && close()}>
    <div className={`${styles.sheet} glass`} role="dialog" aria-modal="true" aria-label="Keyboard Shortcuts">
      <header className={styles.head}>
        <span className={styles.headTitle}>
          <Glyph name="keyboard" size={18} />
          <strong>Keyboard Shortcuts &amp; Gestures</strong>
        </span>
        <button type="button" className={styles.close} onClick={close} aria-label="Close Keyboard Shortcuts" autoFocus>
          <Glyph name="plus" size={16} />
        </button>
      </header>
      <div className={styles.columns}>
        {shortcutGroups.map(group => (
          <section key={group.title} className={styles.group}>
            <h3>{group.title}</h3>
            <ul>
              {group.rows.map(row => (
                <li key={row.label}>
                  <span>{row.label}</span>
                  <span className={styles.keys}>
                    {row.keys.map(k => <kbd key={k}>{k}</kbd>)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  </div>;
}
