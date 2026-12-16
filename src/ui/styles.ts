export const UI_STYLES = `
#sporting-plaque-ui {
  --sp-green: #00A859;
  --sp-green-deep: #006B3E;
  --sp-green-glow: #4ade80;
  --sp-gold: #E6C25A;
  --sp-surface: rgba(5, 24, 16, 0.88);
  --sp-surface-solid: #062116;
  --sp-surface-soft: rgba(255, 255, 255, 0.08);
  --sp-border: rgba(74, 222, 128, 0.3);
  --sp-border-gold: rgba(230, 194, 90, 0.42);
  --sp-text: #f6faf8;
  --sp-muted: #b7d7c7;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: var(--sp-text);
  -webkit-font-smoothing: antialiased;
}

#sporting-plaque-ui * {
  box-sizing: border-box;
}

#sporting-plaque-ui .hidden {
  display: none !important;
}

/* Desktop / Fallback 3D Studio backdrop (only active when no live camera feed) */
body.sp-preview-mode {
  background:
    radial-gradient(ellipse 80% 55% at 50% 35%, rgba(0, 168, 89, 0.24) 0%, rgba(7, 38, 25, 0.92) 55%, #020c08 100%) !important;
}

/* Unified Sporting frosted-glass top navigation bar */
#sporting-plaque-ui .sp-topbar {
  position: fixed;
  top: calc(10px + env(safe-area-inset-top));
  left: 12px;
  right: 12px;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 5px 8px 5px 6px;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(5, 30, 19, 0.92) 0%, rgba(4, 22, 14, 0.88) 50%, rgba(5, 30, 19, 0.92) 100%);
  border: 1px solid rgba(230, 194, 90, 0.38);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.42);
  pointer-events: auto;
}

#sporting-plaque-ui .sp-brand-pill {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 0 6px 0 0;
  flex: 0 0 auto;
}

#sporting-plaque-ui .sp-topbar-center {
  flex: 1 1 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
}

#sporting-plaque-ui .sp-topbar-nav {
  display: none;
  align-items: center;
  gap: 4px;
  padding: 3px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

#sporting-plaque-ui .sp-tnav-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 12px;
  border-radius: 999px;
  border: none;
  background: transparent;
  color: #dceee4;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.16s ease, color 0.16s ease;
}

#sporting-plaque-ui .sp-tnav-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
}

#sporting-plaque-ui .sp-tnav-btn.is-primary {
  background: linear-gradient(135deg, #00A859 0%, #007d44 100%);
  color: #ffffff;
  box-shadow: 0 2px 12px rgba(0, 168, 89, 0.4);
}

#sporting-plaque-ui .sp-tnav-count {
  padding: 1px 6px;
  border-radius: 99px;
  background: rgba(230, 194, 90, 0.22);
  border: 1px solid rgba(230, 194, 90, 0.45);
  color: #f9e8a2;
  font-size: 10px;
  font-weight: 800;
}

#sporting-plaque-ui .sp-topbar-prog {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  width: 100%;
  max-width: 140px;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid rgba(230, 194, 90, 0.3);
  background: rgba(255, 255, 255, 0.06);
  color: #f9e8a2;
  font-size: 10px;
  font-weight: 700;
  cursor: pointer;
}

#sporting-plaque-ui .sp-tp-meta {
  line-height: 1;
  white-space: nowrap;
}

#sporting-plaque-ui .sp-tp-track {
  width: 100%;
  height: 3.5px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.14);
  overflow: hidden;
  display: block;
}

#sporting-plaque-ui .sp-tp-track > i {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, var(--sp-green-glow), var(--sp-gold));
  border-radius: 99px;
  transition: width 0.35s ease;
}

#sporting-plaque-ui .sp-top-divider {
  width: 1px;
  height: 20px;
  background: rgba(255, 255, 255, 0.16);
  margin-right: 2px;
  flex: 0 0 auto;
}

#sporting-plaque-ui .sp-crest-badge {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.96);
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  box-shadow: 0 0 0 1px rgba(230, 194, 90, 0.55);
}

#sporting-plaque-ui .sp-crest-badge img {
  width: 24px;
  height: 24px;
  object-fit: contain;
  display: block;
}

#sporting-plaque-ui .sp-brand-copy {
  display: flex;
  flex-direction: column;
  line-height: 1.08;
}

#sporting-plaque-ui .sp-brand-title {
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #fff;
}

#sporting-plaque-ui .sp-anchor-status {
  font-size: 10px;
  font-weight: 700;
  color: var(--sp-green-glow);
  letter-spacing: 0.04em;
  display: flex;
  align-items: center;
  gap: 4px;
}

#sporting-plaque-ui .sp-status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--sp-green-glow);
  box-shadow: 0 0 8px var(--sp-green-glow);
}

#sporting-plaque-ui .sp-status-dot.is-idle {
  background: var(--sp-gold);
  box-shadow: 0 0 8px var(--sp-gold);
  animation: sp-pulse-dot 1.6s ease-in-out infinite;
}

#sporting-plaque-ui .sp-top-actions {
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 6px;
}

#sporting-plaque-ui .sp-icon-pill {
  height: 32px;
  min-width: 32px;
  padding: 0 9px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  font-size: 11.5px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  cursor: pointer;
  transition: transform 0.16s ease, background 0.2s ease, border-color 0.2s ease;
}

#sporting-plaque-ui .sp-icon-pill:hover {
  background: rgba(255, 255, 255, 0.16);
}

#sporting-plaque-ui .sp-icon-pill:active {
  transform: scale(0.95);
}

#sporting-plaque-ui .sp-icon-pill.is-gold {
  border-color: var(--sp-border-gold);
  color: #f9e8a2;
}

/* Legend switcher dock (quick access for demo / simulator / testing) */
#sporting-plaque-ui .sp-switcher {
  position: fixed;
  top: calc(58px + env(safe-area-inset-top));
  left: 12px;
  right: 12px;
  z-index: 29;
  display: flex;
  justify-content: center;
  gap: 6px;
  pointer-events: none;
  flex-wrap: nowrap;
  overflow-x: auto;
  scrollbar-width: none;
  padding: 2px 0;
}

#sporting-plaque-ui .sp-switcher::-webkit-scrollbar {
  display: none;
}

#sporting-plaque-ui .sp-switch-btn {
  pointer-events: auto;
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(5, 24, 16, 0.78);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: #d8ece1;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}

#sporting-plaque-ui .sp-switch-btn.active {
  background: linear-gradient(135deg, #00A859 0%, #007d47 100%);
  border-color: var(--sp-green-glow);
  color: #fff;
  box-shadow: 0 4px 16px rgba(0, 168, 89, 0.42);
}

#sporting-plaque-ui .sp-switch-check {
  font-size: 10px;
  color: var(--sp-gold);
}

/* AR Scanning Reticle */
#sporting-plaque-ui .sp-reticle {
  position: fixed;
  top: 46%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: min(64vw, 248px);
  height: min(64vw, 248px);
  z-index: 12;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  transition: opacity 0.35s ease, transform 0.35s ease;
}

#sporting-plaque-ui .sp-reticle-corner {
  position: absolute;
  width: 30px;
  height: 30px;
  border-color: rgba(74, 222, 128, 0.85);
  border-style: solid;
  border-width: 0;
  filter: drop-shadow(0 0 8px rgba(0, 168, 89, 0.55));
}

#sporting-plaque-ui .sp-reticle-corner.tl { top: 0; left: 0; border-top-width: 3px; border-left-width: 3px; border-top-left-radius: 12px; }
#sporting-plaque-ui .sp-reticle-corner.tr { top: 0; right: 0; border-top-width: 3px; border-right-width: 3px; border-top-right-radius: 12px; }
#sporting-plaque-ui .sp-reticle-corner.bl { bottom: 0; left: 0; border-bottom-width: 3px; border-left-width: 3px; border-bottom-left-radius: 12px; }
#sporting-plaque-ui .sp-reticle-corner.br { bottom: 0; right: 0; border-bottom-width: 3px; border-right-width: 3px; border-bottom-right-radius: 12px; }

#sporting-plaque-ui .sp-reticle-sweep {
  position: absolute;
  left: 12px;
  right: 12px;
  height: 2px;
  background: linear-gradient(90deg, transparent, #4ade80, #E6C25A, #4ade80, transparent);
  box-shadow: 0 0 12px #4ade80;
  animation: sp-scan-sweep 2.4s ease-in-out infinite;
}

#sporting-plaque-ui .sp-reticle-caption {
  transform: translateY(56px);
  text-align: center;
  padding: 8px 14px;
  border-radius: 14px;
  background: rgba(5, 24, 16, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  max-width: 270px;
}

#sporting-plaque-ui .sp-reticle-caption strong {
  display: block;
  font-size: 13px;
  color: #fff;
}

#sporting-plaque-ui .sp-reticle-caption span {
  display: block;
  margin-top: 2px;
  font-size: 11px;
  color: var(--sp-muted);
}

/* Primary place / reposition CTA */
#sporting-plaque-ui .sp-place-btn {
  position: fixed;
  bottom: calc(24px + env(safe-area-inset-bottom));
  left: 50%;
  transform: translateX(-50%);
  z-index: 25;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 26px;
  border-radius: 999px;
  border: 1px solid var(--sp-green-glow);
  background: linear-gradient(135deg, #00A859 0%, #007842 100%);
  color: #fff;
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 0.02em;
  white-space: nowrap;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45), 0 0 24px rgba(0, 168, 89, 0.36);
  cursor: pointer;
  transition: transform 0.16s ease, box-shadow 0.2s ease;
}

#sporting-plaque-ui .sp-place-btn:active {
  transform: translateX(-50%) scale(0.96);
}

/* Live preview drag hint pill */
#sporting-plaque-ui .sp-drag-hint {
  position: fixed;
  top: calc(102px + env(safe-area-inset-top));
  left: 50%;
  transform: translateX(-50%);
  z-index: 20;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(5, 24, 16, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.14);
  font-size: 11px;
  font-weight: 600;
  color: #d8ece1;
  pointer-events: none;
  white-space: nowrap;
}

/* Live Voice Subtitles floating above card */
#sporting-plaque-ui .sp-subtitle-bar {
  position: fixed;
  bottom: calc(var(--sp-card-offset, 310px) + env(safe-area-inset-bottom));
  left: 50%;
  transform: translateX(-50%);
  width: min(92vw, 480px);
  z-index: 28;
  padding: 11px 14px;
  border-radius: 16px;
  background: rgba(3, 16, 11, 0.92);
  border: 1px solid var(--sp-border-gold);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.52);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  animation: sp-fade-up 0.22s ease;
}

#sporting-plaque-ui .sp-subtitle-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--sp-gold);
  margin-bottom: 5px;
}

#sporting-plaque-ui .sp-wave {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  height: 12px;
}

#sporting-plaque-ui .sp-wave i {
  display: block;
  width: 3px;
  height: 5px;
  border-radius: 99px;
  background: var(--sp-green-glow);
  animation: sp-wave-bars 0.85s ease-in-out infinite;
}

#sporting-plaque-ui .sp-wave i:nth-child(2) { animation-delay: 0.14s; }
#sporting-plaque-ui .sp-wave i:nth-child(3) { animation-delay: 0.28s; }
#sporting-plaque-ui .sp-wave i:nth-child(4) { animation-delay: 0.42s; }

#sporting-plaque-ui .sp-subtitle-text {
  margin: 0;
  font-size: 14px;
  line-height: 1.42;
  color: #fff;
  font-weight: 600;
}

#sporting-plaque-ui .sp-subtitle-progress {
  margin-top: 8px;
  height: 3px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.14);
  overflow: hidden;
}

#sporting-plaque-ui .sp-subtitle-progress > div {
  height: 100%;
  width: 0%;
  background: linear-gradient(90deg, var(--sp-green), var(--sp-gold));
  transition: width 0.12s linear;
}

/* Main Bottom Info Card */
#sporting-plaque-ui .sp-card {
  position: fixed;
  bottom: calc(12px + env(safe-area-inset-bottom));
  left: 50%;
  transform: translateX(-50%);
  width: min(calc(100vw - 20px), 520px);
  max-height: 60vh;
  z-index: 26;
  display: flex;
  flex-direction: column;
  background: var(--sp-surface);
  border: 1px solid var(--sp-border);
  border-radius: 22px;
  padding: 12px 15px 14px;
  box-shadow: 0 18px 46px rgba(0, 0, 0, 0.56);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  animation: sp-card-rise 0.34s cubic-bezier(0.22, 1, 0.36, 1);
}

#sporting-plaque-ui .sp-card.is-minimized {
  max-height: none;
  padding: 10px 14px;
}

#sporting-plaque-ui .sp-card.is-minimized .sp-card-body {
  display: none;
}

#sporting-plaque-ui .sp-card-handle {
  width: 38px;
  height: 4px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.22);
  margin: 0 auto 8px;
  cursor: pointer;
}

#sporting-plaque-ui .sp-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
}

#sporting-plaque-ui .sp-card-title-wrap {
  min-width: 0;
}

#sporting-plaque-ui .sp-card-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--sp-gold);
}

#sporting-plaque-ui .sp-card-title {
  margin: 2px 0 0;
  font-size: 20px;
  font-weight: 800;
  line-height: 1.15;
  color: #fff;
}

#sporting-plaque-ui .sp-card-years {
  display: block;
  margin-top: 2px;
  font-size: 12px;
  font-weight: 600;
  color: var(--sp-green-glow);
}

#sporting-plaque-ui .sp-card-ctrl-group {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 0 0 auto;
}

#sporting-plaque-ui .sp-round-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  display: grid;
  place-items: center;
}

#sporting-plaque-ui .sp-card-body {
  margin-top: 10px;
  overflow-y: auto;
  padding-right: 2px;
  scrollbar-width: thin;
}

/* KPI Stats Strip */
#sporting-plaque-ui .sp-stats-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 7px;
  margin-bottom: 10px;
}

#sporting-plaque-ui .sp-stat-box {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 7px 6px;
  text-align: center;
}

#sporting-plaque-ui .sp-stat-box strong {
  display: block;
  font-size: 15px;
  font-weight: 800;
  color: #fff;
  letter-spacing: -0.01em;
}

#sporting-plaque-ui .sp-stat-box span {
  display: block;
  font-size: 10px;
  font-weight: 600;
  color: var(--sp-muted);
  margin-top: 1px;
}

/* Action buttons row: Voice, Quiz, Photo */
#sporting-plaque-ui .sp-action-row {
  display: flex;
  gap: 7px;
  margin-bottom: 10px;
}

#sporting-plaque-ui .sp-action-btn {
  flex: 1 1 auto;
  min-height: 38px;
  padding: 0 10px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.18s ease, border-color 0.18s ease, transform 0.14s ease;
}

#sporting-plaque-ui .sp-action-btn:active {
  transform: scale(0.97);
}

#sporting-plaque-ui .sp-action-btn.is-voice {
  background: linear-gradient(135deg, rgba(0, 168, 89, 0.34), rgba(0, 107, 62, 0.45));
  border-color: rgba(74, 222, 128, 0.45);
}

#sporting-plaque-ui .sp-action-btn.is-voice.playing {
  background: linear-gradient(135deg, #00A859, #007d47);
  border-color: var(--sp-gold);
  box-shadow: 0 0 18px rgba(0, 168, 89, 0.45);
}

#sporting-plaque-ui .sp-action-btn.is-solved {
  border-color: var(--sp-border-gold);
  color: #f9e8a2;
  background: rgba(230, 194, 90, 0.14);
}

/* Topic chips */
#sporting-plaque-ui .sp-topics-bar {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding-bottom: 8px;
  scrollbar-width: none;
}

#sporting-plaque-ui .sp-topics-bar::-webkit-scrollbar {
  display: none;
}

#sporting-plaque-ui .sp-topic-chip {
  flex: 0 0 auto;
  padding: 7px 13px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.06);
  color: #d7eee2;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.18s ease;
}

#sporting-plaque-ui .sp-topic-chip.active {
  background: var(--sp-green);
  border-color: var(--sp-green-glow);
  color: #fff;
}

#sporting-plaque-ui .sp-topic-text {
  margin: 0 0 10px;
  font-size: 13.5px;
  line-height: 1.52;
  color: #eef6f1;
  min-height: 54px;
  transition: opacity 0.16s ease;
}

/* Archive quote block */
#sporting-plaque-ui .sp-quote {
  margin: 0 0 10px;
  padding: 8px 11px;
  border-left: 3px solid var(--sp-gold);
  background: rgba(230, 194, 90, 0.07);
  border-radius: 0 10px 10px 0;
  font-size: 12px;
  line-height: 1.4;
  color: #f3eed7;
}

#sporting-plaque-ui .sp-quote small {
  display: block;
  margin-top: 3px;
  color: var(--sp-gold);
  font-size: 10.5px;
  font-weight: 700;
}

/* Contextual Museum / Store CTA */
#sporting-plaque-ui .sp-cta-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 13px;
  border-radius: 14px;
  text-decoration: none;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid var(--sp-border-gold);
  color: #fff;
  transition: background 0.2s ease;
}

#sporting-plaque-ui .sp-cta-link:active {
  background: rgba(230, 194, 90, 0.16);
}

#sporting-plaque-ui .sp-cta-link strong {
  display: block;
  font-size: 13px;
  color: #f8e9a9;
}

#sporting-plaque-ui .sp-cta-link span {
  display: block;
  font-size: 11px;
  color: var(--sp-muted);
  margin-top: 1px;
}

#sporting-plaque-ui .sp-cta-arrow {
  font-size: 16px;
  color: var(--sp-gold);
}

/* Footer prev/next legend navigation */
#sporting-plaque-ui .sp-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

#sporting-plaque-ui .sp-nav-btn {
  padding: 5px 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: transparent;
  color: #dceee4;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
}

#sporting-plaque-ui .sp-dots {
  display: flex;
  gap: 6px;
  align-items: center;
}

#sporting-plaque-ui .sp-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.25);
  transition: all 0.2s ease;
}

#sporting-plaque-ui .sp-dot.active {
  width: 18px;
  border-radius: 99px;
  background: var(--sp-green-glow);
}

/* Modals (Passport, Quiz, Photo Preview, Info/Analytics) */
#sporting-plaque-ui .sp-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  background: rgba(2, 12, 8, 0.78);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  animation: sp-fade-in 0.2s ease;
}

#sporting-plaque-ui .sp-modal {
  width: min(100%, 440px);
  max-height: 86vh;
  overflow-y: auto;
  border-radius: 22px;
  background: var(--sp-surface-solid);
  border: 1px solid var(--sp-border-gold);
  padding: 18px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
  color: #fff;
}

#sporting-plaque-ui .sp-modal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

#sporting-plaque-ui .sp-modal-head h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 800;
}

#sporting-plaque-ui .sp-modal-head p {
  margin: 2px 0 0;
  font-size: 12px;
  color: var(--sp-muted);
}

/* Quiz options */
#sporting-plaque-ui .sp-quiz-q {
  font-size: 15px;
  font-weight: 700;
  line-height: 1.4;
  margin: 0 0 12px;
}

#sporting-plaque-ui .sp-quiz-options {
  display: grid;
  gap: 8px;
}

#sporting-plaque-ui .sp-quiz-opt {
  text-align: left;
  padding: 11px 13px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.16s ease;
}

#sporting-plaque-ui .sp-quiz-opt.is-correct {
  background: rgba(0, 168, 89, 0.34);
  border-color: var(--sp-green-glow);
}

#sporting-plaque-ui .sp-quiz-opt.is-wrong {
  background: rgba(220, 38, 38, 0.25);
  border-color: #f87171;
}

#sporting-plaque-ui .sp-quiz-feedback {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 12px;
  font-size: 12.5px;
  line-height: 1.45;
  background: rgba(74, 222, 128, 0.12);
  border: 1px solid rgba(74, 222, 128, 0.34);
}

#sporting-plaque-ui .sp-quiz-feedback.is-error {
  background: rgba(248, 113, 113, 0.12);
  border-color: rgba(248, 113, 113, 0.4);
}

/* Passport Stamps */
#sporting-plaque-ui .sp-passport-bar {
  height: 8px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.1);
  overflow: hidden;
  margin-bottom: 12px;
}

#sporting-plaque-ui .sp-passport-bar > div {
  height: 100%;
  background: linear-gradient(90deg, var(--sp-green), var(--sp-gold));
  transition: width 0.35s ease;
}

#sporting-plaque-ui .sp-passport-grid {
  display: grid;
  gap: 8px;
}

#sporting-plaque-ui .sp-stamp-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.05);
  cursor: pointer;
}

#sporting-plaque-ui .sp-stamp-row.is-discovered {
  border-color: rgba(74, 222, 128, 0.42);
  background: rgba(0, 168, 89, 0.14);
}

#sporting-plaque-ui .sp-stamp-row strong {
  display: block;
  font-size: 13.5px;
}

#sporting-plaque-ui .sp-stamp-row span {
  display: block;
  font-size: 11px;
  color: var(--sp-muted);
}

#sporting-plaque-ui .sp-stamp-badge {
  padding: 4px 9px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 800;
  white-space: nowrap;
  background: rgba(255, 255, 255, 0.1);
  color: #cbd5e1;
}

#sporting-plaque-ui .sp-stamp-badge.is-ok {
  background: rgba(230, 194, 90, 0.22);
  border: 1px solid var(--sp-border-gold);
  color: #f9e8a2;
}

#sporting-plaque-ui .sp-reward-box {
  margin-top: 12px;
  padding: 13px;
  border-radius: 16px;
  background: linear-gradient(135deg, rgba(0, 168, 89, 0.25), rgba(230, 194, 90, 0.16));
  border: 1px solid var(--sp-border-gold);
  text-align: center;
}

#sporting-plaque-ui .sp-reward-box strong {
  display: block;
  font-size: 15px;
  color: #f9e8a2;
}

#sporting-plaque-ui .sp-reward-box p {
  margin: 5px 0 8px;
  font-size: 12px;
  line-height: 1.4;
  color: #e6f4ec;
}

#sporting-plaque-ui .sp-reward-code {
  display: inline-block;
  padding: 6px 12px;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.35);
  border: 1px dashed var(--sp-gold);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: var(--sp-gold);
}

/* Photo modal */
#sporting-plaque-ui .sp-photo-preview {
  width: 100%;
  max-height: 54vh;
  object-fit: contain;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: #020c08;
  display: block;
}

#sporting-plaque-ui .sp-modal-actions {
  display: flex;
  gap: 8px;
  margin-top: 12px;
  flex-wrap: wrap;
}

#sporting-plaque-ui .sp-btn-primary,
#sporting-plaque-ui .sp-btn-secondary {
  flex: 1 1 120px;
  padding: 11px 14px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
  border: none;
}

#sporting-plaque-ui .sp-btn-primary {
  background: linear-gradient(135deg, #00A859, #007d47);
  color: #fff;
}

#sporting-plaque-ui .sp-btn-secondary {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #fff;
}

/* Info & Analytics modal */
#sporting-plaque-ui .sp-info-section {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
}

#sporting-plaque-ui .sp-info-section h4 {
  margin: 0 0 8px;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--sp-gold);
}

#sporting-plaque-ui .sp-credit-line {
  font-size: 11.5px;
  line-height: 1.45;
  color: #dceee4;
  margin-bottom: 5px;
}

#sporting-plaque-ui .sp-credit-line a {
  color: var(--sp-green-glow);
}

#sporting-plaque-ui .sp-metrics-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 7px;
}

#sporting-plaque-ui .sp-metric-cell {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  padding: 8px 10px;
}

#sporting-plaque-ui .sp-metric-cell strong {
  display: block;
  font-size: 16px;
  color: var(--sp-green-glow);
}

#sporting-plaque-ui .sp-metric-cell span {
  font-size: 11px;
  color: var(--sp-muted);
}

/* Toast notification */
#sporting-plaque-ui .sp-toast {
  position: fixed;
  top: calc(106px + env(safe-area-inset-top));
  left: 50%;
  transform: translateX(-50%);
  z-index: 80;
  padding: 9px 15px;
  border-radius: 999px;
  background: rgba(5, 24, 16, 0.94);
  border: 1px solid var(--sp-border-gold);
  color: #f9e8a2;
  font-size: 12.5px;
  font-weight: 700;
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.5);
  white-space: nowrap;
  animation: sp-fade-up 0.2s ease;
}

/* Confetti celebration layer */
#sporting-plaque-ui .sp-confetti-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 75;
  overflow: hidden;
}

#sporting-plaque-ui .sp-confetti {
  position: absolute;
  top: -14px;
  width: 9px;
  height: 14px;
  border-radius: 2px;
  animation: sp-confetti-fall 2.1s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
}

@keyframes sp-pulse-dot {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.45; transform: scale(0.8); }
}

@keyframes sp-scan-sweep {
  0% { top: 14px; opacity: 0.2; }
  50% { top: calc(100% - 16px); opacity: 1; }
  100% { top: 14px; opacity: 0.2; }
}

@keyframes sp-wave-bars {
  0%, 100% { height: 4px; }
  50% { height: 12px; }
}

@keyframes sp-card-rise {
  from { opacity: 0; transform: translate(-50%, 24px); }
  to { opacity: 1; transform: translate(-50%, 0); }
}

@keyframes sp-fade-up {
  from { opacity: 0; transform: translate(-50%, 10px); }
  to { opacity: 1; transform: translate(-50%, 0); }
}

@keyframes sp-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes sp-confetti-fall {
  0% { transform: translateY(0) rotate(0deg); opacity: 1; }
  100% { transform: translateY(105vh) rotate(640deg); opacity: 0; }
}

@media (min-width: 720px) {
  #sporting-plaque-ui .sp-card {
    max-height: 52vh;
  }
}

@media (min-width: 960px) {
  #sporting-plaque-ui .sp-card {
    left: auto;
    right: 22px;
    bottom: 22px;
    transform: none;
    width: 390px;
    max-height: calc(100vh - 130px);
    animation: sp-fade-in 0.28s ease;
  }

  #sporting-plaque-ui .sp-subtitle-bar {
    left: 24px;
    bottom: 24px;
    transform: none;
    width: min(460px, calc(100vw - 460px));
  }
}

/* Bottom dual action dock (Scan + Map when card closed) */
#sporting-plaque-ui .sp-bottom-dock {
  position: fixed;
  bottom: calc(20px + env(safe-area-inset-bottom));
  left: 50%;
  transform: translateX(-50%);
  z-index: 25;
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: calc(100vw - 24px);
}

#sporting-plaque-ui .sp-bottom-dock .sp-place-btn {
  position: static;
  transform: none;
  padding: 12px 18px;
  font-size: 13px;
}

#sporting-plaque-ui .sp-dock-secondary {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 12px 16px;
  border-radius: 999px;
  border: 1px solid var(--sp-border-gold);
  background: rgba(5, 24, 16, 0.9);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  color: #f9e8a2;
  font-size: 13px;
  font-weight: 800;
  white-space: nowrap;
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.44);
  cursor: pointer;
}

#sporting-plaque-ui .sp-dock-secondary:active {
  transform: scale(0.96);
}

/* Interactive Alvalade Campus Route Map */
#sporting-plaque-ui .sp-map-modal {
  width: min(100%, 500px);
}

#sporting-plaque-ui .sp-map-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

#sporting-plaque-ui .sp-map-filters {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  scrollbar-width: none;
  flex: 1 1 auto;
}

#sporting-plaque-ui .sp-map-filters::-webkit-scrollbar {
  display: none;
}

#sporting-plaque-ui .sp-gps-btn {
  flex: 0 0 auto;
  padding: 7px 11px;
  border-radius: 999px;
  border: 1px solid rgba(56, 189, 248, 0.45);
  background: rgba(14, 42, 58, 0.72);
  color: #bae6fd;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}

#sporting-plaque-ui .sp-gps-btn.is-on {
  background: rgba(56, 189, 248, 0.25);
  border-color: #38bdf8;
  color: #e0f2fe;
}

#sporting-plaque-ui .sp-map-stage {
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid rgba(74, 222, 128, 0.28);
  background: #03130c;
}

#sporting-plaque-ui .sp-campus-svg {
  width: 100%;
  height: auto;
  display: block;
}

#sporting-plaque-ui .sp-map-pin.is-near circle {
  animation: sp-pulse-dot 1.4s ease-in-out infinite;
}

#sporting-plaque-ui .sp-map-detail {
  margin-top: 10px;
  padding: 12px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(230, 194, 90, 0.32);
}

#sporting-plaque-ui .sp-map-detail-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

#sporting-plaque-ui .sp-map-zone {
  display: block;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--sp-gold);
}

#sporting-plaque-ui .sp-map-detail-head strong {
  display: block;
  font-size: 15px;
  margin-top: 2px;
  color: #fff;
}

#sporting-plaque-ui .sp-map-sub {
  display: block;
  margin-top: 3px;
  font-size: 12px;
  line-height: 1.4;
  color: var(--sp-muted);
}

#sporting-plaque-ui .sp-map-dist {
  flex: 0 0 auto;
  padding: 4px 8px;
  border-radius: 999px;
  background: rgba(56, 189, 248, 0.2);
  border: 1px solid rgba(56, 189, 248, 0.45);
  font-size: 10.5px;
  font-weight: 700;
  color: #bae6fd;
  white-space: nowrap;
}

#sporting-plaque-ui .sp-map-detail-actions {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}

#sporting-plaque-ui .sp-map-note {
  margin: 10px 0 0;
  font-size: 11px;
  line-height: 1.4;
  color: rgba(183, 215, 199, 0.78);
  text-align: center;
}

/* OCR / Text Plaque Scanner Modal */
#sporting-plaque-ui .sp-scan-input {
  width: 100%;
  padding: 12px 13px;
  border-radius: 12px;
  border: 1px solid rgba(74, 222, 128, 0.35);
  background: rgba(0, 0, 0, 0.32);
  color: #fff;
  font-size: 14px;
  outline: none;
  margin-top: 10px;
}

#sporting-plaque-ui .sp-scan-input::placeholder {
  color: rgba(183, 215, 199, 0.62);
}

#sporting-plaque-ui .sp-scan-input:focus {
  border-color: var(--sp-gold);
}

#sporting-plaque-ui .sp-scan-status {
  margin-top: 8px;
  padding: 8px 11px;
  border-radius: 10px;
  font-size: 12px;
  line-height: 1.4;
  background: rgba(255, 255, 255, 0.06);
  color: var(--sp-muted);
}

#sporting-plaque-ui .sp-scan-results {
  margin-top: 10px;
  display: grid;
  gap: 7px;
}

#sporting-plaque-ui .sp-scan-match {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(74, 222, 128, 0.35);
  background: rgba(0, 168, 89, 0.14);
  color: #fff;
  text-align: left;
  cursor: pointer;
}

#sporting-plaque-ui .sp-scan-match strong {
  display: block;
  font-size: 13.5px;
}

#sporting-plaque-ui .sp-scan-match span {
  display: block;
  font-size: 11px;
  color: var(--sp-muted);
}

/* Language dropdown popover */
#sporting-plaque-ui .sp-lang-wrap {
  position: relative;
}

#sporting-plaque-ui .sp-lang-caret {
  font-size: 9px;
  opacity: 0.78;
  transition: transform 0.18s ease;
}

#sporting-plaque-ui .sp-lang-wrap.is-open .sp-lang-caret {
  transform: rotate(180deg);
}

#sporting-plaque-ui .sp-lang-menu {
  position: absolute;
  top: calc(100% + 7px);
  right: 0;
  min-width: 148px;
  padding: 6px;
  border-radius: 14px;
  background: rgba(5, 24, 16, 0.96);
  border: 1px solid var(--sp-border-gold);
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.56);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  z-index: 50;
  display: grid;
  gap: 3px;
  animation: sp-menu-pop 0.16s cubic-bezier(0.22, 1, 0.36, 1);
}

#sporting-plaque-ui .sp-lang-option {
  width: 100%;
  border: none;
  background: transparent;
  color: #e2f2ea;
  border-radius: 10px;
  padding: 9px 10px;
  font-size: 12.5px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
  text-align: left;
  transition: background 0.14s ease, color 0.14s ease;
}

#sporting-plaque-ui .sp-lang-option:hover,
#sporting-plaque-ui .sp-lang-option:focus-visible {
  background: rgba(255, 255, 255, 0.1);
  outline: none;
}

#sporting-plaque-ui .sp-lang-option.active {
  background: rgba(0, 168, 89, 0.28);
  color: #ffffff;
}

#sporting-plaque-ui .sp-lang-option .sp-lang-code {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

#sporting-plaque-ui .sp-lang-option .sp-lang-tag {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.05em;
  color: var(--sp-gold);
}

#sporting-plaque-ui .sp-lang-check {
  color: var(--sp-green-glow);
  font-size: 12px;
}

@keyframes sp-menu-pop {
  from { opacity: 0; transform: translateY(-6px) scale(0.96); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

/* Active voice glow on legend card */
#sporting-plaque-ui .sp-card.is-speaking {
  border-color: rgba(230, 194, 90, 0.72);
  box-shadow: 0 18px 46px rgba(0, 0, 0, 0.56), 0 0 28px rgba(0, 168, 89, 0.34);
}

/* Inline subtle photo credit on card */
#sporting-plaque-ui .sp-inline-credit {
  margin: 7px 0 0;
  font-size: 10px;
  line-height: 1.3;
  color: rgba(183, 215, 199, 0.68);
  text-align: center;
}

#sporting-plaque-ui .sp-inline-credit a {
  color: rgba(134, 239, 172, 0.85);
  text-decoration: none;
}

/* Map legend & next-stop suggestion */
#sporting-plaque-ui .sp-map-legend {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-top: 8px;
  font-size: 10.5px;
  font-weight: 700;
  color: var(--sp-muted);
}

#sporting-plaque-ui .sp-map-legend i {
  display: inline-grid;
  place-items: center;
  width: 15px;
  height: 15px;
  border-radius: 50%;
  font-style: normal;
  font-size: 9px;
  font-weight: 800;
  margin-right: 4px;
  vertical-align: middle;
}

#sporting-plaque-ui .sp-map-legend i.is-locked {
  background: #0b2d1f;
  border: 1px solid rgba(230, 194, 90, 0.75);
  color: #fff;
}

#sporting-plaque-ui .sp-map-legend i.is-found {
  background: #00A859;
  border: 1px solid #86efac;
  color: #fff;
}

#sporting-plaque-ui .sp-map-legend i.is-quiz {
  background: #E6C25A;
  color: #041910;
}

#sporting-plaque-ui .sp-next-stop {
  margin-top: 8px;
  padding: 8px 11px;
  border-radius: 12px;
  background: rgba(0, 168, 89, 0.14);
  border: 1px solid rgba(74, 222, 128, 0.3);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11.5px;
  color: #dcfce7;
}

#sporting-plaque-ui .sp-next-stop button {
  flex: 0 0 auto;
  border: none;
  border-radius: 999px;
  padding: 5px 10px;
  background: var(--sp-green);
  color: #fff;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
}

/* Scanner quick zone chips */
#sporting-plaque-ui .sp-quick-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 9px;
}

#sporting-plaque-ui .sp-quick-chip {
  border: 1px solid rgba(230, 194, 90, 0.32);
  background: rgba(230, 194, 90, 0.08);
  color: #f6e7ad;
  border-radius: 999px;
  padding: 5px 10px;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}

#sporting-plaque-ui .sp-quick-chip:active {
  transform: scale(0.95);
}

/* Daily Fact startup modal */
#sporting-plaque-ui .sp-fact-modal {
  text-align: center;
  background: linear-gradient(160deg, #0b3c27 0%, #051c12 65%, #03110b 100%);
  border: 1.5px solid var(--sp-gold);
}

#sporting-plaque-ui .sp-fact-crest-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

#sporting-plaque-ui .sp-fact-badge {
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(230, 194, 90, 0.16);
  border: 1px solid var(--sp-border-gold);
  font-size: 10.5px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #f9e8a2;
}

#sporting-plaque-ui .sp-fact-years {
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--sp-green-glow);
  margin-bottom: 4px;
}

#sporting-plaque-ui .sp-fact-title {
  margin: 0 0 8px;
  font-size: 21px;
  font-weight: 800;
  line-height: 1.2;
  color: #fff;
}

#sporting-plaque-ui .sp-fact-body {
  margin: 0 0 12px;
  font-size: 13.5px;
  line-height: 1.5;
  color: #e4f4ec;
}

/* Extras Hub Grid */
#sporting-plaque-ui .sp-extras-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 9px;
}

#sporting-plaque-ui .sp-extra-tile {
  text-align: left;
  padding: 13px 12px;
  border-radius: 15px;
  border: 1px solid rgba(74, 222, 128, 0.28);
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 4px;
  transition: transform 0.14s ease, border-color 0.18s ease, background 0.18s ease;
}

#sporting-plaque-ui .sp-extra-tile:hover,
#sporting-plaque-ui .sp-extra-tile:active {
  background: rgba(0, 168, 89, 0.18);
  border-color: var(--sp-gold);
  transform: scale(0.98);
}

#sporting-plaque-ui .sp-extra-tile span {
  font-size: 20px;
}

#sporting-plaque-ui .sp-extra-tile strong {
  font-size: 13px;
  color: #f9e8a2;
}

#sporting-plaque-ui .sp-extra-tile small {
  font-size: 11px;
  line-height: 1.3;
  color: var(--sp-muted);
}

#sporting-plaque-ui .sp-trail-card {
  padding: 11px 12px;
  border-radius: 14px;
  border: 1px solid rgba(74, 222, 128, 0.28);
  background: rgba(255, 255, 255, 0.05);
}

/* Time Tunnel slider inside legend card */
#sporting-plaque-ui .sp-tunnel-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 9px;
  padding: 6px 10px;
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

#sporting-plaque-ui .sp-tunnel-row span {
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--sp-muted);
  white-space: nowrap;
}

#sporting-plaque-ui .sp-tunnel-slider {
  flex: 1 1 auto;
  accent-color: var(--sp-gold);
  height: 4px;
  cursor: pointer;
}

/* Feature chip strip inside card (Replay / Measure AR / Memories) */
#sporting-plaque-ui .sp-feature-pills {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-bottom: 9px;
}

#sporting-plaque-ui .sp-feat-chip {
  padding: 5px 10px;
  border-radius: 999px;
  border: 1px solid rgba(230, 194, 90, 0.42);
  background: rgba(230, 194, 90, 0.1);
  color: #f9e8a2;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}

#sporting-plaque-ui .sp-feat-chip.active {
  background: var(--sp-green);
  border-color: var(--sp-green-glow);
  color: #fff;
}

/* Cinco Violinos reunion tracker */
#sporting-plaque-ui .sp-violins-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 9px;
  padding: 7px 10px;
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(230, 194, 90, 0.14), rgba(0, 168, 89, 0.16));
  border: 1px solid var(--sp-border-gold);
  font-size: 11px;
  font-weight: 700;
  color: #f9e8a2;
}

#sporting-plaque-ui .sp-violins-dots {
  display: inline-flex;
  gap: 4px;
  align-items: center;
}

#sporting-plaque-ui .sp-violins-dots i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid rgba(230, 194, 90, 0.5);
  display: inline-block;
}

#sporting-plaque-ui .sp-violins-dots i.is-on {
  background: var(--sp-gold);
  box-shadow: 0 0 8px var(--sp-gold);
}

/* Memories wall */
#sporting-plaque-ui .sp-mem-form {
  margin-bottom: 12px;
}

#sporting-plaque-ui .sp-mem-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 7px;
}

#sporting-plaque-ui .sp-mem-list {
  display: grid;
  gap: 8px;
}

#sporting-plaque-ui .sp-mem-item {
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(74, 222, 128, 0.22);
}

#sporting-plaque-ui .sp-mem-meta {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11.5px;
  margin-bottom: 4px;
}

#sporting-plaque-ui .sp-mem-meta strong {
  color: #f9e8a2;
}

#sporting-plaque-ui .sp-mem-meta span {
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(0, 168, 89, 0.24);
  font-size: 10px;
  color: #a7f3d0;
}

#sporting-plaque-ui .sp-mem-del {
  margin-left: auto;
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.55);
  cursor: pointer;
  font-size: 12px;
}

#sporting-plaque-ui .sp-mem-item p {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.42;
  color: #eef6f1;
}

/* Active legend card */
#sporting-plaque-ui .sp-scan-match em {
  font-style: normal;
  font-size: 11px;
  font-weight: 800;
  color: var(--sp-gold);
  white-space: nowrap;
}

/* Deep-craft enhancements: Sound mute, Junior Mode, Violin Lock, Time Tunnel, Replays, Posters */
#sporting-plaque-ui .sp-icon-pill.is-muted {
  opacity: 0.68;
  border-color: rgba(248, 113, 113, 0.45);
}

#sporting-plaque-ui .sp-fact-modal.is-exact-day {
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.68), 0 0 34px rgba(230, 194, 90, 0.28);
}

#sporting-plaque-ui .sp-fact-dismiss-row {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  margin-top: 10px;
  font-size: 11.5px;
  color: var(--sp-muted);
  cursor: pointer;
}

#sporting-plaque-ui .sp-fact-dismiss-row input {
  accent-color: var(--sp-gold);
  width: 14px;
  height: 14px;
  cursor: pointer;
}

#sporting-plaque-ui .sp-extras-status-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

#sporting-plaque-ui .sp-theme-row {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin: 10px 0 8px;
}

#sporting-plaque-ui .sp-roles-grid {
  display: grid;
  gap: 6px;
  margin-bottom: 8px;
}

#sporting-plaque-ui .sp-role-row {
  display: grid;
  grid-template-columns: 98px 1fr;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
  font-weight: 700;
  color: #f9e8a2;
}

#sporting-plaque-ui .sp-role-select {
  width: 100%;
  padding: 7px 9px;
  border-radius: 10px;
  border: 1px solid rgba(74, 222, 128, 0.35);
  background: rgba(4, 20, 13, 0.9);
  color: #ffffff;
  font-size: 12px;
  outline: none;
}

#sporting-plaque-ui .sp-role-select:focus {
  border-color: var(--sp-gold);
}

#sporting-plaque-ui .sp-junior-rank-line {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  font-size: 11.5px;
  font-weight: 800;
  color: #f9e8a2;
  text-align: center;
}

#sporting-plaque-ui .sp-junior-funfact {
  margin: 0 0 10px;
  padding: 9px 11px;
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(230, 194, 90, 0.18), rgba(0, 168, 89, 0.16));
  border: 1px solid var(--sp-border-gold);
  font-size: 12px;
  line-height: 1.42;
  color: #fef9e7;
}

#sporting-plaque-ui .sp-junior-funfact strong {
  color: #f9e8a2;
}

#sporting-plaque-ui .sp-moment-modal {
  width: min(100%, 500px);
}

#sporting-plaque-ui .sp-moment-canvas {
  width: 100%;
  height: auto;
  border-radius: 14px;
  border: 1px solid rgba(74, 222, 128, 0.36);
  background: #03130c;
  display: block;
}

#sporting-plaque-ui .sp-moment-scrub-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 9px;
  font-size: 11px;
  font-weight: 700;
  color: var(--sp-muted);
  font-variant-numeric: tabular-nums;
}

#sporting-plaque-ui .sp-tunnel-wrap {
  margin-bottom: 9px;
  padding: 7px 10px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.11);
}

#sporting-plaque-ui .sp-tunnel-wrap .sp-tunnel-row {
  margin: 0;
  padding: 0;
  border: none;
  background: transparent;
}

#sporting-plaque-ui .sp-tunnel-caption {
  margin: 5px 0 0;
  font-size: 10.5px;
  line-height: 1.35;
  color: #f3e8c0;
  text-align: center;
}

#sporting-plaque-ui .sp-violins-wrap {
  margin-bottom: 9px;
}

#sporting-plaque-ui .sp-violins-wrap .sp-violins-bar {
  margin-bottom: 0;
}

#sporting-plaque-ui .sp-feat-chip.is-locked {
  opacity: 0.85;
  border-style: dashed;
}

#sporting-plaque-ui .sp-violins-lock-panel {
  margin-top: 6px;
  padding: 9px 11px;
  border-radius: 12px;
  background: rgba(16, 12, 6, 0.72);
  border: 1px solid rgba(230, 194, 90, 0.35);
  font-size: 11px;
  line-height: 1.4;
  color: #e6f4ec;
}

#sporting-plaque-ui .sp-violins-lock-panel p {
  margin: 0 0 6px;
  color: #f9e8a2;
  font-weight: 700;
}

#sporting-plaque-ui .sp-violins-missing-item {
  padding: 4px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  color: #cfe4d9;
}

#sporting-plaque-ui .sp-violins-demo-link {
  margin-top: 7px;
  border: 1px dashed rgba(230, 194, 90, 0.55);
  background: rgba(230, 194, 90, 0.1);
  color: #f9e8a2;
  border-radius: 999px;
  padding: 5px 11px;
  font-size: 10.5px;
  font-weight: 700;
  cursor: pointer;
}

@media (max-width: 460px) {
  #sporting-plaque-ui .sp-icon-pill {
    height: 32px;
    min-width: 32px;
    padding: 0 8px;
    font-size: 11px;
  }
  #sporting-plaque-ui #sp-map-top-label {
    display: none;
  }
  #sporting-plaque-ui .sp-top-actions {
    gap: 4px;
  }
}

/* ==== v4 INTUITIVE MUSEUM UX: Calm Nav, Stage Controls, Tabbed Card & Portrait Lightbox ==== */

/* Clean labeled bottom navigation bar (shown when card is closed) */
#sporting-plaque-ui .sp-bottom-nav {
  position: fixed;
  bottom: calc(14px + env(safe-area-inset-bottom));
  left: 50%;
  transform: translateX(-50%);
  width: min(calc(100vw - 24px), 440px);
  z-index: 25;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  padding: 6px;
  border-radius: 22px;
  background: rgba(5, 24, 16, 0.92);
  border: 1px solid rgba(74, 222, 128, 0.34);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.54);
}

#sporting-plaque-ui .sp-bnav-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 8px 4px;
  border-radius: 15px;
  border: none;
  background: transparent;
  color: #cfe8da;
  font-size: 10.5px;
  font-weight: 700;
  cursor: pointer;
  position: relative;
  transition: background 0.16s ease, color 0.16s ease, transform 0.14s ease;
}

#sporting-plaque-ui .sp-bnav-btn:active {
  transform: scale(0.95);
}

#sporting-plaque-ui .sp-bnav-btn .sp-bnav-ico {
  font-size: 17px;
  line-height: 1;
}

#sporting-plaque-ui .sp-bnav-btn.is-primary {
  background: linear-gradient(135deg, #00A859 0%, #007842 100%);
  color: #fff;
  box-shadow: 0 4px 16px rgba(0, 168, 89, 0.42);
}

#sporting-plaque-ui .sp-bnav-badge {
  position: absolute;
  top: 4px;
  right: 8px;
  padding: 1px 5px;
  border-radius: 99px;
  background: rgba(230, 194, 90, 0.24);
  border: 1px solid rgba(230, 194, 90, 0.55);
  color: #f9e8a2;
  font-size: 8.5px;
  font-weight: 800;
  line-height: 1.3;
}

/* Floating Hologram Stage Controls (Ver Foto / Centrar / Fixo ↔ AR) */
#sporting-plaque-ui .sp-stage-controls {
  position: fixed;
  top: calc(64px + env(safe-area-inset-top));
  left: 50%;
  transform: translateX(-50%);
  z-index: 24;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px;
  border-radius: 999px;
  background: rgba(4, 20, 13, 0.84);
  border: 1px solid rgba(230, 194, 90, 0.38);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.42);
  max-width: calc(100vw - 24px);
}

#sporting-plaque-ui .sp-stage-btn {
  padding: 6px 11px;
  border-radius: 999px;
  border: none;
  background: transparent;
  color: #e6f4ec;
  font-size: 11.5px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: background 0.16s ease, color 0.16s ease;
}

#sporting-plaque-ui .sp-stage-btn.is-accent {
  background: rgba(0, 168, 89, 0.32);
  border: 1px solid rgba(74, 222, 128, 0.45);
  color: #fff;
}

#sporting-plaque-ui .sp-stage-btn.is-pinned {
  background: rgba(230, 194, 90, 0.22);
  color: #f9e8a2;
}

#sporting-plaque-ui .sp-stage-btn:active {
  transform: scale(0.95);
}

/* Compact default card on mobile so the FULL hologram stays visible above it! */
#sporting-plaque-ui .sp-card {
  max-height: 41vh;
  padding: 9px 14px 12px;
}

#sporting-plaque-ui .sp-card.is-expanded {
  max-height: 68vh;
}

#sporting-plaque-ui .sp-card-title {
  font-size: 18px;
}

/* Clean 3-tab segmented control inside legend card */
#sporting-plaque-ui .sp-card-tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  padding: 3px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.09);
  margin-bottom: 10px;
}

#sporting-plaque-ui .sp-ctab {
  border: none;
  background: transparent;
  color: #b7d7c7;
  padding: 7px 6px;
  border-radius: 9px;
  font-size: 11.5px;
  font-weight: 800;
  cursor: pointer;
  transition: background 0.16s ease, color 0.16s ease;
}

#sporting-plaque-ui .sp-ctab.active {
  background: var(--sp-green);
  color: #fff;
  box-shadow: 0 2px 10px rgba(0, 168, 89, 0.36);
}

#sporting-plaque-ui .sp-ctab-pane.hidden {
  display: none !important;
}

/* Non-blocking Daily Curiosity Banner */
#sporting-plaque-ui .sp-fact-banner {
  position: fixed;
  left: 50%;
  transform: translateX(-50%);
  top: calc(106px + env(safe-area-inset-top));
  width: min(calc(100vw - 24px), 420px);
  z-index: 27;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 11px;
  border-radius: 16px;
  background: linear-gradient(135deg, rgba(10, 56, 36, 0.94), rgba(5, 24, 16, 0.96));
  border: 1px solid var(--sp-gold);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.52);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  animation: sp-fade-up 0.28s ease;
}

#sporting-plaque-ui .sp-fact-banner-copy {
  flex: 1 1 auto;
  min-width: 0;
}

#sporting-plaque-ui .sp-fact-banner-copy span {
  display: block;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--sp-gold);
}

#sporting-plaque-ui .sp-fact-banner-copy strong {
  display: block;
  font-size: 12.5px;
  line-height: 1.25;
  color: #fff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

#sporting-plaque-ui .sp-fact-banner-open {
  flex: 0 0 auto;
  border: none;
  border-radius: 999px;
  padding: 6px 11px;
  background: var(--sp-gold);
  color: #041910;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
}

#sporting-plaque-ui .sp-fact-banner-close {
  flex: 0 0 auto;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  font-size: 11px;
  cursor: pointer;
  display: grid;
  place-items: center;
}

/* Razor-sharp Museum Portrait Lightbox */
#sporting-plaque-ui .sp-portrait-backdrop {
  background: rgba(2, 10, 7, 0.94);
  padding: 14px;
}

#sporting-plaque-ui .sp-portrait-dialog {
  width: min(100%, 560px);
  max-height: 94vh;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px;
  border-radius: 22px;
  background: #041a11;
  border: 1px solid var(--sp-border-gold);
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.72);
}

#sporting-plaque-ui .sp-portrait-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

#sporting-plaque-ui .sp-portrait-head h3 {
  margin: 2px 0 0;
  font-size: 19px;
  color: #fff;
}

#sporting-plaque-ui .sp-portrait-stage {
  position: relative;
  flex: 1 1 auto;
  min-height: 260px;
  max-height: 58vh;
  border-radius: 16px;
  overflow: auto;
  background: radial-gradient(circle at 50% 40%, #0d452c 0%, #020c08 82%);
  border: 1px solid rgba(74, 222, 128, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
}

#sporting-plaque-ui .sp-portrait-stage img {
  max-width: 100%;
  max-height: 58vh;
  width: auto;
  height: auto;
  object-fit: contain;
  cursor: zoom-in;
  transition: transform 0.22s ease, filter 0.14s linear;
  display: block;
}

#sporting-plaque-ui .sp-portrait-stage.is-zoomed {
  align-items: flex-start;
  justify-content: flex-start;
}

#sporting-plaque-ui .sp-portrait-stage.is-zoomed img {
  max-width: none;
  max-height: none;
  width: 170%;
  cursor: zoom-out;
}

#sporting-plaque-ui .sp-portrait-pill {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(4, 20, 13, 0.84);
  border: 1px solid var(--sp-border-gold);
  color: #f9e8a2;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.05em;
  pointer-events: none;
}

#sporting-plaque-ui .sp-portrait-monogram {
  padding: 28px 18px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

#sporting-plaque-ui .sp-crest-badge.is-xl {
  width: 96px;
  height: 96px;
}

#sporting-plaque-ui .sp-crest-badge.is-xl img {
  width: 72px;
  height: 72px;
}

#sporting-plaque-ui .sp-portrait-monogram strong {
  font-size: 20px;
  color: #fff;
}

#sporting-plaque-ui .sp-portrait-monogram span {
  font-size: 12px;
  font-weight: 700;
  color: var(--sp-green-glow);
}

#sporting-plaque-ui .sp-portrait-monogram small {
  font-size: 11px;
  color: var(--sp-muted);
  max-width: 280px;
}

#sporting-plaque-ui .sp-portrait-controls {
  padding: 8px 10px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

#sporting-plaque-ui .sp-portrait-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

@media (min-width: 960px) {
  #sporting-plaque-ui .sp-card {
    max-height: calc(100vh - 96px);
    padding: 12px 15px 14px;
  }

  #sporting-plaque-ui .sp-stage-controls {
    top: auto;
    bottom: 24px;
    left: calc((100vw - 412px) / 2);
  }

  #sporting-plaque-ui .sp-fact-banner {
    top: auto;
    bottom: 80px;
    left: 24px;
    transform: none;
    width: min(390px, calc(100vw - 460px));
  }

  #sporting-plaque-ui .sp-drag-hint {
    top: auto;
    bottom: 72px;
    left: calc((100vw - 412px) / 2);
  }
}

@media (min-width: 760px) {
  #sporting-plaque-ui .sp-topbar-nav {
    display: inline-flex;
  }
  #sporting-plaque-ui .sp-topbar-prog {
    display: none;
  }
  #sporting-plaque-ui .sp-bottom-nav {
    display: none;
  }
}

@media (max-width: 460px) {
  #sporting-plaque-ui .sp-topbar {
    gap: 5px;
    padding: 4px 6px 4px 5px;
  }
  #sporting-plaque-ui .sp-topbar-prog {
    max-width: 96px;
    padding: 3px 7px;
  }
  #sporting-plaque-ui .sp-top-divider {
    display: none;
  }
  #sporting-plaque-ui .sp-brand-title {
    font-size: 10.5px;
    letter-spacing: 0.04em;
  }
}
`
