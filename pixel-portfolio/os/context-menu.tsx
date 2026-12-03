"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent as ReactMouseEvent } from "react";
import { create } from "zustand";
import { playSound } from "./sound";
import styles from "./context-menu.module.css";

export type ContextMenuItem =
  | { label: string; shortcut?: string; checked?: boolean; disabled?: boolean; danger?: boolean; action: () => void }
  | "separator";

type MenuState = {
  menu: { x: number; y: number; items: ContextMenuItem[] } | null;
  open: (x: number, y: number, items: ContextMenuItem[]) => void;
  close: () => void;
};

export const useContextMenu = create<MenuState>()(set => ({
  menu: null,
  open: (x, y, items) => set({ menu: { x, y, items } }),
  close: () => set({ menu: null }),
}));

export function openContextMenu(event: ReactMouseEvent, items: ContextMenuItem[]) {
  event.preventDefault();
  event.stopPropagation();
  playSound("click");
  useContextMenu.getState().open(event.clientX, event.clientY, items);
}

export function ContextMenu() {
  const menu = useContextMenu(s => s.menu);
  const close = useContextMenu(s => s.close);
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  useLayoutEffect(() => {
    if (!menu || !ref.current) { setPos(null); return; }
    const box = ref.current.getBoundingClientRect();
    const pad = 10;
    const left = Math.min(Math.max(pad, menu.x), Math.max(pad, window.innerWidth - box.width - pad));
    const top = Math.min(Math.max(34, menu.y), Math.max(34, window.innerHeight - box.height - pad));
    setPos({ left, top });
  }, [menu]);

  useEffect(() => {
    if (!menu) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); close(); }
    };
    const onBlur = () => close();
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("blur", onBlur);
    window.addEventListener("resize", onBlur);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("resize", onBlur);
    };
  }, [menu, close]);

  if (!menu) return null;

  function onMenuKey(event: KeyboardEvent<HTMLDivElement>) {
    const items = [...event.currentTarget.querySelectorAll<HTMLElement>("[role^=menuitem]:not([aria-disabled=true])")];
    if (!items.length) return;
    const at = items.indexOf(document.activeElement as HTMLElement);
    const move = (to: number) => { event.preventDefault(); items[(to + items.length) % items.length]?.focus(); };
    if (event.key === "ArrowDown") move(at + 1);
    else if (event.key === "ArrowUp") move(at - 1);
    else if (event.key === "Home") move(0);
    else if (event.key === "End") move(items.length - 1);
  }

  return <div
    ref={ref}
    className={styles.menu}
    role="menu"
    aria-label="Context menu"
    style={pos ?? { left: menu.x, top: menu.y, opacity: 0 }}
    onKeyDown={onMenuKey}
    onContextMenu={e => e.preventDefault()}
  >
    {menu.items.map((item, i) => item === "separator"
      ? <div key={`sep-${i}`} className={styles.separator} role="separator" />
      : <button
        key={`${item.label}-${i}`}
        type="button"
        role={item.checked === undefined ? "menuitem" : "menuitemcheckbox"}
        aria-checked={item.checked}
        aria-disabled={item.disabled || undefined}
        className={`${styles.item} ${item.danger ? styles.danger : ""}`}
        onClick={() => {
          if (item.disabled) return;
          playSound("click");
          close();
          item.action();
        }}
      >
        {item.checked && <span className={styles.check} aria-hidden="true">✓</span>}
        <span>{item.label}</span>
        {item.shortcut && <kbd>{item.shortcut}</kbd>}
      </button>)}
  </div>;
}
