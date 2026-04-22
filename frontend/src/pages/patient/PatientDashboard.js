// src/pages/patient/PatientDashboard.js
import React, { useEffect, useState } from "react";
import { ordersAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import logoImg from "../../assets/logo.jpg";
import bgImage from "../../assets/bg.png";

/* ─── Global CSS ─── */
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700;900&family=Inter:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,600;1,400&display=swap');

  :root {
    --bg-dark:        #030a0f;
    --bg-card:        rgba(255,255,255,0.055);
    --bg-card-hover:  rgba(255,255,255,0.09);
    --teal:           #00e5b8;
    --teal-dim:       rgba(0,229,184,0.13);
    --teal-glow:      rgba(0,229,184,0.3);
    --teal-border:    rgba(0,229,184,0.22);
    --teal-border-hi: rgba(0,229,184,0.5);
    --green:          #00ffa3;
    --green-dim:      rgba(0,255,163,0.1);
    --blue:           #3b9eff;
    --gold:           #ffca28;
    --danger:         #ff4d6a;
    --purple:         #b06ef3;
    --text:           #ecf6f3;
    --text-secondary: rgba(200,235,225,0.65);
    --text-muted:     rgba(180,220,210,0.42);
    --border:         rgba(0,229,184,0.16);
    --border-hi:      rgba(0,229,184,0.42);
    --radius-xl:      22px;
    --radius-lg:      16px;
    --radius-md:      11px;
    --font-display:   'Orbitron', monospace;
    --font-body:      'Inter', sans-serif;
    --font-serif:     'Playfair Display', serif;
    --shadow-card:    0 4px 24px rgba(0,0,0,0.45), 0 1px 0 rgba(255,255,255,0.05) inset;
    --shadow-glow:    0 0 32px rgba(0,229,184,0.15);
  }

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  /* ── PAGE ── */
  .tck-page {
    font-family: var(--font-body);
    min-height: 100vh;
    padding-bottom: 5rem;
    position: relative;
    overflow-x: hidden;
    color: var(--text);
  }

  /* ── BACKGROUND LAYERS ── */
  /* Layer 1: bg.png — higher brightness + better saturation */
  .tck-bg-image {
    position: fixed;
    inset: 0;
    z-index: 0;
    background-size: cover;
    background-position: center center;
    background-repeat: no-repeat;
    filter: brightness(0.45) saturate(1.6) contrast(1.05);
    transform: scale(1.04);
    animation: bgBreath 14s ease-in-out infinite;
  }
  @keyframes bgBreath {
    0%, 100% { transform: scale(1.04); filter: brightness(0.45) saturate(1.6) contrast(1.05); }
    50%       { transform: scale(1.07); filter: brightness(0.5) saturate(1.8) contrast(1.08); }
  }

  /* Layer 2: Gradient overlay — less opaque so bg shows through better */
  .tck-bg-overlay {
    position: fixed;
    inset: 0;
    z-index: 1;
    background:
      linear-gradient(180deg,
        rgba(3,10,15,0.62) 0%,
        rgba(3,10,15,0.38) 45%,
        rgba(3,10,15,0.58) 100%),
      radial-gradient(ellipse 90% 70% at 5% 15%, rgba(0,200,160,0.16) 0%, transparent 55%),
      radial-gradient(ellipse 60% 50% at 95% 85%, rgba(0,120,200,0.13) 0%, transparent 55%),
      radial-gradient(ellipse 50% 40% at 50% 50%, rgba(0,0,0,0.18) 0%, transparent 60%);
    pointer-events: none;
  }

  /* Layer 3: Subtle dot grid */
  .tck-bg-grid {
    position: fixed;
    inset: 0;
    z-index: 2;
    background-image: radial-gradient(circle, rgba(0,229,184,0.08) 1px, transparent 1px);
    background-size: 36px 36px;
    pointer-events: none;
    animation: gridShift 24s linear infinite;
  }
  @keyframes gridShift {
    0%   { background-position: 0 0; }
    100% { background-position: 36px 36px; }
  }

  /* Layer 4: vignette edges for depth */
  .tck-bg-vignette {
    position: fixed;
    inset: 0;
    z-index: 3;
    background: radial-gradient(ellipse 100% 100% at 50% 50%,
      transparent 50%,
      rgba(3,10,15,0.55) 100%);
    pointer-events: none;
  }

  /* ── NAVBAR ── */
  .tck-nav {
    position: sticky;
    top: 0;
    z-index: 200;
    background: rgba(3,10,15,0.78);
    backdrop-filter: blur(28px) saturate(1.4);
    -webkit-backdrop-filter: blur(28px) saturate(1.4);
    border-bottom: 1px solid var(--border);
    box-shadow: 0 2px 20px rgba(0,0,0,0.4), 0 0 0 0.5px rgba(0,229,184,0.1);
  }
  .tck-nav-inner {
    max-width: 1300px;
    margin: 0 auto;
    padding: 0 2rem;
    height: 66px;
    display: flex;
    align-items: center;
    gap: 1.75rem;
  }

  /* ── LOGO ── */
  .tck-logo {
    display: flex;
    align-items: center;
    gap: 11px;
    text-decoration: none;
    flex-shrink: 0;
  }
  .tck-logo-mark {
    width: 44px;
    height: 44px;
    border-radius: 13px;
    overflow: hidden;
    border: 1.5px solid rgba(0,229,184,0.45);
    box-shadow: 0 0 18px rgba(0,229,184,0.28), 0 0 0 3px rgba(0,229,184,0.07);
    transition: box-shadow 0.3s, transform 0.3s;
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .tck-logo-mark:hover {
    transform: scale(1.08) rotate(-4deg);
    box-shadow: 0 0 30px rgba(0,229,184,0.5), 0 0 0 5px rgba(0,229,184,0.1);
  }
  .tck-logo-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 12px;
    display: block;
  }
  .tck-logo-text { display: flex; flex-direction: column; }
  .tck-logo-brand {
    font-family: var(--font-display);
    font-size: 0.82rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--teal);
    line-height: 1;
    text-shadow: 0 0 16px rgba(0,229,184,0.55);
  }
  .tck-logo-sub {
    font-size: 0.56rem;
    font-weight: 600;
    letter-spacing: 0.2em;
    color: var(--text-muted);
    text-transform: uppercase;
    margin-top: 3px;
  }

  /* Heartbeat SVG */
  .tck-nav-heartbeat {
    flex: 1;
    max-width: 180px;
    height: 26px;
    opacity: 0.5;
  }
  .tck-heartbeat-path {
    stroke-dasharray: 300;
    stroke-dashoffset: 300;
    animation: drawLine 2.2s ease forwards, hbPulse 3s ease-in-out 2.2s infinite;
  }
  @keyframes drawLine { to { stroke-dashoffset: 0; } }
  @keyframes hbPulse {
    0%, 100% { opacity: 0.5; }
    50%       { opacity: 0.9; }
  }

  .tck-nav-links {
    display: flex;
    align-items: center;
    gap: 0.15rem;
  }
  .tck-nav-link {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.48rem 0.95rem;
    border-radius: 9px;
    font-size: 0.83rem;
    font-weight: 500;
    color: var(--text-secondary);
    text-decoration: none;
    transition: all 0.2s;
    letter-spacing: 0.02em;
    position: relative;
  }
  .tck-nav-link::after {
    content: '';
    position: absolute;
    bottom: 3px; left: 50%;
    transform: translateX(-50%);
    width: 0; height: 2px;
    background: var(--teal);
    border-radius: 2px;
    transition: width 0.2s;
    box-shadow: 0 0 8px var(--teal);
  }
  .tck-nav-link:hover { background: var(--teal-dim); color: var(--teal); }
  .tck-nav-link:hover::after { width: 55%; }

  .tck-nav-right {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }
  .tck-role-pill {
    background: linear-gradient(135deg, var(--teal), var(--green));
    color: #030a0f;
    font-family: var(--font-display);
    font-size: 0.6rem;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    padding: 0.3rem 0.8rem;
    border-radius: 20px;
    box-shadow: 0 0 14px var(--teal-glow);
    animation: pillGlow 3.5s ease-in-out infinite;
  }
  @keyframes pillGlow {
    0%, 100% { box-shadow: 0 0 14px var(--teal-glow); }
    50%       { box-shadow: 0 0 26px rgba(0,229,184,0.5); }
  }
  .tck-user-chip {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.28rem 0.85rem 0.28rem 0.32rem;
    background: rgba(0,229,184,0.1);
    border: 1px solid var(--border);
    border-radius: 24px;
    font-size: 0.79rem;
    font-weight: 600;
    color: var(--text);
    letter-spacing: 0.04em;
  }
  .tck-avatar {
    width: 30px; height: 30px;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--teal), var(--green));
    color: #030a0f;
    font-size: 0.68rem;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: var(--font-display);
    box-shadow: 0 0 10px var(--teal-glow);
  }
  .tck-logout-btn {
    display: flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.4rem 0.95rem;
    border: 1px solid var(--border);
    border-radius: 9px;
    background: transparent;
    font-family: var(--font-body);
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--text-muted);
    cursor: pointer;
    transition: all 0.2s;
    letter-spacing: 0.03em;
  }
  .tck-logout-btn:hover {
    border-color: var(--danger);
    color: var(--danger);
    background: rgba(255,77,106,0.09);
    box-shadow: 0 0 12px rgba(255,77,106,0.18);
  }

  /* ── CONTAINER ── */
  .tck-container {
    max-width: 1300px;
    margin: 0 auto;
    padding: 2.25rem 2rem;
    position: relative;
    z-index: 10;
  }

  /* ── HERO BANNER ── */
  .tck-hero {
    position: relative;
    border-radius: var(--radius-xl);
    overflow: hidden;
    padding: 2.25rem 2.5rem;
    margin-bottom: 1.75rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1.5rem;
    /* More transparent so bg shows through nicely */
    background: rgba(3,10,15,0.42);
    border: 1px solid var(--teal-border);
    backdrop-filter: blur(32px) saturate(1.3);
    -webkit-backdrop-filter: blur(32px) saturate(1.3);
    box-shadow: var(--shadow-card), var(--shadow-glow);
    animation: heroIn 0.65s cubic-bezier(0.16,1,0.3,1) forwards;
  }
  @keyframes heroIn {
    from { opacity: 0; transform: translateY(-18px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  /* Top shimmer line */
  .tck-hero::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 1.5px;
    background: linear-gradient(90deg,
      transparent 0%,
      rgba(0,229,184,0.8) 35%,
      rgba(0,255,163,0.9) 50%,
      rgba(0,229,184,0.8) 65%,
      transparent 100%);
    box-shadow: 0 0 16px rgba(0,229,184,0.45);
    animation: shimmer 4s ease-in-out infinite;
  }
  @keyframes shimmer {
    0%, 100% { opacity: 0.6; }
    50%       { opacity: 1; box-shadow: 0 0 28px rgba(0,229,184,0.6); }
  }
  .tck-hero-bg {
    position: absolute; inset: 0;
    background:
      radial-gradient(ellipse 60% 100% at -5% 50%, rgba(0,229,184,0.08) 0%, transparent 55%),
      radial-gradient(ellipse 50% 80% at 105% 50%, rgba(0,255,163,0.06) 0%, transparent 55%);
    pointer-events: none;
  }
  .tck-hero-corner {
    position: absolute;
    width: 52px; height: 52px;
    opacity: 0.5;
  }
  .tck-hero-corner.tl { top: 0; left: 0; border-top: 1.5px solid var(--teal); border-left: 1.5px solid var(--teal); border-radius: 0 0 10px 0; }
  .tck-hero-corner.br { bottom: 0; right: 0; border-bottom: 1.5px solid var(--teal); border-right: 1.5px solid var(--teal); border-radius: 10px 0 0 0; }
  .tck-hero-left { position: relative; z-index: 1; }
  .tck-hero-greeting {
    font-family: var(--font-display);
    font-size: 1.55rem;
    font-weight: 700;
    color: #fff;
    letter-spacing: 0.02em;
    margin-bottom: 0.65rem;
    text-shadow: 0 2px 20px rgba(0,0,0,0.5), 0 0 40px rgba(0,229,184,0.2);
    line-height: 1.25;
  }
  .tck-hero-greeting span {
    background: linear-gradient(90deg, var(--teal), var(--green));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  .tck-hero-tagline {
    font-size: 0.85rem;
    color: var(--text-secondary);
    font-weight: 400;
    margin-bottom: 0.85rem;
    letter-spacing: 0.02em;
  }
  .tck-hero-meta { display: flex; align-items: center; gap: 0.55rem; flex-wrap: wrap; }
  .tck-hero-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    background: rgba(0,229,184,0.09);
    border: 1px solid rgba(0,229,184,0.22);
    color: rgba(210,245,235,0.88);
    padding: 0.3rem 0.8rem;
    border-radius: 20px;
    font-size: 0.78rem;
    font-weight: 500;
    letter-spacing: 0.03em;
    backdrop-filter: blur(8px);
    text-shadow: 0 1px 4px rgba(0,0,0,0.4);
  }

  .tck-diet-badge {
    position: relative; z-index: 1;
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1.1rem 1.5rem;
    border-radius: var(--radius-lg);
    background: rgba(3,10,15,0.5);
    border: 1px solid var(--border-hi);
    backdrop-filter: blur(20px);
    box-shadow: var(--shadow-card);
    transition: transform 0.25s, box-shadow 0.25s;
  }
  .tck-diet-badge:hover {
    transform: translateY(-3px);
    box-shadow: 0 16px 44px rgba(0,0,0,0.5), 0 0 24px rgba(0,229,184,0.2);
  }
  .tck-diet-icon {
    width: 50px; height: 50px;
    border-radius: 13px;
    background: rgba(0,229,184,0.13);
    border: 1px solid rgba(0,229,184,0.28);
    display: flex; align-items: center; justify-content: center;
    font-size: 1.5rem; flex-shrink: 0;
    box-shadow: 0 0 18px rgba(0,229,184,0.18);
  }
  .tck-diet-tag {
    font-family: var(--font-display);
    font-size: 0.52rem; font-weight: 700;
    letter-spacing: 0.22em; text-transform: uppercase;
    color: var(--teal); margin-bottom: 5px;
    text-shadow: 0 0 10px rgba(0,229,184,0.4);
  }
  .tck-diet-name {
    font-family: var(--font-serif);
    font-size: 1.2rem; color: #fff; line-height: 1.1;
    text-shadow: 0 1px 8px rgba(0,0,0,0.4);
  }

  /* ── STATS ROW ── */
  .tck-stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(155px, 1fr));
    gap: 0.9rem;
    margin-bottom: 1.6rem;
  }
  .tck-stat-card {
    background: rgba(3,10,15,0.48);
    border-radius: var(--radius-lg);
    padding: 1.25rem 1.3rem;
    border: 1px solid var(--border);
    backdrop-filter: blur(20px);
    display: flex; align-items: center; gap: 0.9rem;
    position: relative; overflow: hidden;
    transition: all 0.25s cubic-bezier(0.16,1,0.3,1);
    animation: fadeUp 0.55s ease forwards;
    animation-fill-mode: both;
    box-shadow: var(--shadow-card);
  }
  .tck-stat-card:hover {
    background: rgba(0,229,184,0.07);
    border-color: var(--border-hi);
    transform: translateY(-5px);
    box-shadow: 0 14px 38px rgba(0,0,0,0.45), 0 0 18px rgba(0,229,184,0.13);
  }
  .tck-stat-card::before {
    content: '';
    position: absolute; top: 0; left: 0; right: 0; height: 1px;
    background: linear-gradient(90deg, transparent, var(--teal), transparent);
    opacity: 0; transition: opacity 0.3s;
  }
  .tck-stat-card:hover::before { opacity: 0.9; }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(18px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .tck-stat-icon {
    width: 44px; height: 44px; border-radius: 12px;
    display: flex; align-items: center; justify-content: center;
    font-size: 1.2rem; flex-shrink: 0; position: relative;
    box-shadow: 0 4px 16px rgba(0,0,0,0.3);
  }
  .tck-stat-val {
    font-family: var(--font-display);
    font-size: 1.42rem; font-weight: 700;
    line-height: 1; letter-spacing: -0.02em;
    text-shadow: 0 0 18px currentColor;
  }
  .tck-stat-lbl {
    font-size: 0.66rem; color: var(--text-muted);
    font-weight: 600; margin-top: 4px;
    text-transform: uppercase; letter-spacing: 0.12em;
  }

  /* ── QUICK ACTIONS ── */
  .tck-actions {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
    gap: 0.9rem;
    margin-bottom: 1.75rem;
  }
  .tck-action-card {
    background: rgba(3,10,15,0.48);
    border-radius: var(--radius-lg);
    padding: 1.25rem 1.35rem;
    display: flex; align-items: center; gap: 0.9rem;
    text-decoration: none;
    border: 1px solid var(--border);
    backdrop-filter: blur(20px);
    transition: all 0.28s cubic-bezier(0.16,1,0.3,1);
    position: relative; overflow: hidden;
    animation: fadeUp 0.55s ease forwards;
    animation-fill-mode: both;
    box-shadow: var(--shadow-card);
  }
  .tck-action-card::before {
    content: '';
    position: absolute; inset: 0;
    background: linear-gradient(135deg, var(--action-color, var(--teal)) 0%, transparent 65%);
    opacity: 0; transition: opacity 0.28s;
  }
  .tck-action-card:hover {
    border-color: var(--action-color, var(--teal));
    transform: translateY(-5px) scale(1.012);
    box-shadow: 0 16px 44px rgba(0,0,0,0.45),
                0 0 22px color-mix(in srgb, var(--action-color, var(--teal)) 28%, transparent);
  }
  .tck-action-card:hover::before { opacity: 0.06; }
  .tck-action-ico {
    width: 50px; height: 50px; border-radius: 13px;
    display: flex; align-items: center; justify-content: center;
    font-size: 1.45rem; flex-shrink: 0;
    transition: transform 0.28s; position: relative; z-index: 1;
    box-shadow: 0 4px 16px rgba(0,0,0,0.3);
  }
  .tck-action-card:hover .tck-action-ico { transform: scale(1.14) rotate(-5deg); }
  .tck-action-body { position: relative; z-index: 1; flex: 1; }
  .tck-action-title {
    font-weight: 600; font-size: 0.9rem;
    color: var(--text); margin-bottom: 3px;
    letter-spacing: 0.02em;
    text-shadow: 0 1px 6px rgba(0,0,0,0.4);
  }
  .tck-action-desc { font-size: 0.74rem; color: var(--text-secondary); line-height: 1.4; }
  .tck-action-arrow {
    margin-left: auto;
    width: 28px; height: 28px; border-radius: 50%;
    border: 1px solid var(--border);
    display: flex; align-items: center; justify-content: center;
    color: var(--text-muted); font-size: 0.8rem;
    transition: all 0.22s; flex-shrink: 0; position: relative; z-index: 1;
  }
  .tck-action-card:hover .tck-action-arrow {
    background: var(--action-color, var(--teal));
    border-color: transparent; color: #030a0f;
    box-shadow: 0 0 12px color-mix(in srgb, var(--action-color, var(--teal)) 50%, transparent);
  }

  /* ── MAIN GRID ── */
  .tck-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.4rem;
  }
  @media(max-width: 860px) { .tck-grid { grid-template-columns: 1fr; } }

  .tck-card {
    background: rgba(3,10,15,0.48);
    border-radius: var(--radius-xl);
    padding: 1.75rem;
    border: 1px solid var(--border);
    backdrop-filter: blur(24px) saturate(1.2);
    -webkit-backdrop-filter: blur(24px) saturate(1.2);
    position: relative; overflow: hidden;
    animation: fadeUp 0.6s ease forwards;
    animation-fill-mode: both;
    transition: border-color 0.3s, box-shadow 0.3s;
    box-shadow: var(--shadow-card);
  }
  .tck-card:hover {
    border-color: var(--border-hi);
    box-shadow: 0 12px 44px rgba(0,0,0,0.5), 0 0 22px rgba(0,229,184,0.09);
  }
  .tck-card::before {
    content: '';
    position: absolute; top: 0; left: 0; right: 0; height: 1px;
    background: linear-gradient(90deg, transparent, rgba(0,229,184,0.55), transparent);
  }
  .tck-card-header {
    display: flex; align-items: center;
    justify-content: space-between;
    margin-bottom: 1.5rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid rgba(0,229,184,0.1);
  }
  .tck-card-title {
    font-family: var(--font-display);
    font-size: 0.78rem; font-weight: 700;
    color: var(--teal); letter-spacing: 0.12em;
    text-transform: uppercase;
    display: flex; align-items: center; gap: 0.5rem;
    text-shadow: 0 0 12px rgba(0,229,184,0.35);
  }
  .tck-card-title-icon {
    width: 32px; height: 32px; border-radius: 9px;
    background: var(--teal-dim); border: 1px solid var(--border);
    display: flex; align-items: center; justify-content: center;
    font-size: 0.95rem;
    box-shadow: 0 2px 10px rgba(0,0,0,0.3);
  }

  /* ── STATUS BADGES ── */
  .tck-badge {
    display: inline-flex; align-items: center; gap: 0.28rem;
    padding: 0.26rem 0.7rem; border-radius: 20px;
    font-size: 0.63rem; font-weight: 700;
    letter-spacing: 0.1em; text-transform: uppercase;
    font-family: var(--font-display);
  }
  .tck-badge::before {
    content: ''; width: 4px; height: 4px; border-radius: 50%;
    background: currentColor; flex-shrink: 0;
    animation: blinkDot 1.8s ease-in-out infinite;
  }
  @keyframes blinkDot { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }
  .tck-badge-pending   { background: rgba(255,202,40,0.14);  color: #ffca28;       border: 1px solid rgba(255,202,40,0.3); }
  .tck-badge-confirmed { background: rgba(0,229,184,0.11);   color: var(--teal);   border: 1px solid rgba(0,229,184,0.28); }
  .tck-badge-preparing { background: rgba(59,158,255,0.12);  color: var(--blue);   border: 1px solid rgba(59,158,255,0.28); }
  .tck-badge-ready     { background: rgba(176,110,243,0.12); color: var(--purple); border: 1px solid rgba(176,110,243,0.28); }
  .tck-badge-delivered { background: rgba(0,255,163,0.10);   color: var(--green);  border: 1px solid rgba(0,255,163,0.28); }
  .tck-badge-cancelled { background: rgba(255,77,106,0.12);  color: var(--danger); border: 1px solid rgba(255,77,106,0.28); }

  /* ── STEPPER ── */
  .tck-order-meta {
    display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 1.75rem; padding: 0.8rem 1rem;
    background: rgba(0,229,184,0.05);
    border-radius: 11px; border: 1px solid var(--border);
    box-shadow: 0 2px 12px rgba(0,0,0,0.25);
  }
  .tck-order-id {
    font-family: var(--font-display);
    font-size: 0.73rem; font-weight: 600;
    color: var(--teal); letter-spacing: 0.1em;
    text-shadow: 0 0 10px rgba(0,229,184,0.35);
  }
  .tck-stepper {
    display: flex; align-items: flex-start;
    position: relative; padding: 0.5rem 0; margin-bottom: 1.4rem;
  }
  .tck-step {
    display: flex; flex-direction: column;
    align-items: center; flex: 1;
    position: relative; z-index: 1;
  }
  .tck-step-dot {
    width: 34px; height: 34px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 0.66rem; font-weight: 700;
    font-family: var(--font-display);
    transition: all 0.3s; border: 2px solid transparent;
  }
  .tck-step-dot.done {
    background: linear-gradient(135deg, var(--teal), var(--green));
    color: #030a0f;
    box-shadow: 0 0 16px var(--teal-glow), 0 0 32px rgba(0,229,184,0.12);
  }
  .tck-step-dot.active {
    background: rgba(255,202,40,0.13); border-color: var(--gold); color: var(--gold);
    animation: activePulse 2.2s ease-in-out infinite;
    box-shadow: 0 0 0 3px rgba(255,202,40,0.1);
  }
  @keyframes activePulse {
    0%, 100% { box-shadow: 0 0 0 3px rgba(255,202,40,0.12), 0 0 12px rgba(255,202,40,0.25); }
    50%       { box-shadow: 0 0 0 7px rgba(255,202,40,0.08), 0 0 22px rgba(255,202,40,0.35); }
  }
  .tck-step-dot.idle { background: rgba(255,255,255,0.04); border-color: var(--border); color: var(--text-muted); }
  .tck-step-lbl {
    font-size: 0.56rem; margin-top: 0.45rem; text-align: center;
    font-weight: 600; letter-spacing: 0.07em; text-transform: uppercase;
    font-family: var(--font-display);
    line-height: 1.3;
  }
  .tck-step-line {
    position: absolute; top: 16px; left: 50%; width: 100%; height: 1.5px;
    z-index: 0; border-radius: 2px; transition: background 0.5s;
  }
  .tck-order-summary {
    padding: 0.85rem 1rem;
    background: rgba(0,229,184,0.04);
    border-radius: 11px; border: 1px solid var(--border);
    font-size: 0.82rem; color: var(--text-secondary);
    display: flex; align-items: center; gap: 0.45rem; flex-wrap: wrap;
    box-shadow: 0 2px 12px rgba(0,0,0,0.25);
  }
  .tck-order-summary strong { color: var(--teal); font-weight: 700; text-shadow: 0 0 8px rgba(0,229,184,0.3); }

  /* ── ORDER LIST ── */
  .tck-order-item {
    display: flex; align-items: center; justify-content: space-between;
    padding: 0.85rem 1rem; border-radius: 11px;
    border: 1px solid var(--border); margin-bottom: 0.55rem;
    background: rgba(255,255,255,0.025);
    transition: all 0.22s; position: relative; overflow: hidden;
    box-shadow: 0 2px 10px rgba(0,0,0,0.2);
  }
  .tck-order-item::before {
    content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3px;
    background: linear-gradient(180deg, var(--teal), var(--green));
    opacity: 0; transition: opacity 0.22s; border-radius: 0 2px 2px 0;
    box-shadow: 0 0 8px var(--teal-glow);
  }
  .tck-order-item:hover {
    background: rgba(0,229,184,0.055);
    border-color: var(--border-hi);
    transform: translateX(4px);
    box-shadow: 0 4px 18px rgba(0,0,0,0.35);
  }
  .tck-order-item:hover::before { opacity: 1; }
  .tck-order-num {
    font-family: var(--font-display);
    font-size: 0.7rem; font-weight: 700;
    letter-spacing: 0.09em; color: var(--text); margin-bottom: 3px;
    text-shadow: 0 1px 4px rgba(0,0,0,0.4);
  }
  .tck-order-info { font-size: 0.72rem; color: var(--text-secondary); line-height: 1.4; }
  .tck-view-all {
    display: flex; align-items: center; justify-content: center; gap: 0.4rem;
    margin-top: 0.9rem; padding: 0.65rem; border-radius: 11px;
    border: 1px dashed rgba(0,229,184,0.28);
    color: var(--teal); font-weight: 600;
    font-family: var(--font-display); letter-spacing: 0.09em;
    text-transform: uppercase; font-size: 0.65rem;
    text-decoration: none; transition: all 0.22s;
    text-shadow: 0 0 10px rgba(0,229,184,0.3);
  }
  .tck-view-all:hover {
    border-color: var(--teal); background: var(--teal-dim);
    box-shadow: 0 0 18px rgba(0,229,184,0.18);
    transform: translateY(-1px);
  }

  /* ── EMPTY STATE ── */
  .tck-empty {
    display: flex; flex-direction: column;
    align-items: center; padding: 2.25rem 1rem;
    gap: 0.65rem; text-align: center;
  }
  .tck-empty-icon {
    width: 68px; height: 68px; border-radius: 50%;
    background: var(--tck-dim, var(--teal-dim));
    border: 1px solid var(--border);
    display: flex; align-items: center; justify-content: center;
    font-size: 1.8rem; margin-bottom: 0.35rem;
    box-shadow: 0 0 28px rgba(0,229,184,0.1);
    animation: floatIcon 3.5s ease-in-out infinite;
  }
  @keyframes floatIcon {
    0%, 100% { transform: translateY(0); }
    50%       { transform: translateY(-7px); }
  }
  .tck-empty p { font-size: 0.87rem; font-weight: 500; color: var(--text-secondary); }
  .tck-btn-primary {
    display: inline-flex; align-items: center; gap: 0.4rem;
    margin-top: 0.5rem; padding: 0.62rem 1.4rem;
    background: linear-gradient(135deg, var(--teal), var(--green));
    color: #030a0f; border-radius: 9px;
    font-size: 0.7rem; font-weight: 800;
    text-decoration: none; font-family: var(--font-display);
    letter-spacing: 0.06em;
    box-shadow: 0 4px 18px var(--teal-glow), 0 1px 0 rgba(255,255,255,0.2) inset;
    transition: all 0.22s; text-transform: uppercase;
  }
  .tck-btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(0,229,184,0.45); }

  /* ── SECTION DIVIDER label ── */
  .tck-section-label {
    font-family: var(--font-display);
    font-size: 0.6rem; font-weight: 700;
    letter-spacing: 0.2em; text-transform: uppercase;
    color: var(--text-muted);
    display: flex; align-items: center; gap: 0.7rem;
    margin-bottom: 0.8rem;
  }
  .tck-section-label::before,
  .tck-section-label::after {
    content: '';
    flex: 1; height: 1px;
    background: linear-gradient(90deg, transparent, var(--border), transparent);
  }

  /* ── LOADING ── */
  .tck-spinner {
    width: 36px; height: 36px;
    border: 2px solid var(--border);
    border-top-color: var(--teal);
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
    box-shadow: 0 0 10px var(--teal-glow);
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* ── SCROLLBAR ── */
  ::-webkit-scrollbar { width: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(0,229,184,0.25); border-radius: 4px; }
  ::-webkit-scrollbar-thumb:hover { background: rgba(0,229,184,0.45); }

  /* ── RESPONSIVE ── */
  @media(max-width: 640px) {
    .tck-nav-links { display: none; }
    .tck-hero { padding: 1.6rem 1.4rem; }
    .tck-hero-greeting { font-size: 1.15rem; }
    .tck-stats { grid-template-columns: repeat(2, 1fr); }
    .tck-actions { grid-template-columns: 1fr; }
    .tck-container { padding: 1.25rem 0.9rem; }
    .tck-card { padding: 1.4rem; }
  }
`;

/* ─── Heartbeat SVG ─── */
const HeartbeatLine = () => (
  <svg className="tck-nav-heartbeat" viewBox="0 0 200 28" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      className="tck-heartbeat-path"
      d="M0 14 L28 14 L36 5 L44 23 L52 5 L60 19 L68 14 L200 14"
      stroke="#00e5b8"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/* ─── Data ─── */
const DIET_INFO = {
  normal:         { icon: "🍽️", label: "Normal Diet",   color: "#00e5b8" },
  diabetic:       { icon: "🩺", label: "Diabetic Diet",  color: "#b06ef3" },
  liquid:         { icon: "🥤", label: "Liquid Diet",    color: "#3b9eff" },
  "low-sodium":   { icon: "🧂", label: "Low Sodium",     color: "#f97316" },
  vegetarian:     { icon: "🥦", label: "Vegetarian",     color: "#00ffa3" },
  "high-protein": { icon: "💪", label: "High Protein",   color: "#ffca28" },
};

const STATUS_STEPS = ["Pending", "Confirmed", "Preparing", "Ready", "Delivered"];

const NAV_LINKS = [
  { to: "/patient/dashboard", icon: "⊞", label: "Dashboard" },
  { to: "/patient/menu",      icon: "🍽️", label: "Menu" },
  { to: "/patient/cart",      icon: "🛒", label: "Cart" },
  { to: "/patient/orders",    icon: "📦", label: "My Orders" },
];

const ACTIONS = [
  { to: "/patient/menu",   icon: "🍽️", label: "Browse Menu",  desc: "Explore your diet-specific meals", color: "#00e5b8" },
  { to: "/patient/cart",   icon: "🛒", label: "My Cart",       desc: "Review items & place order",       color: "#ffca28" },
  { to: "/patient/orders", icon: "📦", label: "Track Orders",  desc: "Live status of all your orders",   color: "#3b9eff" },
];

/* ─── Component ─── */
const PatientDashboard = () => {
  const { user, logout } = useAuth();
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!document.getElementById("tck-styles")) {
      const style = document.createElement("style");
      style.id = "tck-styles";
      style.textContent = GLOBAL_CSS;
      document.head.appendChild(style);
    }
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await ordersAPI.getMyOrders();
      setOrders(res.data.orders.slice(0, 5));
    } catch (err) {
      console.error("Error fetching orders:", err);
    } finally {
      setLoading(false);
    }
  };

  const diet        = DIET_INFO[user?.dietType] || DIET_INFO["normal"];
  const activeOrder = orders.find(o => !["Delivered", "Cancelled"].includes(o.status));
  const activeStep  = activeOrder ? STATUS_STEPS.indexOf(activeOrder.status) : -1;
  const delivered   = orders.filter(o => o.status === "Delivered").length;
  const firstName   = user?.name?.split(" ")[0] || "Patient";

  const initials = (user?.name || "P")
    .split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();

  const badgeClass = (status) => `tck-badge tck-badge-${status.toLowerCase()}`;

  const greetingTime = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="tck-page">

      {/* ── Background layers ── */}
      <div className="tck-bg-image" style={{ backgroundImage: `url(${bgImage})` }} />
      <div className="tck-bg-overlay" />
      <div className="tck-bg-grid" />
      <div className="tck-bg-vignette" />

      {/* ── Navbar ── */}
      <nav className="tck-nav">
        <div className="tck-nav-inner">

          <a href="/patient/dashboard" className="tck-logo">
            <div className="tck-logo-mark">
              <img src={logoImg} alt="TusharCare Kitchen" className="tck-logo-img" />
            </div>
            <div className="tck-logo-text">
              <span className="tck-logo-brand">TusharCare</span>
              <span className="tck-logo-sub">Kitchen</span>
            </div>
          </a>

          <HeartbeatLine />

          <div className="tck-nav-links">
            {NAV_LINKS.map(l => (
              <a key={l.to} href={l.to} className="tck-nav-link">
                <span style={{ fontSize: "0.85rem" }}>{l.icon}</span>
                {l.label}
              </a>
            ))}
          </div>

          <div className="tck-nav-right">
            <span className="tck-role-pill">Patient</span>
            <div className="tck-user-chip">
              <div className="tck-avatar">{initials}</div>
              {user?.name?.toUpperCase()}
            </div>
            <button className="tck-logout-btn" onClick={logout}>
              ← Logout
            </button>
          </div>
        </div>
      </nav>

      {/* ── Page Body ── */}
      <div className="tck-container">

        {/* ── Hero ── */}
        <div className="tck-hero">
          <div className="tck-hero-bg" />
          <div className="tck-hero-corner tl" />
          <div className="tck-hero-corner br" />

          <div className="tck-hero-left">
            <h2 className="tck-hero-greeting">
              {greetingTime()},&nbsp;<span>{firstName}!</span>&nbsp;👋
            </h2>
            <p className="tck-hero-tagline">
              Here's your care dashboard for today.
            </p>
            <div className="tck-hero-meta">
              <span className="tck-hero-chip">🏥 Ward {user?.wardNumber || "—"}</span>
              <span className="tck-hero-chip">💊 {user?.disease || "General"}</span>
              <span className="tck-hero-chip">
                🕐 {new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}
              </span>
            </div>
          </div>

          <div className="tck-diet-badge" style={{ borderColor: diet.color + "60" }}>
            <div
              className="tck-diet-icon"
              style={{
                background:  diet.color + "20",
                borderColor: diet.color + "40",
                boxShadow:   `0 0 18px ${diet.color}30`,
              }}
            >
              {diet.icon}
            </div>
            <div>
              <div className="tck-diet-tag">Active Diet Plan</div>
              <div className="tck-diet-name" style={{ color: diet.color }}>{diet.label}</div>
            </div>
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="tck-section-label">Overview</div>
        <div className="tck-stats">
          {[
            { icon: "📦", label: "Total Orders",  val: orders.length,       color: "#00e5b8", bg: "rgba(0,229,184,0.13)",  delay: "0s"   },
            { icon: "✅", label: "Delivered",      val: delivered,           color: "#00ffa3", bg: "rgba(0,255,163,0.13)",  delay: "0.08s" },
            { icon: "⏳", label: "Active Order",   val: activeOrder ? 1 : 0, color: "#ffca28", bg: "rgba(255,202,40,0.13)", delay: "0.16s" },
            { icon: "🍽️", label: "Diet Plan",      val: diet.label,          color: "#3b9eff", bg: "rgba(59,158,255,0.13)", delay: "0.24s" },
          ].map(s => (
            <div key={s.label} className="tck-stat-card" style={{ animationDelay: s.delay }}>
              <div
                className="tck-stat-icon"
                style={{ background: s.bg, color: s.color, fontSize: "1.15rem" }}
              >
                {s.icon}
              </div>
              <div>
                <div className="tck-stat-val" style={{ color: s.color }}>{s.val}</div>
                <div className="tck-stat-lbl">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Quick Actions ── */}
        <div className="tck-section-label">Quick Access</div>
        <div className="tck-actions">
          {ACTIONS.map((a, i) => (
            <a
              key={a.to}
              href={a.to}
              className="tck-action-card"
              style={{ "--action-color": a.color, animationDelay: `${0.08 * i}s` }}
            >
              <div
                className="tck-action-ico"
                style={{
                  background:  a.color + "18",
                  border:      `1px solid ${a.color}38`,
                  boxShadow:   `0 0 14px ${a.color}1a`,
                  fontSize:    "1.35rem",
                }}
              >
                {a.icon}
              </div>
              <div className="tck-action-body">
                <div className="tck-action-title">{a.label}</div>
                <div className="tck-action-desc">{a.desc}</div>
              </div>
              <div className="tck-action-arrow">→</div>
            </a>
          ))}
        </div>

        {/* ── Main Grid ── */}
        <div className="tck-section-label">Order Details</div>
        <div className="tck-grid">

          {/* Active Order Tracker */}
          <div className="tck-card" style={{ animationDelay: "0.22s" }}>
            <div className="tck-card-header">
              <h3 className="tck-card-title">
                <div className="tck-card-title-icon">🚀</div>
                Active Order
              </h3>
              {activeOrder && (
                <span className={badgeClass(activeOrder.status)}>
                  {activeOrder.status}
                </span>
              )}
            </div>

            {activeOrder ? (
              <>
                <div className="tck-order-meta">
                  <div>
                    <div style={{ fontSize: "0.56rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", marginBottom: 4 }}>
                      Order ID
                    </div>
                    <div className="tck-order-id">
                      #{activeOrder._id.slice(-6).toUpperCase()}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "0.56rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", marginBottom: 4 }}>
                      Placed At
                    </div>
                    <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--teal)", fontFamily: "var(--font-display)", textShadow: "0 0 10px rgba(0,229,184,0.3)" }}>
                      {new Date(activeOrder.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                </div>

                <div className="tck-stepper">
                  {STATUS_STEPS.map((step, i) => (
                    <div key={step} className="tck-step">
                      <div className={`tck-step-dot ${i < activeStep ? "done" : i === activeStep ? "active" : "idle"}`}>
                        {i < activeStep ? "✓" : i + 1}
                      </div>
                      <div
                        className="tck-step-lbl"
                        style={{
                          color: i === activeStep
                            ? "var(--gold)"
                            : i < activeStep
                            ? "var(--teal)"
                            : "var(--text-muted)",
                        }}
                      >
                        {step}
                      </div>
                      {i < STATUS_STEPS.length - 1 && (
                        <div
                          className="tck-step-line"
                          style={{
                            background: i < activeStep
                              ? "linear-gradient(90deg, var(--teal), var(--green))"
                              : "rgba(255,255,255,0.1)",
                            boxShadow: i < activeStep ? "0 0 8px var(--teal-glow)" : "none",
                          }}
                        />
                      )}
                    </div>
                  ))}
                </div>

                <div className="tck-order-summary">
                  🍽️&nbsp;
                  <strong>{activeOrder.items?.length} item{activeOrder.items?.length !== 1 ? "s" : ""}</strong>
                  &nbsp;·&nbsp;
                  <strong>₹{activeOrder.totalAmount}</strong>
                  &nbsp;·&nbsp;
                  <span style={{ color: "var(--text-secondary)" }}>{activeOrder.mealType}</span>
                </div>
              </>
            ) : (
              <div className="tck-empty">
                <div className="tck-empty-icon">🍽️</div>
                <p>No active orders right now</p>
                <span style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>
                  Place an order from the menu
                </span>
                <a href="/patient/menu" className="tck-btn-primary">+ Order Now</a>
              </div>
            )}
          </div>

          {/* Recent Orders */}
          <div className="tck-card" style={{ animationDelay: "0.32s" }}>
            <div className="tck-card-header">
              <h3 className="tck-card-title">
                <div className="tck-card-title-icon">📋</div>
                Recent Orders
              </h3>
              {orders.length > 0 && (
                <span style={{
                  fontSize: "0.62rem", color: "var(--text-muted)",
                  fontWeight: 700, textTransform: "uppercase",
                  letterSpacing: "0.12em", fontFamily: "var(--font-display)",
                  background: "rgba(255,255,255,0.05)",
                  padding: "0.2rem 0.6rem",
                  borderRadius: "8px",
                  border: "1px solid var(--border)",
                }}>
                  Last {orders.length}
                </span>
              )}
            </div>

            {loading ? (
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "3rem" }}>
                <div className="tck-spinner" />
              </div>
            ) : orders.length === 0 ? (
              <div className="tck-empty">
                <div className="tck-empty-icon">📭</div>
                <p>No orders placed yet</p>
                <span style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>
                  Your order history will appear here
                </span>
              </div>
            ) : (
              <>
                {orders.map(order => (
                  <div key={order._id} className="tck-order-item">
                    <div>
                      <div className="tck-order-num">#{order._id.slice(-6).toUpperCase()}</div>
                      <div className="tck-order-info">
                        {order.items.length} item{order.items.length > 1 ? "s" : ""}
                        &nbsp;·&nbsp;₹{order.totalAmount}
                        &nbsp;·&nbsp;{order.mealType}
                      </div>
                    </div>
                    <span className={badgeClass(order.status)}>{order.status}</span>
                  </div>
                ))}
                <a href="/patient/orders" className="tck-view-all">
                  View all orders →
                </a>
              </>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;