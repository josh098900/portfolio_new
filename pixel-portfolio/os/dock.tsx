"use client";

import { m, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { Fragment, useEffect, useRef, type MutableRefObject } from "react";
import { openContextMenu, type ContextMenuItem } from "./context-menu";
import { AppIcon } from "./icons";
import { useLive } from "./live";
import { usePrefs } from "./prefs";
import { apps, type AppId } from "./routes";
import type { Shell } from "./shell";
import { haptic, playSound } from "./sound";
import { useOS } from "./store";
import styles from "./dock.module.css";

// Every item is rendered on every shell and CSS shows the right set, so the
// server and the first client render agree before the shell is known.
export const dockApps: { app: AppId; shells: Shell[]; dividerAfter?: boolean }[] = [
  { app: "notes", shells: ["desktop", "tablet", "phone"] },
  { app: "projects", shells: ["desktop", "tablet", "phone"] },
  { app: "resume", shells: ["desktop", "tablet"] },
  { app: "contact", shells: ["desktop", "tablet", "phone"] },
  { app: "messages", shells: ["desktop", "tablet", "phone"], dividerAfter: true },
  { app: "maps", shells: ["desktop"] },
  { app: "photos", shells: ["desktop"] },
  { app: "music", shells: ["desktop"] },
  { app: "tv", shells: ["desktop"] },
  { app: "appstore", shells: ["desktop"] },
  { app: "arcade", shells: ["desktop"] },
  { app: "activity", shells: ["desktop"], dividerAfter: true },
  { app: "terminal", shells: ["desktop", "tablet"] },
  { app: "settings", shells: ["desktop"] },
];

const BASE = 50;
const PEAK = 1.56;
const REACH = 148;

function DockItem({
  app,
  shells,
  mouseX,
  magnify,
  centers,
  register,
}: {
  app: AppId;
  shells: Shell[];
  mouseX: MotionValue<number>;
  magnify: boolean;
  centers: MutableRefObject<Map<AppId, number>>;
  register: (app: AppId, el: HTMLButtonElement | null) => void;
}) {
  const iconRef = useRef<HTMLSpanElement>(null);
  const open = useOS(s => s.open);
  const launch = useOS(s => s.launch);
  const minimise = useOS(s => s.minimise);
  const close = useOS(s => s.close);
  const running = useOS(s => Boolean(s.windows[app]));
  const minimised = useOS(s => Boolean(s.windows[app]?.minimised));
  const reduceMotion = usePrefs(s => s.reduceMotion);

  const distance = useTransform(mouseX, x => {
    const center = centers.current.get(app);
    return center !== undefined && magnify ? x - center : Infinity;
  });
  const scale = useSpring(useTransform(distance, [-REACH, 0, REACH], [1, PEAK, 1], { clamp: true }), { stiffness: 380, damping: 28, mass: 0.2 });
  const width = useTransform(scale, s => s * BASE);

  function onClick() {
    if (!running && !reduceMotion && iconRef.current) {
      iconRef.current.animate(
        [{ translate: "0 0" }, { translate: "0 -14px" }, { translate: "0 0" }, { translate: "0 -6px" }, { translate: "0 0" }],
        { duration: 480, easing: "cubic-bezier(0.25, 0.85, 0.35, 1)" },
      );
    }
    playSound(running ? "click" : "snap");
    haptic();
    launch(app);
  }

  function onContextMenu(event: React.MouseEvent) {
    if (!magnify) return;
    const items: ContextMenuItem[] = [
      { label: running ? (minimised ? `Restore ${apps[app].name}` : `Show ${apps[app].name}`) : `Open ${apps[app].name}`, action: () => launch(app) },
    ];
    if (app === "resume") {
      items.push("separator", {
        label: "AirDrop CV…",
        action: () => {
          launch("resume");
          setTimeout(() => window.dispatchEvent(new CustomEvent("josh:airdrop")), 60);
        },
      });
    } else if (app === "projects") {
      items.push("separator",
        { label: "Academy Fantasy", action: () => open({ app: "projects", sub: ["academy-fantasy"] }) },
        { label: "Lab Hangout", action: () => open({ app: "projects", sub: ["lab-hangout"] }) },
        { label: "Database Principles", action: () => open({ app: "projects", sub: ["database-principles"] }) },
        { label: "This Portfolio", action: () => open({ app: "projects", sub: ["this-portfolio"] }) },
      );
    } else if (app === "settings") {
      items.push("separator",
        { label: "Wallpaper", action: () => open({ app: "settings", sub: ["wallpaper"] }) },
        { label: "Appearance", action: () => open({ app: "settings", sub: ["appearance"] }) },
        { label: "About This Portfolio", action: () => open({ app: "settings", sub: ["about"] }) },
      );
    } else if (app === "terminal") {
      items.push("separator",
        { label: "Make it Rain", action: () => useLive.getState().setSky("rain") },
        { label: "Make it Snow", action: () => useLive.getState().setSky("snow") },
        { label: "Live London Weather", action: () => useLive.getState().setSky("live") },
      );
    }
    if (running) {
      items.push("separator");
      if (!minimised) items.push({ label: `Minimise ${apps[app].name}`, action: () => minimise(app) });
      items.push({ label: `Quit ${apps[app].name}`, danger: true, action: () => close(app) });
    }
    openContextMenu(event, items);
  }

  return <m.li className={styles.item} data-shells={shells.join(" ")} style={magnify ? { width } : undefined}>
    <button
      ref={el => register(app, el)}
      type="button"
      className={styles.button}
      data-dock-app={app}
      aria-label={running ? `${apps[app].name} (open)` : apps[app].name}
      onClick={onClick}
      onContextMenu={onContextMenu}
    >
      <m.span ref={iconRef} className={styles.iconWrap} style={magnify ? { scale } : undefined}>
        <AppIcon app={app} className={styles.icon} />
      </m.span>
      <span className={styles.tooltip} aria-hidden="true">{apps[app].name}</span>
    </button>
    {running && <span className={styles.running} data-minimised={minimised || undefined} aria-hidden="true" />}
    <span className={styles.label} aria-hidden="true">{apps[app].name}</span>
  </m.li>;
}

export function Dock({ shell }: { shell: Shell | null }) {
  const mouseX = useMotionValue(Infinity);
  const magnify = shell === "desktop";
  const buttons = useRef(new Map<AppId, HTMLButtonElement>());
  const centers = useRef(new Map<AppId, number>());

  const measure = () => {
    const map = centers.current;
    map.clear();
    for (const [app, el] of buttons.current) {
      const box = el.getBoundingClientRect();
      if (box.width > 0) map.set(app, box.left + box.width / 2);
    }
  };

  useEffect(() => {
    if (!magnify) return;
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [magnify]);

  const register = (app: AppId, el: HTMLButtonElement | null) => {
    if (el) buttons.current.set(app, el);
    else buttons.current.delete(app);
  };

  const items = dockApps.filter(item => apps[item.app].ready);

  return <nav
    className={`${styles.dock} glass`}
    data-liquid
    aria-label="Dock"
    onPointerEnter={e => { if (e.pointerType === "mouse" && magnify) measure(); }}
    onPointerMove={e => { if (e.pointerType === "mouse" && magnify) mouseX.set(e.clientX); }}
    onPointerLeave={() => mouseX.set(Infinity)}
  >
    <ul className={styles.list}>
      {items.map(item => <Fragment key={item.app}>
        <DockItem {...item} mouseX={mouseX} magnify={magnify} centers={centers} register={register} />
        {item.dividerAfter && <li className={styles.divider} role="presentation" aria-hidden="true" />}
      </Fragment>)}
    </ul>
  </nav>;
}
