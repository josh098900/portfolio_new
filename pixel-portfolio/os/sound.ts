"use client";

import { usePrefs } from "./prefs";

// Synthesized Web Audio micro-foley for subtle macOS/iOS tactile feedback.
// Zero external audio assets; respects the visitor's Sound Effects preference
// and fails silently when audio isn't unlocked yet.

export type SoundKind = "click" | "pop" | "snap" | "airdrop" | "achieve" | "notify";

let ctx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  // Automated headless browsers (notably Linux WebKit) can stall for seconds
  // initializing an audio sink when no sound device exists.
  if (typeof navigator !== "undefined" && navigator.webdriver) return null;
  if (!usePrefs.getState().soundEffects) return null;
  const AudioCtx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) {
    try { ctx = new AudioCtx(); } catch { return null; }
  }
  if (ctx.state === "suspended") {
    try { ctx.resume()?.catch?.(() => {}); } catch { /* Ignored when blocked. */ }
  }
  return ctx;
}

function tone(c: AudioContext, freq: number, start: number, duration: number, gainPeak: number, type: OscillatorType = "sine", slideTo?: number) {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(gainPeak, start + Math.min(0.008, duration * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playSound(kind: SoundKind) {
  try {
    const c = getContext();
    if (!c || c.state !== "running") return;
    const now = c.currentTime;
    switch (kind) {
      case "click":
        tone(c, 880, now, 0.026, 0.028, "triangle", 460);
        break;
      case "pop":
        tone(c, 420, now, 0.065, 0.032, "sine", 740);
        break;
      case "snap":
        tone(c, 260, now, 0.055, 0.045, "triangle", 150);
        tone(c, 620, now + 0.006, 0.04, 0.02, "sine", 480);
        break;
      case "airdrop":
        // Two-note crystalline chime inspired by AirDrop completion.
        tone(c, 783.99, now, 0.24, 0.048, "sine");
        tone(c, 1046.5, now + 0.11, 0.42, 0.052, "sine");
        tone(c, 1567.98, now + 0.11, 0.36, 0.018, "triangle");
        break;
      case "achieve":
        // Warm major-9th glass shimmer.
        tone(c, 523.25, now, 0.26, 0.035, "sine");
        tone(c, 659.25, now + 0.07, 0.28, 0.035, "sine");
        tone(c, 783.99, now + 0.14, 0.34, 0.038, "sine");
        tone(c, 1174.66, now + 0.21, 0.44, 0.026, "sine");
        break;
      case "notify":
        tone(c, 660, now, 0.16, 0.032, "sine");
        tone(c, 880, now + 0.08, 0.22, 0.03, "sine");
        break;
    }
  } catch { /* Never break UI interactions if Web Audio fails. */ }
}

/** Gentle haptic tick on devices that support vibration. */
export function haptic(ms = 6) {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try { navigator.vibrate(ms); } catch { /* Ignored when disallowed. */ }
  }
}
