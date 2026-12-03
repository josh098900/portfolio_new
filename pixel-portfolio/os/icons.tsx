import { useId, type CSSProperties, type ReactNode } from "react";
import type { AppId } from "./routes";
import styles from "./icons.module.css";

// Original dimensional artwork in the spirit of macOS / iOS Liquid Glass icons.
const gearTeeth = Array.from({ length: 12 }, (_, i) => i * 30);
const photoPetals = [
  { angle: 0, fill: "#ff9f0a" },
  { angle: 45, fill: "#ffd60a" },
  { angle: 90, fill: "#30d158" },
  { angle: 135, fill: "#32ade6" },
  { angle: 180, fill: "#0a84ff" },
  { angle: 225, fill: "#5e5ce6" },
  { angle: 270, fill: "#bf5af2" },
  { angle: 315, fill: "#ff375f" },
] as const;

const art: Record<AppId, { background: string; glyph: (id: string) => ReactNode }> = {
  notes: {
    background: "linear-gradient(180deg, #fffef9 0%, #f5f1e6 100%)",
    glyph: id => <>
      <defs>
        <linearGradient id={`${id}-notes-top`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffd43b" />
          <stop offset="100%" stopColor="#f0a800" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="60" height="17.5" fill={`url(#${id}-notes-top)`} />
      <rect x="0" y="17.5" width="60" height="2" fill="#000" opacity="0.06" />
      <path d="M5 17.5h50" stroke="#fff" strokeWidth="1.2" strokeDasharray="1.8 3.2" opacity="0.55" />
      {[26.5, 34.5, 42.5, 50.5].map(y => <path key={y} d={`M8.5 ${y}h43`} stroke="#d7d1c3" strokeWidth="1.35" strokeLinecap="round" />)}
      <circle cx="13" cy="30.5" r="2.2" fill="#f0a800" opacity="0.9" />
      <path d="M18.5 30.5h22M18.5 38.5h28M18.5 46.5h17" stroke="#b8b09e" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
    </>,
  },
  projects: {
    background: "linear-gradient(180deg, #74d4ff 0%, #2484f7 56%, #1361d9 100%)",
    glyph: id => <>
      <defs>
        <linearGradient id={`${id}-folder-back`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#c7e6ff" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id={`${id}-folder-front`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e6f3ff" />
        </linearGradient>
      </defs>
      <path d="M10 18.5a4 4 0 0 1 4-4h10.2a3 3 0 0 1 2.2 1l2.6 2.8H46a4 4 0 0 1 4 4v21a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z" fill={`url(#${id}-folder-back)`} />
      <rect x="14" y="19.5" width="32" height="8" rx="2.5" fill="#fff" opacity="0.9" />
      <rect x="10" y="23" width="40" height="24.5" rx="4.5" fill={`url(#${id}-folder-front)`} />
      <path d="M11 24.2h38" stroke="#fff" strokeWidth="1.1" opacity="0.9" />
      <rect x="22" y="33.5" width="16" height="3.2" rx="1.6" fill="#2382f6" opacity="0.72" />
    </>,
  },
  resume: {
    background: "linear-gradient(160deg, #ffc14d 0%, #ff8814 55%, #e8590c 100%)",
    glyph: id => <>
      <defs>
        <linearGradient id={`${id}-doc`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#fff4e6" />
        </linearGradient>
      </defs>
      <path d="M16.5 10.5h18.5l9.5 9.5v28a3.5 3.5 0 0 1-3.5 3.5H16.5a3.5 3.5 0 0 1-3.5-3.5V14a3.5 3.5 0 0 1 3.5-3.5z" fill="#000" opacity="0.14" transform="translate(0 1.4)" />
      <path d="M16.5 10h18.5l9.5 9.5v28a3.5 3.5 0 0 1-3.5 3.5H16.5a3.5 3.5 0 0 1-3.5-3.5V13.5a3.5 3.5 0 0 1 3.5-3.5z" fill={`url(#${id}-doc)`} />
      <path d="M35 10v7a2.5 2.5 0 0 0 2.5 2.5h7" fill="#ffd29d" />
      <circle cx="22.5" cy="22.5" r="4.2" fill="#ff7f11" />
      <circle cx="22.5" cy="21.4" r="1.4" fill="#fff" />
      <path d="M19.8 25.4c.6-1.4 1.6-2 2.7-2s2.1.6 2.7 2" fill="#fff" />
      <path d="M29.5 21h9.5M29.5 25h7.5M18.5 32.5h20.5M18.5 37.5h20.5M18.5 42.5h14" stroke="#f09a4a" strokeWidth="2.1" strokeLinecap="round" opacity="0.72" />
    </>,
  },
  contact: {
    background: "linear-gradient(180deg, #b9936c 0%, #865d38 100%)",
    glyph: () => <>
      <rect x="44" y="13" width="5" height="8" rx="1.5" fill="#ff6b6b" />
      <rect x="44" y="22.5" width="5" height="8" rx="1.5" fill="#ffd166" />
      <rect x="44" y="32" width="5" height="8" rx="1.5" fill="#4ecdc4" />
      <rect x="44" y="41.5" width="5" height="6.5" rx="1.5" fill="#5e9eff" />
      <rect x="12" y="10" width="34" height="40" rx="5" fill="#000" opacity="0.16" transform="translate(0 1.4)" />
      <rect x="12" y="10" width="34" height="40" rx="5" fill="#fbf5ec" />
      <rect x="12" y="10" width="5.5" height="40" rx="2.5" fill="#eadbc8" />
      <path d="M11 17h3M11 25h3M11 33h3M11 41h3" stroke="#9e744e" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="31.5" cy="25.5" r="6.2" fill="#a27750" />
      <path d="M21 42c1.6-6.2 5.8-9.2 10.5-9.2s8.9 3 10.5 9.2z" fill="#a27750" />
    </>,
  },
  messages: {
    background: "linear-gradient(180deg, #6ef278 0%, #24c947 58%, #159e33 100%)",
    glyph: () => <>
      <path d="M30 14c-11 0-19.5 7.2-19.5 16.2 0 5 2.7 9.4 7 12.4-.4 2.6-1.7 5-3.8 7 3.7-.2 7-1.6 9.4-3.7 2.2.6 4.5.9 6.9.9 11 0 19.5-7.2 19.5-16.4S41 14 30 14z" fill="#000" opacity="0.14" transform="translate(0 1.2)" />
      <path d="M30 13c-11 0-19.5 7.2-19.5 16.2 0 5 2.7 9.4 7 12.4-.4 2.6-1.7 5-3.8 7 3.7-.2 7-1.6 9.4-3.7 2.2.6 4.5.9 6.9.9 11 0 19.5-7.2 19.5-16.4S41 13 30 13z" fill="#fff" />
      <circle cx="22.5" cy="29.5" r="2.2" fill="#23c446" opacity="0.35" />
      <circle cx="30" cy="29.5" r="2.2" fill="#23c446" opacity="0.55" />
      <circle cx="37.5" cy="29.5" r="2.2" fill="#23c446" opacity="0.75" />
    </>,
  },
  maps: {
    background: "linear-gradient(180deg, #dff5d8 0%, #bfe6b5 100%)",
    glyph: () => <>
      <path d="M0 0h28l-6 60H0z" fill="#e9f5e1" />
      <path d="M38 0h22v60H30z" fill="#92d6ff" />
      <path d="M0 38l60-12v9L0 47z" fill="#ffffff" />
      <path d="M24 0l10 60h-7L17 0z" fill="#ffd466" />
      <rect x="10" y="11" width="12" height="11" rx="2" fill="#7dd67c" opacity="0.75" />
      <circle cx="30" cy="30" r="14" fill="#0a84ff" opacity="0.16" />
      <circle cx="30" cy="30" r="10.5" fill="#0a84ff" stroke="#fff" strokeWidth="2.5" />
      <path d="M30 23.2 35 35l-5-2.5L25 35z" fill="#fff" />
    </>,
  },
  photos: {
    background: "linear-gradient(180deg, #ffffff 0%, #f1f2f6 100%)",
    glyph: () => <g style={{ isolation: "isolate" }}>
      {photoPetals.map(({ angle, fill }) => (
        <rect
          key={angle}
          x="25.2"
          y="8.5"
          width="9.6"
          height="19.5"
          rx="4.8"
          fill={fill}
          opacity="0.88"
          style={{ mixBlendMode: "multiply" }}
          transform={`rotate(${angle} 30 30)`}
        />
      ))}
      <circle cx="30" cy="30" r="4.5" fill="#fff" opacity="0.92" />
    </g>,
  },
  music: {
    background: "linear-gradient(180deg, #ff6284 0%, #fa2449 62%, #d81038 100%)",
    glyph: () => <>
      <g fill="#000" opacity="0.16" transform="translate(0 1.4)">
        <path d="M23 17.5 43.5 13v24.5h-4V21.2l-12.5 2.8v18h-4z" />
        <ellipse cx="20" cy="42.5" rx="6.2" ry="4.7" transform="rotate(-14 20 42.5)" />
        <ellipse cx="37.5" cy="38.2" rx="6.2" ry="4.7" transform="rotate(-14 37.5 38.2)" />
      </g>
      <path d="M23 17.5 43.5 13v24.5h-4V21.2l-12.5 2.8v18h-4z" fill="#fff" />
      <ellipse cx="20" cy="42.5" rx="6.2" ry="4.7" fill="#fff" transform="rotate(-14 20 42.5)" />
      <ellipse cx="37.5" cy="38.2" rx="6.2" ry="4.7" fill="#fff" transform="rotate(-14 37.5 38.2)" />
    </>,
  },
  appstore: {
    // Three luminous glass bars forming an A on a deep cobalt-to-azure backdrop.
    background: "linear-gradient(180deg, #27a4ff 0%, #0d6bf2 60%, #0949c4 100%)",
    glyph: () => <g strokeLinecap="round" style={{ isolation: "isolate" }}>
      {([
        ["M16.5 46 33.8 11.2", "M17.9 43.2 32.4 14", "-1.5 -0.7"],
        ["M43.5 46 26.2 11.2", "M42.1 43.2 27.6 14", "1.5 -0.7"],
        ["M11.5 38.2h37", "M14.5 38.2h31", "0 -1.6"],
      ] as const).map(([stick, edge, shift]) => <g key={stick} style={{ mixBlendMode: "screen" }}>
        <path d={stick} stroke="#ffffff" strokeWidth="6.2" opacity="0.88" />
        <path d={edge} stroke="#d4f0ff" strokeWidth="1.2" opacity="0.6" transform={`translate(${shift})`} />
      </g>)}
    </g>,
  },
  tv: {
    background: "linear-gradient(180deg, #2f3138 0%, #0d0e12 100%)",
    glyph: id => <>
      <defs>
        <radialGradient id={`${id}-tv-glow`} cx="50%" cy="46%" r="48%">
          <stop offset="0%" stopColor="#64d2ff" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#64d2ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="30" cy="28" r="24" fill={`url(#${id}-tv-glow)`} />
      <rect x="9.5" y="14" width="41" height="27.5" rx="5" fill="#17181d" stroke="#ffffff" strokeOpacity="0.82" strokeWidth="2.4" />
      <path d="M21 47.2h18" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="2.8" strokeLinecap="round" />
      <path d="m26.5 21.8 10.5 6-10.5 6z" fill="#fff" />
    </>,
  },
  arcade: {
    background: "linear-gradient(160deg, #b87dff 0%, #6f35f5 55%, #461ec2 100%)",
    glyph: () => <>
      <path d="M19 20.5h22c6 0 10 5.5 10 13 0 6-2.7 9.5-6 9.5-3.4 0-5.5-4.5-8-4.5H23c-2.5 0-4.6 4.5-8 4.5-3.3 0-6-3.5-6-9.5 0-7.5 4-13 10-13z" fill="#000" opacity="0.18" transform="translate(0 1.6)" />
      <path d="M19 19.5h22c6 0 10 5.5 10 13 0 6-2.7 9.5-6 9.5-3.4 0-5.5-4.5-8-4.5H23c-2.5 0-4.6 4.5-8 4.5-3.3 0-6-3.5-6-9.5 0-7.5 4-13 10-13z" fill="#fff" />
      <path d="M20 25.5v8m-4-4h8" stroke="#6431e0" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="38.2" cy="26.5" r="2.2" fill="#ff375f" />
      <circle cx="43.2" cy="30.5" r="2.2" fill="#30d158" />
      <circle cx="38.2" cy="34.2" r="2.2" fill="#0a84ff" />
      <circle cx="33.5" cy="30.5" r="2.2" fill="#ff9f0a" />
    </>,
  },
  activity: {
    background: "linear-gradient(180deg, #25262b 0%, #09090b 100%)",
    glyph: () => <>
      {([
        [19.5, "#ff375f", 0.84],
        [13.8, "#a6f53b", 0.72],
        [8.2, "#3de0ff", 0.62],
      ] as const).map(([r, color, pct]) => (
        <g key={color}>
          <circle cx="30" cy="30" r={r} fill="none" stroke={color} strokeOpacity="0.22" strokeWidth="4.4" />
          <circle cx="30" cy="30" r={r} fill="none" stroke={color} strokeWidth="4.4" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * r * pct} 999`} transform="rotate(-90 30 30)" />
        </g>
      ))}
    </>,
  },
  terminal: {
    background: "linear-gradient(180deg, #d8d9de 0%, #8f9199 100%)",
    glyph: () => <>
      <rect x="6" y="7" width="48" height="46" rx="9" fill="#101114" stroke="#45474e" strokeWidth="1.2" />
      <rect x="7" y="8" width="46" height="14" rx="8" fill="#fff" opacity="0.06" />
      <path d="m14.5 22 6.8 5.5-6.8 5.5" fill="none" stroke="#30d158" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M25.5 33.5h12.5" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" />
    </>,
  },
  settings: {
    background: "linear-gradient(180deg, #e7e8ec 0%, #aeb1ba 54%, #828691 100%)",
    glyph: id => <>
      <defs>
        <linearGradient id={`${id}-gear-ring`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#63666f" />
          <stop offset="50%" stopColor="#3c3e45" />
          <stop offset="100%" stopColor="#26282d" />
        </linearGradient>
        <linearGradient id={`${id}-gear-face`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f5f6f8" />
          <stop offset="100%" stopColor="#b9bcc6" />
        </linearGradient>
      </defs>
      <circle cx="30" cy="31.2" r="21" fill="#000" opacity="0.18" />
      <g fill={`url(#${id}-gear-ring)`}>
        {gearTeeth.map(deg => (
          <rect key={deg} x="27.2" y="6.8" width="5.6" height="8" rx="1.6" transform={`rotate(${deg} 30 30)`} />
        ))}
        <circle cx="30" cy="30" r="18.2" />
      </g>
      <circle cx="30" cy="30" r="14.2" fill={`url(#${id}-gear-face)`} stroke="#fff" strokeOpacity="0.55" strokeWidth="0.8" />
      <circle cx="30" cy="30" r="11.2" fill="#2c2e34" />
      {[0, 60, 120].map(deg => (
        <rect key={deg} x="28.3" y="18.5" width="3.4" height="23" rx="1.4" fill={`url(#${id}-gear-face)`} transform={`rotate(${deg} 30 30)`} />
      ))}
      <circle cx="30" cy="30" r="6.6" fill={`url(#${id}-gear-face)`} stroke="#4c4f57" strokeWidth="1" />
      <circle cx="30" cy="30" r="3.4" fill="#3a3d45" />
    </>,
  },
};

/** Without a size, the icon takes --icon-size from CSS so layouts can resize it per shell. */
export function AppIcon({ app, size, className }: { app: AppId; size?: number; className?: string }) {
  const id = useId();
  const { background, glyph } = art[app];
  const style = { background, ...(size ? { "--icon-size": `${size}px` } : null) } as CSSProperties;
  return <span className={`${styles.icon} ${className ?? ""}`} style={style} aria-hidden="true" data-icon>
    <svg viewBox="0 0 60 60">{glyph(id)}</svg>
  </span>;
}

const glyphs = {
  wifi: <path d="M2.5 8.5a14 14 0 0 1 19 0M5.8 12a9.3 9.3 0 0 1 12.4 0M9.2 15.4a4.4 4.4 0 0 1 5.6 0M12 19h.01" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
  search: <path d="M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zm4.7-1.8L20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
  controls: <path d="M5 8h8m4 0h2M5 16h2m4 0h8M15 8a2 2 0 1 0 0 .01M9 16a2 2 0 1 0 0 .01" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
  battery: <><rect x="2" y="7" width="18" height="10" rx="3" fill="none" stroke="currentColor" strokeWidth="1.5" /><rect x="4" y="9" width="12" height="6" rx="1.5" fill="currentColor" /><path d="M22 10.5v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></>,
  back: <path d="M15 4.5 7.5 12l7.5 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />,
  forward: <path d="m9 4.5 7.5 7.5L9 19.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />,
  sidebar: <><rect x="3" y="4.5" width="18" height="15" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M9.5 4.5v15" stroke="currentColor" strokeWidth="1.8" /></>,
  compose: <path d="M11 4.5H7a3 3 0 0 0-3 3V17a3 3 0 0 0 3 3h9.5a3 3 0 0 0 3-3v-4M17.6 3.6l2.8 2.8L12 14.8l-3.6.8.8-3.6z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  share: <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M8 10.5H6.5a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-6.5a2 2 0 0 0-2-2H16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  folder: <path d="M3 7.5a2 2 0 0 1 2-2h4.5l2 2.2H19a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />,
  pin: <path d="M9 3.5h6M10 3.5v6.2l-3 3.3h10l-3-3.3V3.5M12 13v7.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  check: <path d="m6.5 12.5 3.5 3.5 7.5-8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />,
  arrow: <path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />,
  checklist: <path d="M3.5 6.5 5 8l2.5-3M10.5 6.5H21M10.5 17H21M6 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  table: <><rect x="3" y="4.5" width="18" height="15" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M3 9.5h18M3 14.5h18M9 9.5v10M15 9.5v10" stroke="currentColor" strokeWidth="1.6" /></>,
  paperclip: <path d="m20 11.5-7.6 7.6a5 5 0 0 1-7.1-7.1l8.1-8.1a3.4 3.4 0 0 1 4.8 4.8l-8 8a1.7 1.7 0 0 1-2.4-2.4l7.3-7.3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  markup: <><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="m9 16.5 3-9 3 9M10 13.5h4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></>,
  more: <path d="M6 12h.01M12 12h.01M18 12h.01" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />,
  moon: <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor" />,
  sun: <><circle cx="12" cy="12" r="4.2" fill="currentColor" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></>,
  motion: <path d="M4 12c2.5-5 5.5-5 8 0s5.5 5 8 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
  play: <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />,
  prev: <path d="M11 6.5v11L3.5 12zM20.5 6.5v11L13 12z" fill="currentColor" />,
  next: <path d="M13 6.5v11l7.5-5.5zM3.5 6.5v11L11 12z" fill="currentColor" />,
  apps: <path d="M5 4h4.5v4.5H5zM14.5 4H19v4.5h-4.5zM5 15.5h4.5V20H5zM14.5 15.5H19V20h-4.5z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />,
  note: <path d="M6 3.5h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2zM8 8.5h8M8 12.5h8M8 16.5h5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />,
  settings: <><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></>,
  location: <path d="M20 4 4 11l7 2 2 7z" fill="currentColor" />,
  wallpaper: <><rect x="3" y="4.5" width="18" height="15" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="m4 17 5-5.5 4 4 2.5-2.5L20 17.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><circle cx="15.5" cy="9" r="1.6" fill="currentColor" /></>,
  appearance: <><circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M12 3.8a8.2 8.2 0 0 1 0 16.4z" fill="currentColor" /></>,
  accessibility: <><circle cx="12" cy="4.8" r="1.9" fill="currentColor" /><path d="M5 8.5c2.3.7 4.6 1 7 1s4.7-.3 7-1M12 9.5v4.5m0 0-3 6.5m3-6.5 3 6.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></>,
  info: <><circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M12 11v5.5M12 7.6h.01" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></>,
  musicNote: <path d="M9 18.5V6.5l10-2.2v11.5M9 18.5a2.5 2 0 1 1-5 0 2.5 2 0 0 1 5 0zm10-2.7a2.5 2 0 1 1-5 0 2.5 2 0 0 1 5 0z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />,
  pause: <path d="M7.5 5h3.2v14H7.5zM13.3 5h3.2v14h-3.2z" fill="currentColor" />,
  shuffle: <path d="M3.5 7h3.2c2.3 0 3.5 1.2 4.8 3.3l1.9 3.3c1.3 2.2 2.5 3.4 4.8 3.4h2.3M3.5 17h3.2c1.4 0 2.4-.5 3.2-1.4M13.3 8.4c.8-.9 1.8-1.4 3.2-1.4h3M17.6 4.5 20.2 7l-2.6 2.5M17.6 14.5l2.6 2.5-2.6 2.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  repeat: <path d="M4.5 11V9.5a3 3 0 0 1 3-3h12M16.5 3.5l3 3-3 3M19.5 13v1.5a3 3 0 0 1-3 3h-12M7.5 20.5l-3-3 3-3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  home: <path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />,
  person: <><circle cx="12" cy="8" r="3.6" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M4.5 20c.9-3.9 3.8-6 7.5-6s6.6 2.1 7.5 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></>,
  playlist: <path d="M4 6.5h11M4 11.5h11M4 16.5h6.5M15 18.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm0 0V10l5-1.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  heart: <path d="M12 19.5s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 6.7a4.3 4.3 0 0 1 7.5 2.8c0 5.6-7.5 10-7.5 10z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />,
  photo: <><rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="m3.5 16 5-5 4 4 2.5-2.5 5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><circle cx="15.5" cy="9.5" r="1.5" fill="currentColor" /></>,
  plus: <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
  minus: <path d="M5 12h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
  printer: <path d="M7 9V4h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v6H7z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />,
  mapPin: <><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><circle cx="12" cy="10" r="2.3" fill="currentColor" /></>,
  compass: <><circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="m12 5.5 2.4 6.5h-4.8z" fill="#ff453a" /><path d="m12 18.5-2.4-6.5h4.8z" fill="currentColor" /></>,
  layers: <path d="M12 4 3.5 8.5 12 13l8.5-4.5zM3.5 12.5 12 17l8.5-4.5M3.5 16.5 12 21l8.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />,
  github: <path d="M12 2.8a9.4 9.4 0 0 0-3 18.3c.5.1.7-.2.7-.5v-1.7c-2.6.6-3.2-1.2-3.2-1.2-.4-1.1-1-1.4-1-1.4-.9-.6 0-.6 0-.6 1 .1 1.5 1 1.5 1 .8 1.4 2.2 1 2.8.8.1-.6.3-1 .6-1.2-2.1-.2-4.3-1-4.3-4.6 0-1 .4-1.9 1-2.5-.1-.3-.4-1.2.1-2.5 0 0 .8-.3 2.6 1a8.9 8.9 0 0 1 4.7 0c1.8-1.3 2.6-1 2.6-1 .5 1.3.2 2.2.1 2.5.6.7 1 1.5 1 2.5 0 3.6-2.2 4.4-4.3 4.6.3.3.6.9.6 1.7v2.6c0 .3.2.6.7.5A9.4 9.4 0 0 0 12 2.8z" fill="currentColor" />,
  linkedin: <path d="M5 3.5h14A1.5 1.5 0 0 1 20.5 5v14a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5zM7 10v7.5M7 6.8v.1M10.5 17.5V10M10.5 13.2c0-2 1.2-3.2 2.9-3.2 1.7 0 2.6 1.1 2.6 3v4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  gamepad: <path d="M8 8h8c3 0 5 2.8 5 6.4 0 2.6-1.3 4.1-2.8 4.1-1.8 0-2.7-2.3-4.1-2.3h-4.2c-1.4 0-2.3 2.3-4.1 2.3C4.3 18.5 3 17 3 14.4 3 10.8 5 8 8 8zM8 11v4M6 13h4M15.5 12h.01M17.5 14h.01" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  speaker: <path d="M4 9.5h3l4.5-4v13L7 14.5H4zM15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.4a8 8 0 0 1 0 11.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  stop: <rect x="6.5" y="6.5" width="11" height="11" rx="2.5" fill="currentColor" />,
  vision: <path d="M3.5 9.5c0-1.7 1.3-3 3-3h11c1.7 0 3 1.3 3 3v3.2c0 2.4-1.9 4.3-4.3 4.3-1.4 0-2.6-.7-3.4-1.8l-.8-1a1.3 1.3 0 0 0-2 0l-.8 1A4.2 4.2 0 0 1 7.8 17 4.3 4.3 0 0 1 3.5 12.7z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />,
  mic: <path d="M12 3.5a3 3 0 0 0-3 3v5.5a3 3 0 0 0 6 0V6.5a3 3 0 0 0-3-3zM6 11.5a6 6 0 0 0 12 0M12 17.5v3M9 20.5h6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  bubble: <path d="M12 4.5c-4.8 0-8.5 3.1-8.5 7 0 2.2 1.1 4.1 3 5.4-.2 1.2-.8 2.4-1.8 3.3 1.8-.1 3.3-.7 4.5-1.7.9.2 1.8.3 2.8.3 4.8 0 8.5-3.1 8.5-7s-3.7-7.3-8.5-7.3z" fill="currentColor" />,
  tv: <><rect x="2.5" y="4.5" width="19" height="12.5" rx="2.2" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M8 20.5h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></>,
  star: <path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" fill="currentColor" />,
  heartFill: <path d="M12 19.5s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 6.7a4.3 4.3 0 0 1 7.5 2.8c0 5.6-7.5 10-7.5 10z" fill="currentColor" />,
  rewatch: <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />,
  calendar: <><rect x="3.5" y="5" width="17" height="15" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></>,
  send: <path d="M12 19V5.5M6 11.5l6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />,
  trash: <path d="M4.5 6.5h15M9.5 6.5V4.8h5v1.7M6.5 6.5l1 13h9l1-13M10.2 10v6.5M13.8 10v6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  sunny: <><circle cx="12" cy="12" r="4.6" fill="#ffd60a" /><path d="M12 2.4v2.4M12 19.2v2.4M2.4 12h2.4M19.2 12h2.4M5.2 5.2l1.7 1.7M17.1 17.1l1.7 1.7M5.2 18.8l1.7-1.7M17.1 6.9l1.7-1.7" stroke="#ffd60a" strokeWidth="1.9" strokeLinecap="round" /></>,
  night: <path d="M19.5 14.8A7.8 7.8 0 0 1 9.2 4.5a7.8 7.8 0 1 0 10.3 10.3z" fill="#f2f2f7" />,
  cloud: <path d="M7.2 18.5h10.3a4 4 0 0 0 .4-8 5.6 5.6 0 0 0-10.8 1.4 3.3 3.3 0 0 0 .1 6.6z" fill="#fff" />,
  "cloud-sun": <><circle cx="15.8" cy="7.6" r="3.4" fill="#ffd60a" /><path d="M15.8 1.8v1.2M21.6 7.6h-1.2M19.9 3.5l-.9.9M11.7 3.5l.9.9" stroke="#ffd60a" strokeWidth="1.5" strokeLinecap="round" /><path d="M6.5 20h9a3.6 3.6 0 0 0 .3-7.2 5 5 0 0 0-9.6 1.2 3 3 0 0 0 .3 6z" fill="#fff" /></>,
  "cloud-moon": <><path d="M21 10.5a4.4 4.4 0 0 1-5.8-5.8A4.4 4.4 0 1 0 21 10.5z" fill="#f2f2f7" /><path d="M6.5 20h9a3.6 3.6 0 0 0 .3-7.2 5 5 0 0 0-9.6 1.2 3 3 0 0 0 .3 6z" fill="#fff" /></>,
  fog: <path d="M4 9h16M6 13h12M4 17h16" fill="none" stroke="#e5e5ea" strokeWidth="2" strokeLinecap="round" />,
  rain: <><path d="M7.2 14.5h10.3a4 4 0 0 0 .4-8 5.6 5.6 0 0 0-10.8 1.4 3.3 3.3 0 0 0 .1 6.6z" fill="#fff" /><path d="m8.5 17.5-1 2.5M12.5 17.5l-1 2.5M16.5 17.5l-1 2.5" stroke="#64d2ff" strokeWidth="1.9" strokeLinecap="round" /></>,
  snow: <><path d="M7.2 14.5h10.3a4 4 0 0 0 .4-8 5.6 5.6 0 0 0-10.8 1.4 3.3 3.3 0 0 0 .1 6.6z" fill="#fff" /><path d="M8 18.5h.01M12 20.5h.01M16 18.5h.01" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" /></>,
  thunder: <><path d="M7.2 14.5h10.3a4 4 0 0 0 .4-8 5.6 5.6 0 0 0-10.8 1.4 3.3 3.3 0 0 0 .1 6.6z" fill="#fff" /><path d="m12.8 15-2.6 4h3l-1.7 3.6" fill="none" stroke="#ffd60a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></>,
  bell: <path d="M6.5 16.5h11l-1.3-2.2V10a4.2 4.2 0 1 0-8.4 0v4.3zM10 19a2 2 0 0 0 4 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  keyboard: <><rect x="2.5" y="6" width="19" height="12" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M8 14h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></>,
  copy: <><rect x="8.5" y="8.5" width="11" height="11.5" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M5.5 15.5H5a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></>,
  download: <path d="M12 4v11m0 0-4-4m4 4 4-4M4.5 18.5h15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />,
  sparkles: <path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7zM18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" fill="currentColor" />,
  speakerOff: <path d="M4 9.5h3l4.5-4v13L7 14.5H4zM16 9.5l5 5m0-5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  calculator: <><rect x="5" y="3.5" width="14" height="17" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></>,
} as const;

export type GlyphName = keyof typeof glyphs;

export function Glyph({ name, size = 16 }: { name: GlyphName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">{glyphs[name]}</svg>;
}
