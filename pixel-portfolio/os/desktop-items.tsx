"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { openContextMenu } from "./context-menu";
import { AppIcon } from "./icons";
import { showDesktop } from "./mission-control";
import { setTheme, usePrefs, useTheme } from "./prefs";
import type { Shell } from "./shell";
import { playSound } from "./sound";
import { useOS, useOSStore } from "./store";
import styles from "./desktop-items.module.css";

type DesktopItemId = "cv" | "projects";
type Box = { x: number; y: number; w: number; h: number };

const desktopItems: { id: DesktopItemId; label: string; app: "resume" | "projects" }[] = [
  { id: "cv", label: "Joshua_CV.pdf", app: "resume" },
  { id: "projects", label: "Projects", app: "projects" },
];

function intersects(a: Box, b: DOMRect) {
  return a.x < b.right && a.x + a.w > b.left && a.y < b.bottom && a.y + a.h > b.top;
}

export function DesktopLayer({ shell }: { shell: Shell | null }) {
  const open = useOS(s => s.open);
  const launch = useOS(s => s.launch);
  const reset = useOS(s => s.reset);
  const setOverlay = useOS(s => s.setOverlay);
  const store = useOSStore();
  const theme = useTheme();
  const spatial = usePrefs(s => s.spatial);
  const setSpatial = usePrefs(s => s.setSpatial);

  const [selected, setSelected] = useState<Set<DesktopItemId>>(() => new Set());
  const [marquee, setMarquee] = useState<Box | null>(null);
  const itemRefs = useRef<Partial<Record<DesktopItemId, HTMLButtonElement | null>>>({});

  // Clicking any window clears desktop selection.
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("section[aria-labelledby^='window-title-']")) {
        setSelected(s => (s.size ? new Set() : s));
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, []);

  if (shell !== "desktop") return null;

  function onSurfacePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    if ((event.target as HTMLElement).closest("button")) return;
    setSelected(new Set());
    const startX = event.clientX;
    const startY = event.clientY;
    const surface = event.currentTarget.getBoundingClientRect();

    const onMove = (e: PointerEvent) => {
      const x1 = Math.min(startX, e.clientX);
      const y1 = Math.min(startY, e.clientY);
      const w = Math.abs(e.clientX - startX);
      const h = Math.abs(e.clientY - startY);
      if (w < 4 && h < 4) return;
      const box = { x: x1 - surface.left, y: y1 - surface.top, w, h };
      setMarquee(box);
      const screenBox = { x: x1, y: y1, w, h };
      const hit = new Set<DesktopItemId>();
      for (const item of desktopItems) {
        const el = itemRefs.current[item.id];
        if (el && intersects(screenBox, el.getBoundingClientRect())) hit.add(item.id);
      }
      setSelected(hit);
    };

    const onUp = () => {
      setMarquee(null);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  }

  function onDesktopContextMenu(event: React.MouseEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("button")) return;
    const dark = theme === "dark";
    openContextMenu(event, [
      { label: "Change Wallpaper…", action: () => open({ app: "settings", sub: ["wallpaper"] }) },
      { label: dark ? "Switch to Light Mode" : "Switch to Dark Mode", action: () => setTheme(dark ? "light" : "dark") },
      "separator",
      { label: "Spotlight Search", shortcut: "⌘K", action: () => setOverlay("spotlight") },
      { label: "Mission Control", shortcut: "⌃↑", action: () => setOverlay("mission-control") },
      { label: "Show Desktop", action: () => showDesktop(store.getState) },
      { label: spatial ? "Exit visionOS Mode" : "Enter visionOS Mode", checked: spatial, action: () => setSpatial(!spatial) },
      "separator",
      { label: "Notification Center", action: () => setOverlay("notification-center") },
      { label: "Keyboard Shortcuts", shortcut: "⌘/", action: () => setOverlay("shortcuts") },
      "separator",
      { label: "Reset Desktop", action: reset },
      { label: "About This Portfolio", action: () => open({ app: "settings", sub: ["about"] }) },
    ]);
  }

  function openItem(item: (typeof desktopItems)[number]) {
    playSound("snap");
    launch(item.app);
    setSelected(new Set());
  }

  function onItemContextMenu(event: React.MouseEvent, item: (typeof desktopItems)[number]) {
    setSelected(new Set([item.id]));
    if (item.id === "cv") {
      openContextMenu(event, [
        { label: "Open Résumé", action: () => openItem(item) },
        {
          label: "AirDrop CV…",
          action: () => {
            launch("resume");
            setTimeout(() => window.dispatchEvent(new CustomEvent("josh:airdrop")), 60);
          },
        },
        "separator",
        { label: "About Josh", action: () => open({ app: "notes", sub: ["about"] }) },
      ]);
      return;
    }
    openContextMenu(event, [
      { label: "Open Projects", action: () => openItem(item) },
      "separator",
      { label: "Academy Fantasy", action: () => open({ app: "projects", sub: ["academy-fantasy"] }) },
      { label: "Lab Hangout", action: () => open({ app: "projects", sub: ["lab-hangout"] }) },
      { label: "Database Principles", action: () => open({ app: "projects", sub: ["database-principles"] }) },
      { label: "This Portfolio", action: () => open({ app: "projects", sub: ["this-portfolio"] }) },
    ]);
  }

  return <div
    className={styles.surface}
    onPointerDown={onSurfacePointerDown}
    onContextMenu={onDesktopContextMenu}
  >
    <div className={styles.items} role="group" aria-label="Desktop shortcuts">
      {desktopItems.map(item => {
        const isSelected = selected.has(item.id);
        return <button
          key={item.id}
          ref={el => { itemRefs.current[item.id] = el; }}
          type="button"
          className={styles.item}
          data-selected={isSelected || undefined}
          onClick={e => { e.stopPropagation(); setSelected(new Set([item.id])); }}
          onDoubleClick={() => openItem(item)}
          onContextMenu={e => onItemContextMenu(e, item)}
          onKeyDown={e => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openItem(item);
            }
          }}
        >
          <span className={styles.iconFrame}>
            <AppIcon app={item.app} size={52} />
          </span>
          <span className={styles.label}>{item.label}</span>
        </button>;
      })}
    </div>
    {marquee && (
      <div
        className={styles.marquee}
        style={{ left: marquee.x, top: marquee.y, width: marquee.w, height: marquee.h }}
        aria-hidden="true"
      />
    )}
  </div>;
}
