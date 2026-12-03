"use client";

import { AnimatePresence, m } from "motion/react";
import { useEffect } from "react";
import { achievements, useAchievements } from "./achievements";
import { Glyph, type GlyphName } from "./icons";
import { useLive } from "./live";
import { usePrefs } from "./prefs";
import type { Shell } from "./shell";
import { playSound } from "./sound";
import { useOS } from "./store";
import styles from "./notification-center.module.css";

function relativeTime(at: number) {
  const sec = Math.max(0, Math.round((Date.now() - at) / 1000));
  if (sec < 45) return "now";
  const min = Math.round(sec / 60);
  return min < 60 ? `${min}m ago` : `${Math.round(min / 60)}h ago`;
}

function ProgressRing({ value, max }: { value: number; max: number }) {
  const r = 21;
  const c = 2 * Math.PI * r;
  const pct = max > 0 ? Math.min(1, value / max) : 0;
  return <svg viewBox="0 0 52 52" className={styles.ring} aria-hidden="true">
    <circle cx="26" cy="26" r={r} fill="none" stroke="var(--fill-strong)" strokeWidth="5" />
    <circle
      cx="26"
      cy="26"
      r={r}
      fill="none"
      stroke="var(--accent-fill)"
      strokeWidth="5"
      strokeLinecap="round"
      strokeDasharray={`${c * pct} ${c}`}
      transform="rotate(-90 26 26)"
    />
  </svg>;
}

type Tip = {
  id: string;
  achievementId?: string;
  glyph: GlyphName;
  tint: string;
  title: string;
  detail: string;
  action: () => void;
};

function Drawer({ shell }: { shell: Shell | null }) {
  const setOverlay = useOS(s => s.setOverlay);
  const launch = useOS(s => s.launch);
  const earned = useAchievements(s => s.earned);
  const notifications = useLive(s => s.notifications);
  const clearNotifications = useLive(s => s.clearNotifications);
  const markRead = useLive(s => s.markRead);
  const sky = useLive(s => s.sky);
  const setSky = useLive(s => s.setSky);
  const spatial = usePrefs(s => s.spatial);
  const setSpatial = usePrefs(s => s.setSpatial);

  useEffect(() => {
    markRead();
    playSound("pop");
  }, [markRead]);

  const close = () => setOverlay(null);
  const earnedCount = achievements.filter(a => earned[a.id]).length;

  const tips: Tip[] = [
    ...(shell === "desktop" ? [{
      id: "visionos",
      achievementId: "spatial",
      glyph: "vision" as const,
      tint: "#5e5ce6",
      title: spatial ? "Exit visionOS Mode" : "Float Windows in visionOS",
      detail: "3D spatial glass panes that tilt with your cursor",
      action: () => { setSpatial(!spatial); close(); },
    }] : []),
    {
      id: "airdrop",
      achievementId: "airdrop",
      glyph: "share",
      tint: "#0a84ff",
      title: "AirDrop Josh's CV",
      detail: "Drag-and-drop a freshly generated PDF",
      action: () => {
        close();
        launch("resume");
        setTimeout(() => window.dispatchEvent(new CustomEvent("josh:airdrop")), 60);
      },
    },
    ...(shell === "desktop" ? [{
      id: "magnifier",
      achievementId: "magnifier",
      glyph: "search" as const,
      tint: "#32ade6",
      title: "Liquid Glass Magnifier",
      detail: "Refracting lens that follows your cursor · Hold\u00a0⌥",
      action: () => { close(); window.dispatchEvent(new CustomEvent("josh:magnifier")); },
    }] : []),
    {
      id: "weather",
      achievementId: "weather",
      glyph: "snow",
      tint: "#30b0c7",
      title: sky === "snow" ? "Back to London's Sky" : "Make it Snow on Desktop",
      detail: sky === "snow" ? "Restore live London weather" : "Try live particle weather behind windows",
      action: () => {
        setSky(sky === "snow" ? "live" : "snow");
        playSound("click");
      },
    },
    {
      id: "spotlight",
      glyph: "sparkles",
      tint: "#ff9f0a",
      title: "Spotlight Command Bar",
      detail: "Press ⌘K to search, run actions, or ask AI",
      action: () => setOverlay("spotlight"),
    },
  ];

  return <m.div
    className={styles.backdrop}
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.16 }}
    onPointerDown={e => e.target === e.currentTarget && close()}
  >
    <m.aside
      className={styles.drawer}
      role="dialog"
      aria-label="Notification Center"
      initial={{ x: 360, opacity: 0.4 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 360, opacity: 0 }}
      transition={{ type: "spring", stiffness: 420, damping: 38 }}
    >
      <div className={styles.scroll}>
        <section className={`${styles.card} ${styles.trophies} glass`} aria-label="Achievements progress">
          <div className={styles.trophyRow}>
            <div className={styles.ringWrap}>
              <ProgressRing value={earnedCount} max={achievements.length} />
              <span className={styles.ringCount}>{earnedCount}</span>
            </div>
            <div className={styles.trophyText}>
              <strong>Explore JoshOS</strong>
              <span>{earnedCount} of {achievements.length} achievements unlocked</span>
            </div>
            <button type="button" className={styles.pill} onClick={() => { close(); launch("arcade"); }}>
              View all
            </button>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="nc-discover">
          <header className={styles.sectionHead}>
            <h2 id="nc-discover">Hidden gems to try</h2>
          </header>
          <ul className={styles.tips}>
            {tips.map(tip => {
              const done = Boolean(tip.achievementId && earned[tip.achievementId]);
              return <li key={tip.id}>
                <button type="button" className={`${styles.tip} glass`} onClick={tip.action}>
                  <span className={styles.badge} style={{ background: tip.tint }} aria-hidden="true">
                    <Glyph name={tip.glyph} size={15} />
                  </span>
                  <span className={styles.tipText}>
                    <strong>{tip.title}</strong>
                    <small>{tip.detail}</small>
                  </span>
                  {done && <span className={styles.done} aria-label="Completed"><Glyph name="check" size={12} /></span>}
                </button>
              </li>;
            })}
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="nc-recent">
          <header className={styles.sectionHead}>
            <h2 id="nc-recent">Notifications</h2>
            {notifications.length > 0 && (
              <button type="button" className={styles.clear} onClick={clearNotifications}>Clear All</button>
            )}
          </header>
          {notifications.length === 0 ? (
            <p className={`${styles.empty} glass`}>
              No notifications yet. Explore apps, AirDrop the CV, or right-click the desktop to discover more.
            </p>
          ) : (
            <ul className={styles.feed}>
              {notifications.map(item => <li key={item.id}>
                <button
                  type="button"
                  className={`${styles.note} glass`}
                  onClick={() => { close(); if (item.app) launch(item.app); }}
                >
                  <span className={styles.badge} style={{ background: item.tint ?? "var(--accent-fill)" }} aria-hidden="true">
                    <Glyph name={item.glyph} size={15} />
                  </span>
                  <span className={styles.noteText}>
                    <span className={styles.noteHead}>
                      <strong>{item.title}</strong>
                      <time>{relativeTime(item.at)}</time>
                    </span>
                    {item.body && <small>{item.body}</small>}
                  </span>
                </button>
              </li>)}
            </ul>
          )}
        </section>
      </div>
    </m.aside>
  </m.div>;
}

export function NotificationCenter({ shell }: { shell: Shell | null }) {
  const isOpen = useOS(s => s.overlay === "notification-center");
  return <AnimatePresence>{isOpen && <Drawer shell={shell} />}</AnimatePresence>;
}
