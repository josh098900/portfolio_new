"use client";

import { useState } from "react";
import { githubProfile, linkedInProfile } from "@/content/links";
import { lookingFor } from "@/content/resume";
import { AppLink } from "@/os/app-link";
import { Glyph, type GlyphName } from "@/os/icons";
import { haptic, playSound } from "@/os/sound";
import { useOS } from "@/os/store";
import styles from "./contact.module.css";

function downloadVCard() {
  const vcard = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "N:Mathers;Joshua;;;",
    "FN:Joshua Mathers",
    "ORG:University of Portsmouth",
    "TITLE:Software Engineering Student",
    `URL;TYPE=LinkedIn:${linkedInProfile}`,
    `URL;TYPE=GitHub:${githubProfile}`,
    `NOTE:${lookingFor}`,
    "END:VCARD",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([vcard], { type: "text/vcard;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "Joshua-Mathers.vcf";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function Contacts() {
  const launch = useOS(s => s.launch);
  const [copied, setCopied] = useState(false);

  async function copyLinkedIn() {
    try {
      await navigator.clipboard.writeText(linkedInProfile);
      playSound("click");
      haptic();
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* Clipboard unavailable. */ }
  }

  function saveCard() {
    playSound("pop");
    haptic();
    downloadVCard();
  }

  const actions: { label: string; icon: GlyphName; href?: string; onClick?: () => void }[] = [
    { label: "LinkedIn", icon: "linkedin", href: linkedInProfile },
    { label: "GitHub", icon: "github", href: githubProfile },
    { label: "Message", icon: "compose", onClick: () => launch("messages") },
    { label: "Résumé", icon: "note", onClick: () => launch("resume") },
  ];

  return <div className={styles.contacts}>
    <aside className={styles.sidebar} aria-label="Contacts" data-drag-region>
      <div className={styles.sidebarInner}>
        <p className={styles.section}>All Contacts</p>
        <div className={styles.row} aria-current="true">
          <span className={styles.mini} aria-hidden="true">J</span>
          Joshua Mathers
        </div>
      </div>
    </aside>

    <section className={styles.detail} aria-labelledby="contact-name">
      <div className={styles.toolbar} data-drag-region />
      <div className={styles.scroll}>
        <div className={styles.card}>
          <span className={styles.avatar} aria-hidden="true">J</span>
          <h1 id="contact-name">Joshua Mathers</h1>
          <p className={styles.role}>Software Engineering student · University of Portsmouth</p>
          <p className={styles.status}><span aria-hidden="true" />{lookingFor}</p>

          <div className={styles.actions}>
            {actions.map(a => {
              const inner = <><span className={styles.actionIcon}><Glyph name={a.icon} size={20} /></span>{a.label}</>;
              return a.href
                ? <a key={a.label} className={styles.action} href={a.href} target="_blank" rel="noreferrer">{inner}</a>
                : <button key={a.label} type="button" className={styles.action} onClick={a.onClick}>{inner}</button>;
            })}
          </div>

          <dl className={styles.fields}>
            <div><dt>LinkedIn</dt><dd><a href={linkedInProfile} target="_blank" rel="noreferrer">linkedin.com/in/joshua-mathers-3410a7219</a></dd></div>
            <div><dt>GitHub</dt><dd><a href={githubProfile} target="_blank" rel="noreferrer">github.com/josh098900</a></dd></div>
            <div><dt>Résumé</dt><dd><AppLink to="/resume">Open résumé</AppLink></dd></div>
            <div><dt>Studying</dt><dd>BSc (Hons) Software Engineering, University of Portsmouth</dd></div>
          </dl>

          <div className={styles.quickRow}>
            <button type="button" className={styles.quickBtn} onClick={saveCard}>
              <Glyph name="download" size={15} />
              <span>Save Contact (.vcf)</span>
            </button>
            <button type="button" className={styles.quickBtn} onClick={copyLinkedIn}>
              <Glyph name={copied ? "check" : "copy"} size={15} />
              <span>{copied ? "LinkedIn Copied" : "Copy LinkedIn"}</span>
            </button>
          </div>

          <p className={styles.note}>The quickest way to reach Josh is a message on LinkedIn.</p>
        </div>
      </div>
    </section>
  </div>;
}
