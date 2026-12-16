import * as ecs from '@8thwall/ecs'
import { loadLegendsCatalog } from './data/loader'
import { detectInitialLocale, pickText, saveLocale, UI_COPY } from './core/i18n'
import { loadPassport, markLegendDiscovered, recordQuizResult, resetPassport } from './core/passport'
import { analytics, getAnalyticsSummary } from './core/analytics'
import { createVoiceController } from './core/voice'
import { renderLegendTotem } from './ar/totem-renderer'
import { createPedestalController } from './ar/pedestal'
import { initImageTargetBridge } from './ar/image-targets'
import { matchLegendsByText, scanFrameWithOcr } from './ar/plaque-matcher'
import { createScaleTapeController, type ScaleTapeDirection } from './ar/scale-tape'
import { createOrchestraController } from './ar/orchestra'
import { ERA_COMPARISONS, FIVE_VIOLINS_IDS, formatYearsAgoLine, PHYSICAL_COMPARISONS, pickDailyFact, shouldShowDailyFactToday } from './data/trivia'
import { JUNIOR_LEGENDS, loadJuniorMode, saveJuniorMode } from './data/junior'
import { isSoundMuted, playDiscoveryChime, playQuizSuccess, playQuizWrong, playTap, playViolinChord, toggleSoundMuted } from './core/sound'
import { captureCommemorativePhoto, type CapturedPhoto } from './ui/photo-capture'
import { openPortraitViewerModal } from './ui/portrait-viewer'
import { renderRouteMapModal } from './ui/route-map'
import { getMomentButtonLabel, hasAnimatedMoment, openAnimatedMomentModal } from './ui/moments'
import { openDailyFactModal, openExtrasHubModal, openMemoriesModal } from './ui/features'
import { UI_STYLES } from './ui/styles'
import type { AnchorMode, LegendCoords, LegendData, LegendsCatalog, Locale, XRImageTargetPose } from './types'

function computeBearingRad(from: LegendCoords, to: LegendCoords): number {
  const lat1 = (from.lat * Math.PI) / 180
  const lat2 = (to.lat * Math.PI) / 180
  const dLng = ((to.lng - from.lng) * Math.PI) / 180
  const y = Math.sin(dLng) * Math.cos(lat2)
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng)
  return Math.atan2(y, x)
}

function lerpHexColor(a: [number, number, number], b: [number, number, number], t: number): string {
  const clamp = Math.max(0, Math.min(1, t))
  const r = Math.round(a[0] + (b[0] - a[0]) * clamp)
  const g = Math.round(a[1] + (b[1] - a[1]) * clamp)
  const bl = Math.round(a[2] + (b[2] - a[2]) * clamp)
  return `#${[r, g, bl].map(v => v.toString(16).padStart(2, '0')).join('')}`
}

const CREST_IMG = `<span class="sp-crest-badge"><img src="./assets/sporting-crest.svg" alt="Sporting CP" /></span>`

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function isLikelyDesktop(): boolean {
  const ua = navigator.userAgent || ''
  const isMobileUa = /Android|iPhone|iPad|iPod|Mobile/i.test(ua)
  const hasCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false
  return !isMobileUa && !hasCoarsePointer
}

interface ComponentState {
  cleanup: () => void
  tick: (dtSec: number) => void
}

const stateMap = new Map<bigint, ComponentState>()

ecs.registerComponent({
  name: 'plaque-topics',
  schema: {
    figureRoot: ecs.eid,
    photoEntity: ecs.eid,
    // @asset
    imgPeyroteo: ecs.string,
    // @asset
    imgStromp: ecs.string,
    // @asset
    imgCarlosLopes: ecs.string,
  },
  add: (world, component) => {
    const config = component.schemaAttribute.get(component.eid)
    const { figureRoot, photoEntity } = config

    const params = new URLSearchParams(window.location.search)
    const devMode = params.get('dev') === '1'
    const forcedPreview = params.get('mode') === 'preview'

    let locale: Locale = detectInitialLocale()
    let catalog: LegendsCatalog | null = null
    let catalogSource: 'remote-cms' | 'local-json' | 'cache' | 'bundled' = 'bundled'
    let currentLegendId = 'placa-peyroteo'
    let currentTopicIndex = 0
    let anchorMode: AnchorMode = 'none'
    let isPlaced = false
    let isMinimized = false
    let isArCameraActive = false
    let isDisposed = false
    let imageTargetCount = 0
    let activeTexture: any = null
    let activeMaterial: any = null
    let activeAspect = 0.71
    let activeIsCutout = false
    let renderToken = 0
    let toastTimer: number | null = null
    let activePhoto: CapturedPhoto | null = null
    let activeModal: 'none' | 'quiz' | 'passport' | 'map' | 'scan' | 'photo' | 'info' | 'fact' | 'extras' | 'moment' | 'memories' | 'portrait' = 'none'
    let cardTab: 'story' | 'stats' | 'extras' = 'story'
    let isCardExpanded = false
    let viewLocked = true
    let userCoords: LegendCoords | null = null
    let gpsWatchId: number | null = null
    let juniorMode = loadJuniorMode()
    let violinsLockOpen = false
    let tapeDirection: ScaleTapeDirection = 'side'
    let eraBlend = 0
    let eraTimer: number | null = null
    let momentCleanup: (() => void) | null = null
    let elapsedSec = 0
    let lastYawRad = 0
    let previewYawRad = 0
    let previewDragActive = false
    let previewDragLastX = 0
    let hasHiddenLegacyBase = false
    let hasAttachedPedestal = false
    let currentBasePos = { x: 0, y: 0, z: 0 }

    const pedestal = createPedestalController()
    const scaleTape = createScaleTapeController()
    const orchestra = createOrchestraController()
    const voice = createVoiceController()

    if (figureRoot) {
      ecs.Hidden.set(world, figureRoot)
    }

    document.getElementById('sporting-plaque-style')?.remove()
    document.getElementById('sporting-plaque-ui')?.remove()

    const styleEl = document.createElement('style')
    styleEl.id = 'sporting-plaque-style'
    styleEl.textContent = UI_STYLES
    document.head.appendChild(styleEl)

    const uiRoot = document.createElement('div')
    uiRoot.id = 'sporting-plaque-ui'
    document.body.appendChild(uiRoot)

    uiRoot.innerHTML = `
      <header class="sp-topbar">
        <div class="sp-brand-pill">
          ${CREST_IMG}
          <div class="sp-brand-copy">
            <span class="sp-brand-title" id="sp-brand-tag">Museu Sporting AR</span>
            <span class="sp-anchor-status"><i class="sp-status-dot is-idle" id="sp-status-dot"></i><span id="sp-status-label">SLAM</span></span>
          </div>
        </div>
        <div class="sp-topbar-center">
          <nav class="sp-topbar-nav" aria-label="Atalhos">
            <button type="button" class="sp-tnav-btn" id="sp-tnav-map">
              <span aria-hidden="true">⌖</span><span id="sp-tnav-map-lbl">Mapa</span>
            </button>
            <button type="button" class="sp-tnav-btn is-primary" id="sp-tnav-scan">
              <span aria-hidden="true">⌕</span><span id="sp-tnav-scan-lbl">Scan</span>
            </button>
            <button type="button" class="sp-tnav-btn" id="sp-tnav-pass">
              <span aria-hidden="true">★</span><span id="sp-tnav-pass-lbl">Passaporte</span>
              <span class="sp-tnav-count" id="sp-tnav-count">0/25</span>
            </button>
            <button type="button" class="sp-tnav-btn" id="sp-tnav-extras">
              <span aria-hidden="true">✦</span><span id="sp-tnav-extras-lbl">Extras</span>
            </button>
          </nav>
          <button type="button" class="sp-topbar-prog" id="sp-topbar-prog" aria-label="Progresso do Passaporte">
            <span class="sp-tp-meta">★ <strong id="sp-tp-count">0/25</strong></span>
            <span class="sp-tp-track"><i id="sp-tp-fill" style="width:0%"></i></span>
          </button>
        </div>
        <div class="sp-top-actions">
          <span class="sp-top-divider" aria-hidden="true"></span>
          <button type="button" class="sp-icon-pill" id="sp-mute-btn" aria-label="Som">🔊</button>
          <div class="sp-lang-wrap" id="sp-lang-wrap">
            <button type="button" class="sp-icon-pill" id="sp-lang-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="Idioma">
              <span id="sp-lang-label">PT</span>
              <span class="sp-lang-caret" aria-hidden="true">▾</span>
            </button>
            <div class="sp-lang-menu hidden" id="sp-lang-menu" role="listbox" aria-label="Idioma">
              <button type="button" class="sp-lang-option" role="option" data-lang="pt">
                <span class="sp-lang-code"><span class="sp-lang-tag">PT</span>Português</span>
                <span class="sp-lang-check hidden">✓</span>
              </button>
              <button type="button" class="sp-lang-option" role="option" data-lang="en">
                <span class="sp-lang-code"><span class="sp-lang-tag">EN</span>English</span>
                <span class="sp-lang-check hidden">✓</span>
              </button>
              <button type="button" class="sp-lang-option" role="option" data-lang="es">
                <span class="sp-lang-code"><span class="sp-lang-tag">ES</span>Español</span>
                <span class="sp-lang-check hidden">✓</span>
              </button>
            </div>
          </div>
          <button type="button" class="sp-icon-pill" id="sp-info-btn" aria-label="Info">i</button>
        </div>
      </header>

      <!-- Hidden by default so player names stay secret until scanned; add ?dev=1 to show -->
      <nav class="sp-switcher${devMode ? '' : ' hidden'}" id="sp-switcher" aria-label="Lendas"></nav>

      <!-- Clear floating controls over the hologram stage (Ver Foto / Centrar / Fixo ↔ AR) -->
      <div class="sp-stage-controls hidden" id="sp-stage-controls">
        <button type="button" class="sp-stage-btn is-accent" id="sp-stage-photo">🔍 <span id="sp-stage-photo-lbl">Ver Foto</span></button>
        <button type="button" class="sp-stage-btn" id="sp-stage-center">◎ <span id="sp-stage-center-lbl">Centrar</span></button>
        <button type="button" class="sp-stage-btn is-pinned" id="sp-stage-lock">📌 <span id="sp-stage-lock-lbl">Fixo</span></button>
      </div>

      <!-- Non-blocking Daily Curiosity Banner (lets users see the legend immediately!) -->
      <div class="sp-fact-banner hidden" id="sp-fact-banner" role="region" aria-label="Efeméride">
        <span class="sp-crest-badge"><img src="./assets/sporting-crest.svg" alt="Sporting CP" /></span>
        <div class="sp-fact-banner-copy">
          <span id="sp-fb-years"></span>
          <strong id="sp-fb-title"></strong>
        </div>
        <button type="button" class="sp-fact-banner-open" id="sp-fb-open">Ver</button>
        <button type="button" class="sp-fact-banner-close" id="sp-fb-close" aria-label="Fechar">✕</button>
      </div>

      <div class="sp-drag-hint hidden" id="sp-drag-hint"></div>

      <div class="sp-reticle" id="sp-reticle" aria-hidden="true">
        <div class="sp-reticle-corner tl"></div>
        <div class="sp-reticle-corner tr"></div>
        <div class="sp-reticle-corner bl"></div>
        <div class="sp-reticle-corner br"></div>
        <div class="sp-reticle-sweep"></div>
        <div class="sp-reticle-caption">
          <strong id="sp-scan-title"></strong>
          <span id="sp-scan-sub"></span>
        </div>
      </div>

      <!-- Intuitive labeled bottom navigation bar -->
      <nav class="sp-bottom-nav" id="sp-bottom-dock" aria-label="Navegação principal">
        <button type="button" id="sp-map-dock-btn" class="sp-bnav-btn">
          <span class="sp-bnav-ico" aria-hidden="true">⌖</span>
          <span id="sp-map-dock-label">Mapa</span>
        </button>
        <button type="button" id="sp-scan-dock-btn" class="sp-bnav-btn is-primary">
          <span class="sp-bnav-ico" aria-hidden="true">⌕</span>
          <span id="sp-scan-dock-label">Scan</span>
        </button>
        <button type="button" id="sp-passport-btn" class="sp-bnav-btn">
          <span class="sp-bnav-badge" id="sp-passport-count">0/25</span>
          <span class="sp-bnav-ico" aria-hidden="true">★</span>
          <span id="sp-passport-lbl">Passaporte</span>
        </button>
        <button type="button" id="sp-extras-btn" class="sp-bnav-btn">
          <span class="sp-bnav-ico" aria-hidden="true">✦</span>
          <span id="sp-extras-lbl">Extras</span>
        </button>
      </nav>

      <div id="sp-subtitle-bar" class="sp-subtitle-bar hidden" role="status" aria-live="polite">
        <div class="sp-subtitle-meta">
          <span id="sp-subtitle-status"></span>
          <span class="sp-wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        </div>
        <p class="sp-subtitle-text" id="sp-subtitle-text"></p>
        <div class="sp-subtitle-progress"><div id="sp-subtitle-fill"></div></div>
      </div>

      <section id="sp-info-card" class="sp-card hidden" aria-label="Informação da Lenda">
        <div class="sp-card-handle" id="sp-card-handle" role="button" tabindex="0" aria-label="Expandir ou minimizar"></div>
        <div class="sp-card-header">
          <div class="sp-card-title-wrap">
            <span class="sp-card-eyebrow" id="sp-athlete-badge"></span>
            <h2 class="sp-card-title" id="sp-athlete-name"></h2>
            <span class="sp-card-years" id="sp-athlete-years"></span>
          </div>
          <div class="sp-card-ctrl-group">
            <button type="button" id="sp-min-card" class="sp-round-btn" aria-label="Minimizar">−</button>
            <button type="button" id="sp-close-card" class="sp-round-btn" aria-label="Fechar">✕</button>
          </div>
        </div>
        <div class="sp-card-body">
          <div class="sp-action-row">
            <button type="button" class="sp-action-btn is-voice" id="sp-voice-btn">
              <span id="sp-voice-icon">▶</span>
              <span id="sp-voice-label"></span>
            </button>
            <button type="button" class="sp-action-btn" id="sp-quiz-btn">
              <span>◆</span>
              <span id="sp-quiz-label"></span>
            </button>
            <button type="button" class="sp-action-btn" id="sp-photo-btn">
              <span>◉</span>
              <span id="sp-photo-label"></span>
            </button>
          </div>
          <div class="sp-card-tabs" role="tablist" aria-label="Secções">
            <button type="button" class="sp-ctab active" data-ctab="story" id="sp-ctab-story">História</button>
            <button type="button" class="sp-ctab" data-ctab="stats" id="sp-ctab-stats">Números</button>
            <button type="button" class="sp-ctab" data-ctab="extras" id="sp-ctab-extras">Extras</button>
          </div>
          <div class="sp-ctab-pane" id="sp-pane-story">
            <div id="sp-topics-bar" class="sp-topics-bar" role="tablist"></div>
            <p id="sp-topic-content" class="sp-topic-text" role="tabpanel"></p>
            <div id="sp-junior-funfact" class="sp-junior-funfact hidden"></div>
            <blockquote class="sp-quote" id="sp-quote"></blockquote>
            <a class="sp-cta-link" id="sp-cta-link" target="_blank" rel="noopener noreferrer">
              <div>
                <strong id="sp-cta-label"></strong>
                <span id="sp-cta-sub"></span>
              </div>
              <span class="sp-cta-arrow" aria-hidden="true">↗</span>
            </a>
          </div>
          <div class="sp-ctab-pane hidden" id="sp-pane-stats">
            <div class="sp-stats-row" id="sp-stats-row"></div>
            <div class="sp-feature-pills" id="sp-stats-pills"></div>
          </div>
          <div class="sp-ctab-pane hidden" id="sp-pane-extras">
            <div class="sp-violins-wrap hidden" id="sp-violins-wrap">
              <div class="sp-violins-bar" id="sp-violins-bar"></div>
              <div class="sp-violins-lock-panel hidden" id="sp-violins-lock-panel"></div>
            </div>
            <div class="sp-tunnel-wrap hidden" id="sp-tunnel-wrap">
              <div class="sp-tunnel-row" id="sp-tunnel-row">
                <span id="sp-tunnel-left">Arquivo</span>
                <input type="range" min="0" max="100" value="0" class="sp-tunnel-slider" id="sp-tunnel-slider" aria-label="Túnel do Tempo" />
                <span id="sp-tunnel-right">Hoje</span>
              </div>
              <p class="sp-tunnel-caption" id="sp-tunnel-caption"></p>
            </div>
            <div class="sp-feature-pills" id="sp-feature-pills"></div>
          </div>
          <div class="sp-card-footer">
            <button type="button" class="sp-nav-btn" id="sp-prev-btn"></button>
            <div class="sp-dots" id="sp-dots"></div>
            <button type="button" class="sp-nav-btn" id="sp-next-btn"></button>
          </div>
          <p class="sp-inline-credit" id="sp-inline-credit"></p>
        </div>
      </section>

      <div id="sp-modal-root" class="hidden"></div>
      <div id="sp-confetti-layer" class="sp-confetti-layer" aria-hidden="true"></div>
      <div id="sp-toast" class="sp-toast hidden" role="status" aria-live="polite"></div>
    `

    const $ = <T extends HTMLElement>(id: string) => uiRoot.querySelector(`#${id}`) as T
    const brandTagEl = $<HTMLSpanElement>('sp-brand-tag')
    const statusDotEl = $<HTMLElement>('sp-status-dot')
    const statusLabelEl = $<HTMLSpanElement>('sp-status-label')
    const extrasBtn = $<HTMLButtonElement>('sp-extras-btn')
    const extrasLblEl = $<HTMLSpanElement>('sp-extras-lbl')
    const tnavMapBtn = $<HTMLButtonElement>('sp-tnav-map')
    const tnavMapLblEl = $<HTMLSpanElement>('sp-tnav-map-lbl')
    const tnavScanBtn = $<HTMLButtonElement>('sp-tnav-scan')
    const tnavScanLblEl = $<HTMLSpanElement>('sp-tnav-scan-lbl')
    const tnavPassBtn = $<HTMLButtonElement>('sp-tnav-pass')
    const tnavPassLblEl = $<HTMLSpanElement>('sp-tnav-pass-lbl')
    const tnavCountEl = $<HTMLSpanElement>('sp-tnav-count')
    const tnavExtrasBtn = $<HTMLButtonElement>('sp-tnav-extras')
    const tnavExtrasLblEl = $<HTMLSpanElement>('sp-tnav-extras-lbl')
    const topbarProgBtn = $<HTMLButtonElement>('sp-topbar-prog')
    const tpCountEl = $<HTMLElement>('sp-tp-count')
    const tpFillEl = $<HTMLElement>('sp-tp-fill')
    const muteBtn = $<HTMLButtonElement>('sp-mute-btn')
    const passportBtn = $<HTMLButtonElement>('sp-passport-btn')
    const passportLblEl = $<HTMLSpanElement>('sp-passport-lbl')
    const passportCountEl = $<HTMLSpanElement>('sp-passport-count')
    const langWrapEl = $<HTMLDivElement>('sp-lang-wrap')
    const langBtn = $<HTMLButtonElement>('sp-lang-btn')
    const langLabelEl = $<HTMLSpanElement>('sp-lang-label')
    const langMenuEl = $<HTMLDivElement>('sp-lang-menu')
    const langOptions = uiRoot.querySelectorAll<HTMLButtonElement>('.sp-lang-option')
    const infoBtn = $<HTMLButtonElement>('sp-info-btn')
    const switcherEl = $<HTMLElement>('sp-switcher')
    const stageControlsEl = $<HTMLDivElement>('sp-stage-controls')
    const stagePhotoBtn = $<HTMLButtonElement>('sp-stage-photo')
    const stagePhotoLblEl = $<HTMLSpanElement>('sp-stage-photo-lbl')
    const stageCenterBtn = $<HTMLButtonElement>('sp-stage-center')
    const stageCenterLblEl = $<HTMLSpanElement>('sp-stage-center-lbl')
    const stageLockBtn = $<HTMLButtonElement>('sp-stage-lock')
    const stageLockLblEl = $<HTMLSpanElement>('sp-stage-lock-lbl')
    const factBannerEl = $<HTMLDivElement>('sp-fact-banner')
    const fbYearsEl = $<HTMLSpanElement>('sp-fb-years')
    const fbTitleEl = $<HTMLElement>('sp-fb-title')
    const fbOpenBtn = $<HTMLButtonElement>('sp-fb-open')
    const fbCloseBtn = $<HTMLButtonElement>('sp-fb-close')
    const dragHintEl = $<HTMLDivElement>('sp-drag-hint')
    const reticleEl = $<HTMLDivElement>('sp-reticle')
    const scanTitleEl = $<HTMLElement>('sp-scan-title')
    const scanSubEl = $<HTMLElement>('sp-scan-sub')
    const bottomDockEl = $<HTMLElement>('sp-bottom-dock')
    const scanDockBtn = $<HTMLButtonElement>('sp-scan-dock-btn')
    const scanDockLabelEl = $<HTMLSpanElement>('sp-scan-dock-label')
    const mapDockBtn = $<HTMLButtonElement>('sp-map-dock-btn')
    const mapDockLabelEl = $<HTMLSpanElement>('sp-map-dock-label')
    const subtitleBarEl = $<HTMLDivElement>('sp-subtitle-bar')
    const subtitleStatusEl = $<HTMLSpanElement>('sp-subtitle-status')
    const subtitleTextEl = $<HTMLParagraphElement>('sp-subtitle-text')
    const subtitleFillEl = $<HTMLDivElement>('sp-subtitle-fill')
    const cardEl = $<HTMLElement>('sp-info-card')
    const cardHandleEl = $<HTMLDivElement>('sp-card-handle')
    const minCardBtn = $<HTMLButtonElement>('sp-min-card')
    const closeCardBtn = $<HTMLButtonElement>('sp-close-card')
    const athleteBadgeEl = $<HTMLSpanElement>('sp-athlete-badge')
    const athleteNameEl = $<HTMLHeadingElement>('sp-athlete-name')
    const athleteYearsEl = $<HTMLSpanElement>('sp-athlete-years')
    const ctabStoryBtn = $<HTMLButtonElement>('sp-ctab-story')
    const ctabStatsBtn = $<HTMLButtonElement>('sp-ctab-stats')
    const ctabExtrasBtn = $<HTMLButtonElement>('sp-ctab-extras')
    const paneStoryEl = $<HTMLDivElement>('sp-pane-story')
    const paneStatsEl = $<HTMLDivElement>('sp-pane-stats')
    const paneExtrasEl = $<HTMLDivElement>('sp-pane-extras')
    const statsPillsEl = $<HTMLDivElement>('sp-stats-pills')
    const statsRowEl = $<HTMLDivElement>('sp-stats-row')
    const violinsWrapEl = $<HTMLDivElement>('sp-violins-wrap')
    const violinsBarEl = $<HTMLDivElement>('sp-violins-bar')
    const violinsLockPanelEl = $<HTMLDivElement>('sp-violins-lock-panel')
    const tunnelWrapEl = $<HTMLDivElement>('sp-tunnel-wrap')
    const tunnelSliderEl = $<HTMLInputElement>('sp-tunnel-slider')
    const tunnelLeftEl = $<HTMLSpanElement>('sp-tunnel-left')
    const tunnelRightEl = $<HTMLSpanElement>('sp-tunnel-right')
    const tunnelCaptionEl = $<HTMLParagraphElement>('sp-tunnel-caption')
    const featurePillsEl = $<HTMLDivElement>('sp-feature-pills')
    const juniorFunfactEl = $<HTMLDivElement>('sp-junior-funfact')
    const voiceBtn = $<HTMLButtonElement>('sp-voice-btn')
    const voiceIconEl = $<HTMLSpanElement>('sp-voice-icon')
    const voiceLabelEl = $<HTMLSpanElement>('sp-voice-label')
    const quizBtn = $<HTMLButtonElement>('sp-quiz-btn')
    const quizLabelEl = $<HTMLSpanElement>('sp-quiz-label')
    const photoBtn = $<HTMLButtonElement>('sp-photo-btn')
    const photoLabelEl = $<HTMLSpanElement>('sp-photo-label')
    const topicsBarEl = $<HTMLDivElement>('sp-topics-bar')
    const topicContentEl = $<HTMLParagraphElement>('sp-topic-content')
    const quoteEl = $<HTMLElement>('sp-quote')
    const ctaLinkEl = $<HTMLAnchorElement>('sp-cta-link')
    const ctaLabelEl = $<HTMLElement>('sp-cta-label')
    const ctaSubEl = $<HTMLSpanElement>('sp-cta-sub')
    const prevBtn = $<HTMLButtonElement>('sp-prev-btn')
    const nextBtn = $<HTMLButtonElement>('sp-next-btn')
    const dotsEl = $<HTMLDivElement>('sp-dots')
    const inlineCreditEl = $<HTMLParagraphElement>('sp-inline-credit')
    const modalRootEl = $<HTMLDivElement>('sp-modal-root')
    const confettiLayerEl = $<HTMLDivElement>('sp-confetti-layer')
    const toastEl = $<HTMLDivElement>('sp-toast')

    const dismissSplash = () => {
      const splash = document.getElementById('sp-boot-splash')
      if (!splash) return
      splash.classList.add('is-hidden')
      window.setTimeout(() => splash.remove(), 500)
    }

    const showToast = (msg: string) => {
      if (toastTimer !== null) window.clearTimeout(toastTimer)
      toastEl.textContent = msg
      toastEl.classList.remove('hidden')
      toastTimer = window.setTimeout(() => {
        toastEl.classList.add('hidden')
      }, 2800)
    }

    const spawnConfetti = () => {
      const colors = ['#00A859', '#4ade80', '#E6C25A', '#ffffff', '#34d399']
      for (let i = 0; i < 36; i += 1) {
        const piece = document.createElement('i')
        piece.className = 'sp-confetti'
        piece.style.left = `${Math.random() * 100}%`
        piece.style.background = colors[i % colors.length]
        piece.style.animationDelay = `${Math.random() * 0.45}s`
        piece.style.transform = `rotate(${Math.random() * 360}deg)`
        confettiLayerEl.appendChild(piece)
        window.setTimeout(() => piece.remove(), 2600)
      }
    }

    const getLegend = (id: string): LegendData | undefined =>
      catalog?.legends.find(l => l.id === id) || catalog?.legends[0]

    const syncSubtitleOffset = () => {
      if (cardEl.classList.contains('hidden')) {
        uiRoot.style.setProperty('--sp-card-offset', '92px')
      } else {
        const rect = cardEl.getBoundingClientRect()
        const offset = Math.max(96, Math.round(rect.height + 24))
        uiRoot.style.setProperty('--sp-card-offset', `${offset}px`)
      }
    }

    const syncLangMenu = () => {
      langLabelEl.textContent = locale.toUpperCase()
      langOptions.forEach((opt) => {
        const isCurrent = opt.dataset.lang === locale
        opt.classList.toggle('active', isCurrent)
        opt.setAttribute('aria-selected', isCurrent ? 'true' : 'false')
        opt.querySelector('.sp-lang-check')?.classList.toggle('hidden', !isCurrent)
      })
    }

    const setLangMenuOpen = (open: boolean) => {
      langWrapEl.classList.toggle('is-open', open)
      langMenuEl.classList.toggle('hidden', !open)
      langBtn.setAttribute('aria-expanded', open ? 'true' : 'false')
    }

    const syncSoundButton = () => {
      const muted = isSoundMuted()
      muteBtn.textContent = muted ? '🔇' : '🔊'
      muteBtn.classList.toggle('is-muted', muted)
      muteBtn.setAttribute('aria-label', muted ? (locale === 'pt' ? 'Ativar som' : locale === 'es' ? 'Activar sonido' : 'Unmute sound') : (locale === 'pt' ? 'Silenciar som' : locale === 'es' ? 'Silenciar' : 'Mute sound'))
    }

    const applyCardTab = () => {
      ctabStoryBtn.classList.toggle('active', cardTab === 'story')
      ctabStatsBtn.classList.toggle('active', cardTab === 'stats')
      ctabExtrasBtn.classList.toggle('active', cardTab === 'extras')
      paneStoryEl.classList.toggle('hidden', cardTab !== 'story')
      paneStatsEl.classList.toggle('hidden', cardTab !== 'stats')
      paneExtrasEl.classList.toggle('hidden', cardTab !== 'extras')
      window.requestAnimationFrame(syncSubtitleOffset)
    }

    const syncStageControls = () => {
      const hasLegendOpen = isPlaced && !cardEl.classList.contains('hidden')
      stageControlsEl.classList.toggle('hidden', !hasLegendOpen)
      stagePhotoLblEl.textContent = locale === 'pt' ? 'Ver Foto' : locale === 'es' ? 'Ver Foto' : 'Photo'
      stageCenterLblEl.textContent = locale === 'pt' ? 'Centrar' : locale === 'es' ? 'Centrar' : 'Center'
      stageLockLblEl.textContent = viewLocked
        ? (locale === 'pt' ? 'Fixo' : locale === 'es' ? 'Fijo' : 'Steady')
        : (locale === 'pt' ? 'AR Livre' : locale === 'es' ? 'AR Libre' : 'Free AR')
      stageLockBtn.classList.toggle('is-pinned', viewLocked)
      stageLockBtn.firstChild && (stageLockBtn.firstChild.textContent = viewLocked ? '📌 ' : '🌍 ')
    }

    const showDailyFactBanner = () => {
      const fact = pickDailyFact()
      fbYearsEl.textContent = `★ ${formatYearsAgoLine(fact, locale)}`
      fbTitleEl.textContent = pickText(fact.title, locale)
      fbOpenBtn.textContent = locale === 'pt' ? 'Ler' : locale === 'es' ? 'Leer' : 'Read'
      factBannerEl.classList.remove('hidden')
    }

    const updateTopChrome = () => {
      const t = UI_COPY[locale]
      const passport = loadPassport()
      const total = catalog?.legends.length || 25
      const foundCount = passport.discovered.length
      const pct = Math.min(100, Math.round((foundCount / Math.max(1, total)) * 100))
      const passLbl = locale === 'pt' ? 'Passaporte' : locale === 'es' ? 'Pasaporte' : 'Passport'
      brandTagEl.textContent = juniorMode ? `🦁 ${t.brandTag}` : t.brandTag
      syncSoundButton()
      syncLangMenu()
      passportCountEl.textContent = `${foundCount}/${total}`
      passportLblEl.textContent = passLbl
      extrasLblEl.textContent = 'Extras'
      tnavMapLblEl.textContent = t.mapBtn
      tnavScanLblEl.textContent = t.scanBtn
      tnavPassLblEl.textContent = passLbl
      tnavCountEl.textContent = `${foundCount}/${total}`
      tnavExtrasLblEl.textContent = 'Extras'
      tpCountEl.textContent = `${foundCount}/${total}`
      tpFillEl.style.width = `${pct}%`
      ctabStoryBtn.textContent = locale === 'pt' ? 'História' : locale === 'es' ? 'Historia' : 'Story'
      ctabStatsBtn.textContent = locale === 'pt' ? 'Números' : locale === 'es' ? 'Cifras' : 'Stats'
      ctabExtrasBtn.textContent = 'Extras'
      scanTitleEl.textContent = t.scanHintTitle
      scanSubEl.textContent = t.scanHintSub
      dragHintEl.textContent = t.previewDragHint
      scanDockLabelEl.textContent = t.scanBtn
      mapDockLabelEl.textContent = t.mapBtn
      syncStageControls()

      if (anchorMode === 'image-target-slam' && !viewLocked) {
        statusDotEl.classList.remove('is-idle')
        statusLabelEl.textContent = locale === 'pt' ? 'AR na placa' : locale === 'es' ? 'AR en placa' : 'Plaque AR'
      } else if (isPlaced && viewLocked) {
        statusDotEl.classList.remove('is-idle')
        statusLabelEl.textContent = locale === 'pt' ? 'Estável' : locale === 'es' ? 'Estable' : 'Steady'
      } else if (anchorMode === 'manual-slam') {
        statusDotEl.classList.remove('is-idle')
        statusLabelEl.textContent = locale === 'pt' ? 'AR Livre' : locale === 'es' ? 'AR Libre' : 'Free AR'
      } else {
        statusDotEl.classList.add('is-idle')
        statusLabelEl.textContent = locale === 'pt' ? 'Pronto' : locale === 'es' ? 'Listo' : 'Ready'
      }
    }

    const renderDevSwitcher = () => {
      if (!devMode || !catalog) return
      const passport = loadPassport()
      switcherEl.innerHTML = ''
      catalog.legends.forEach((legend) => {
        const btn = document.createElement('button')
        btn.type = 'button'
        btn.className = legend.id === currentLegendId ? 'sp-switch-btn active' : 'sp-switch-btn'
        const discovered = passport.discovered.includes(legend.id)
        const solved = passport.quizzesSolved.includes(legend.id)
        btn.innerHTML = `${escapeHtml(legend.shortName)}${solved ? ' <span class="sp-switch-check">★</span>' : discovered ? ' <span class="sp-switch-check">✓</span>' : ''}`
        btn.addEventListener('click', () => {
          if (!isPlaced) placeLegend(anchorMode === 'preview-3d' ? 'preview-3d' : 'manual-slam')
          openLegend(legend.id)
        })
        switcherEl.appendChild(btn)
      })
    }

    const disposeTotemTexture = () => {
      if (activeTexture) {
        try { activeTexture.dispose() } catch { /* ignore */ }
        activeTexture = null
      }
      if (activeMaterial) {
        try { activeMaterial.dispose() } catch { /* ignore */ }
        activeMaterial = null
      }
    }

    const hideLegacyBaseCylinder = () => {
      if (hasHiddenLegacyBase || !figureRoot) return
      try {
        for (const child of world.getChildren(figureRoot)) {
          if (child === photoEntity) continue
          ecs.Hidden.set(world, child)
          hasHiddenLegacyBase = true
        }
      } catch {
        // Ignore if children not enumerated yet
      }
    }

    const ensurePedestalAttached = () => {
      if (hasAttachedPedestal || !figureRoot || !window.THREE) return
      const rootObj = world.three?.entityToObject?.get(figureRoot)
      if (!rootObj) return
      hideLegacyBaseCylinder()
      pedestal.attach(rootObj, window.THREE)
      world.three?.notifyChanged?.(rootObj)
      hasAttachedPedestal = true
    }

    const applyTotemToEntity = async (legend: LegendData) => {
      const token = ++renderToken
      const hasRealPhoto = Boolean(legend.imageUrl && legend.portraitMode !== 'monogram')
      pedestal.setAccentColor(hasRealPhoto ? lerpHexColor([212, 175, 55], [0, 224, 122], eraBlend) : legend.accentColor)
      const rendered = await renderLegendTotem(legend, locale, legend.imageUrl, eraBlend)
      if (isDisposed || token !== renderToken || !photoEntity) return

      activeAspect = rendered.aspect
      activeIsCutout = rendered.isCutout
      const targetHeight = activeIsCutout ? 1.56 : 1.48
      const targetWidth = targetHeight * activeAspect
      ecs.Scale.set(world, photoEntity, { x: targetWidth, y: targetHeight, z: 1 })
      ecs.Position.set(world, photoEntity, {
        x: 0,
        y: activeIsCutout ? targetHeight * 0.5 + 0.02 : targetHeight * 0.5 + 0.1,
        z: 0,
      })

      const three = window.THREE
      const getPhotoMesh = () => {
        const obj = world.three?.entityToObject?.get(photoEntity)
        if (!obj) return null
        if (obj.isMesh) return obj
        let found: any = null
        if (typeof obj.traverse === 'function') {
          obj.traverse((node: any) => {
            if (!found && node.isMesh) found = node
          })
        }
        return found
      }

      let targetMesh = getPhotoMesh()
      if (!targetMesh && three) {
        await new Promise<void>(resolve => window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve())))
        if (isDisposed || token !== renderToken) return
        targetMesh = getPhotoMesh()
      }

      if (three && targetMesh) {
        disposeTotemTexture()
        const texture = new three.CanvasTexture(rendered.canvas)
        texture.colorSpace = three.SRGBColorSpace || 'srgb'
        texture.anisotropy = Math.min(8, world.three?.renderer?.capabilities?.getMaxAnisotropy?.() || 4)
        texture.needsUpdate = true
        const mat = new three.MeshBasicMaterial({
          map: texture,
          transparent: true,
          opacity: 1,
          side: three.DoubleSide,
          depthWrite: !activeIsCutout,
        })
        targetMesh.material = mat
        targetMesh.renderOrder = 4
        world.three?.notifyChanged?.(targetMesh)
        activeTexture = texture
        activeMaterial = mat
        return
      }

      if (legend.imageUrl) {
        ecs.UnlitMaterial.set(world, photoEntity, {
          r: 255,
          g: 255,
          b: 255,
          textureSrc: legend.imageUrl,
          opacity: 1,
          side: 'double',
          forceTransparent: true,
        })
      }
    }

    const computeYawToCamera = (posX: number, posZ: number): number => {
      const camEid = world.camera.getActiveEid()
      if (!camEid) return 0
      const camMat = ecs.math.mat4.i()
      world.getWorldTransform(camEid, camMat)
      const camPos = ecs.math.vec3.zero()
      camMat.decomposeT(camPos)
      return Math.atan2(camPos.x - posX, camPos.z - posZ)
    }

    const applyRootRotation = (yaw: number) => {
      if (!figureRoot) return
      lastYawRad = yaw
      ecs.Quaternion.set(world, figureRoot, {
        x: 0,
        y: Math.sin(yaw / 2),
        z: 0,
        w: Math.cos(yaw / 2),
      })
    }

    const computeSteadyPose = () => {
      const vw = window.innerWidth || 390
      const vh = window.innerHeight || 844
      const aspect = vw / Math.max(1, vh)
      const isDesktop = vw >= 960
      const dist = isDesktop ? 2.75 : aspect < 0.72 ? 3.2 : 2.65
      // Lift slightly on portrait phones so the FULL monument sits cleanly above the compact card!
      const liftY = isDesktop ? 0 : isMinimized ? 0.08 : 0.34
      // Shift left of viewport center on desktop so it sits neatly beside the right-docked card
      const sideOffset = isDesktop ? -0.44 : 0

      const camEid = world.camera.getActiveEid()
      if (!camEid) {
        return { pos: { x: sideOffset, y: liftY, z: 0 }, yaw: 0, camPos: { x: 0, y: 1.5, z: 3.65 } }
      }
      const camMat = ecs.math.mat4.i()
      world.getWorldTransform(camEid, camMat)
      const camPos = ecs.math.vec3.zero()
      const camQuat = ecs.math.quat.zero()
      camMat.decomposeT(camPos)
      camMat.decomposeR(camQuat)
      const { x: qx, y: qy, z: qz, w: qw } = camQuat
      const fx = -2 * (qx * qz + qw * qy)
      const fz = -1 + 2 * (qx * qx + qy * qy)
      const len = Math.hypot(fx, fz)
      const dirX = len > 0.001 ? fx / len : 0
      const dirZ = len > 0.001 ? fz / len : -1
      // Right vector (forward x up(0,1,0)) = (-dirZ, 0, dirX)
      const rightX = -dirZ
      const rightZ = dirX
      const pos = {
        x: camPos.x + dirX * dist + rightX * sideOffset,
        y: anchorMode === 'preview-3d' ? liftY : Math.max(-0.1, camPos.y - 1.25 + liftY),
        z: camPos.z + dirZ * dist + rightZ * sideOffset,
      }
      return {
        pos,
        yaw: Math.atan2(camPos.x - pos.x, camPos.z - pos.z),
        camPos: { x: camPos.x, y: camPos.y, z: camPos.z },
      }
    }

    const recenterNow = () => {
      if (!figureRoot) return
      const pose = computeSteadyPose()
      currentBasePos = pose.pos
      ecs.Position.set(world, figureRoot, currentBasePos)
      previewYawRad = pose.yaw
      applyRootRotation(pose.yaw)
    }

    const placeLegend = (mode: AnchorMode, targetPose?: XRImageTargetPose) => {
      if (!figureRoot) return
      anchorMode = mode

      if (mode === 'preview-3d') {
        document.body.classList.add('sp-preview-mode')
        viewLocked = true
        recenterNow()
        dragHintEl.classList.remove('hidden')
      } else if (mode === 'image-target-slam' && targetPose) {
        document.body.classList.remove('sp-preview-mode')
        viewLocked = false
        currentBasePos = { x: targetPose.position.x, y: targetPose.position.y, z: targetPose.position.z }
        ecs.Position.set(world, figureRoot, currentBasePos)
        applyRootRotation(computeYawToCamera(currentBasePos.x, currentBasePos.z))
        dragHintEl.classList.add('hidden')
      } else {
        document.body.classList.remove('sp-preview-mode')
        viewLocked = true
        recenterNow()
        dragHintEl.classList.add('hidden')
      }

      ecs.Hidden.remove(world, figureRoot)
      isPlaced = true
      reticleEl.classList.add('hidden')
      bottomDockEl.classList.add('hidden')
      ensurePedestalAttached()
      pedestal.triggerEntrance()
      updateTopChrome()
    }

    const stopVoiceUi = () => {
      voice.stop()
      pedestal.setVoiceActive(false)
      cardEl.classList.remove('is-speaking')
      voiceBtn.classList.remove('playing')
      voiceIconEl.textContent = '▶'
      voiceLabelEl.textContent = UI_COPY[locale].listenLegend
      subtitleBarEl.classList.add('hidden')
      subtitleFillEl.style.width = '0%'
    }

    const renderCardContent = (legend: LegendData) => {
      const t = UI_COPY[locale]
      const passport = loadPassport()
      const solved = passport.quizzesSolved.includes(legend.id)
      const navPool = devMode
        ? catalog?.legends || []
        : (catalog?.legends || []).filter(l => passport.discovered.includes(l.id))

      athleteBadgeEl.textContent = `${pickText(legend.badge, locale)} · ${pickText(legend.locationZone, locale)}`
      athleteNameEl.textContent = legend.name
      athleteYearsEl.textContent = pickText(legend.yearsLabel, locale)

      statsRowEl.innerHTML = legend.stats
        .slice(0, 3)
        .map(s => `<div class="sp-stat-box"><strong>${escapeHtml(s.value)}</strong><span>${escapeHtml(pickText(s.label, locale))}</span></div>`)
        .join('')

      // Cinco Violinos reunion tracker, real 5/5 Orchestra lock & optional GPS compass arrow
      const isViolin = (FIVE_VIOLINS_IDS as readonly string[]).includes(legend.id)
      if (isViolin) {
        const missingIds = FIVE_VIOLINS_IDS.filter(id => !passport.discovered.includes(id))
        const reunited = FIVE_VIOLINS_IDS.length - missingIds.length
        const isUnlocked = reunited >= 5
        const dots = FIVE_VIOLINS_IDS.map(id => `<i class="${passport.discovered.includes(id) ? 'is-on' : ''}"></i>`).join('')
        violinsWrapEl.classList.remove('hidden')
        violinsBarEl.innerHTML = `
          <span>♪ Cinco Violinos: ${reunited}/5</span>
          <span class="sp-violins-dots">${dots}</span>
          <button type="button" class="sp-feat-chip${orchestra.isActive() ? ' active' : ''}${!isUnlocked && !orchestra.isActive() ? ' is-locked' : ''}" id="sp-orchestra-btn">
            ${orchestra.isActive() ? '■' : isUnlocked ? '♪' : '🔒'} ${locale === 'pt' ? 'Orquestra' : locale === 'es' ? 'Orquesta' : 'Orchestra'}
          </button>
        `

        // Show 3D GPS compass arrow pointing to next undiscovered Violin when GPS is active
        if (!isUnlocked && userCoords && figureRoot && window.THREE && catalog) {
          const rootObj = world.three?.entityToObject?.get(figureRoot)
          const nextViolin = catalog.legends.find(l => missingIds.includes(l.id as any))
          if (rootObj && nextViolin) {
            const bearing = computeBearingRad(userCoords, nextViolin.coords)
            const nextLabel = locale === 'pt' ? `Próximo: ${pickText(nextViolin.locationZone, locale)}` : locale === 'es' ? `Siguiente: ${pickText(nextViolin.locationZone, locale)}` : `Next: ${pickText(nextViolin.locationZone, locale)}`
            orchestra.showCompass(rootObj, window.THREE, bearing, nextLabel)
            world.three?.notifyChanged?.(rootObj)
          }
        } else {
          orchestra.hideCompass()
        }

        const startOrchestra = (isDemo = false) => {
          if (figureRoot && window.THREE) {
            const rootObj = world.three?.entityToObject?.get(figureRoot)
            if (rootObj) {
              orchestra.start(rootObj, window.THREE)
              world.three?.notifyChanged?.(rootObj)
              playViolinChord()
              spawnConfetti()
              showToast(isDemo ? '♪ Demo: Cinco Violinos em Orquestra!' : '♪ Os Cinco Violinos reunidos em Orquestra!')
            }
          }
        }

        violinsBarEl.querySelector('#sp-orchestra-btn')?.addEventListener('click', () => {
          if (orchestra.isActive()) {
            playTap()
            orchestra.stop()
          } else if (isUnlocked) {
            violinsLockOpen = false
            startOrchestra(false)
          } else {
            playTap()
            violinsLockOpen = !violinsLockOpen
          }
          renderCardContent(legend)
        })

        if (violinsLockOpen && !isUnlocked && catalog) {
          const headMsg = locale === 'pt'
            ? `Descobre os restantes ${missingIds.length} Violinos para libertar a Orquestra 3D!`
            : locale === 'es'
              ? `¡Descubre los ${missingIds.length} Violines restantes para activar la Orquesta 3D!`
              : `Discover the remaining ${missingIds.length} Violins to unlock the 3D Orchestra!`
          const demoBtnLbl = locale === 'pt' ? '♪ Pré-visualizar demo (protótipo)' : locale === 'es' ? '♪ Ver demo (prototipo)' : '♪ Preview demo (prototype)'
          const itemsHtml = missingIds.map((mid) => {
            const leg = catalog!.legends.find(l => l.id === mid)
            if (!leg) return ''
            const clueTxt = juniorMode && JUNIOR_LEGENDS[mid] ? pickText(JUNIOR_LEGENDS[mid].clue, locale) : pickText(leg.clue, locale)
            return `<div class="sp-violins-missing-item"><strong>? ${escapeHtml(pickText(leg.locationZone, locale))}:</strong> ${escapeHtml(clueTxt)}</div>`
          }).join('')
          violinsLockPanelEl.classList.remove('hidden')
          violinsLockPanelEl.innerHTML = `
            <p>${escapeHtml(headMsg)}</p>
            ${itemsHtml}
            <button type="button" class="sp-violins-demo-link" id="sp-orchestra-demo-btn">${escapeHtml(demoBtnLbl)}</button>
          `
          violinsLockPanelEl.querySelector('#sp-orchestra-demo-btn')?.addEventListener('click', () => {
            violinsLockOpen = false
            startOrchestra(true)
            renderCardContent(legend)
          })
        } else {
          violinsLockPanelEl.classList.add('hidden')
        }
      } else {
        violinsWrapEl.classList.add('hidden')
        violinsLockPanelEl.classList.add('hidden')
        orchestra.hideCompass()
      }

      // Time Tunnel slider + era comparison caption (real-photo legends)
      if (legend.imageUrl && legend.portraitMode !== 'monogram') {
        tunnelWrapEl.classList.remove('hidden')
        tunnelLeftEl.textContent = locale === 'pt' ? 'Arquivo' : locale === 'es' ? 'Archivo' : 'Archive'
        tunnelRightEl.textContent = locale === 'pt' ? 'Hoje' : locale === 'es' ? 'Hoy' : 'Today'
        tunnelSliderEl.value = String(Math.round(eraBlend * 100))
        const eraNote = ERA_COMPARISONS[legend.id]
        tunnelCaptionEl.textContent = eraNote ? pickText(eraNote, locale) : ''
        tunnelCaptionEl.classList.toggle('hidden', !eraNote)
      } else {
        tunnelWrapEl.classList.add('hidden')
      }

      // Contextual feature pills: Stats tab gets Replay & AR Measure; Extras tab gets Portrait View & Memories
      statsPillsEl.innerHTML = ''
      featurePillsEl.innerHTML = ''
      if (hasAnimatedMoment(legend.id)) {
        const b = document.createElement('button')
        b.type = 'button'
        b.className = 'sp-feat-chip'
        b.textContent = `▶ ${getMomentButtonLabel(legend.id, locale)}`
        b.addEventListener('click', () => {
          playTap()
          momentCleanup?.()
          activeModal = 'moment'
          momentCleanup = openAnimatedMomentModal(modalRootEl, legend.id, legend.name, locale, closeModal, syncSoundButton)
        })
        statsPillsEl.appendChild(b)
      }
      const physComp = PHYSICAL_COMPARISONS.find(c => c.legendId === legend.id)
      if (physComp) {
        const b = document.createElement('button')
        b.type = 'button'
        b.className = scaleTape.isVisible() ? 'sp-feat-chip active' : 'sp-feat-chip'
        b.textContent = scaleTape.isVisible()
          ? `✕ ${physComp.meters} m`
          : `↔ ${locale === 'pt' ? 'Medir' : locale === 'es' ? 'Medir' : 'Measure'} ${physComp.meters} m`
        b.addEventListener('click', () => {
          playTap()
          if (scaleTape.isVisible()) {
            scaleTape.hide()
          } else if (figureRoot && window.THREE) {
            const rootObj = world.three?.entityToObject?.get(figureRoot)
            if (rootObj) {
              scaleTape.show(rootObj, window.THREE, physComp, locale, tapeDirection)
              world.three?.notifyChanged?.(rootObj)
              showToast(pickText(physComp.headline, locale))
            }
          }
          renderCardContent(legend)
        })
        statsPillsEl.appendChild(b)

        if (scaleTape.isVisible()) {
          const dirBtn = document.createElement('button')
          dirBtn.type = 'button'
          dirBtn.className = 'sp-feat-chip'
          dirBtn.textContent = tapeDirection === 'side'
            ? (locale === 'pt' ? '↕ Frente' : locale === 'es' ? '↕ Frente' : '↕ Forward')
            : (locale === 'pt' ? '↔ Lado' : locale === 'es' ? '↔ Lado' : '↔ Side')
          dirBtn.addEventListener('click', () => {
            playTap()
            tapeDirection = tapeDirection === 'side' ? 'forward' : 'side'
            if (figureRoot && window.THREE) {
              const rootObj = world.three?.entityToObject?.get(figureRoot)
              if (rootObj) {
                scaleTape.show(rootObj, window.THREE, physComp, locale, tapeDirection)
                world.three?.notifyChanged?.(rootObj)
              }
            }
            renderCardContent(legend)
          })
          statsPillsEl.appendChild(dirBtn)
        }
      }

      const portraitBtn = document.createElement('button')
      portraitBtn.type = 'button'
      portraitBtn.className = 'sp-feat-chip'
      portraitBtn.textContent = `🔍 ${locale === 'pt' ? 'Ver Foto Nítida' : locale === 'es' ? 'Ver Foto Nítida' : 'Crisp Photo'}`
      portraitBtn.addEventListener('click', () => {
        playTap()
        openPortraitModal()
      })
      featurePillsEl.appendChild(portraitBtn)

      const memBtn = document.createElement('button')
      memBtn.type = 'button'
      memBtn.className = 'sp-feat-chip'
      memBtn.textContent = `❝ ${locale === 'pt' ? 'Memórias' : locale === 'es' ? 'Memorias' : 'Memories'}`
      memBtn.addEventListener('click', () => {
        playTap()
        activeModal = 'memories'
        openMemoriesModal(modalRootEl, legend, locale, closeModal)
      })
      featurePillsEl.appendChild(memBtn)

      applyCardTab()

      voiceLabelEl.textContent = voice.isPlaying() ? t.stopListening : t.listenLegend
      quizBtn.classList.toggle('is-solved', solved)
      quizLabelEl.textContent = solved ? t.quizSolved : t.quizBtn
      photoLabelEl.textContent = t.photoBtn
      minCardBtn.textContent = isMinimized ? '+' : '−'
      minCardBtn.setAttribute('aria-label', isMinimized ? t.expand : t.minimize)
      closeCardBtn.setAttribute('aria-label', t.close)

      const junior = juniorMode ? JUNIOR_LEGENDS[legend.id] : undefined
      if (junior) {
        topicsBarEl.classList.add('hidden')
        topicContentEl.textContent = pickText(junior.shortStory, locale)
        const knewTitle = locale === 'pt' ? '🦁 Sabias que…?' : locale === 'es' ? '🦁 ¿Sabías que…?' : '🦁 Did you know…?'
        juniorFunfactEl.innerHTML = `<strong>${escapeHtml(knewTitle)}</strong> ${escapeHtml(pickText(junior.funFact, locale))}`
        juniorFunfactEl.classList.remove('hidden')
      } else {
        topicsBarEl.classList.remove('hidden')
        juniorFunfactEl.classList.add('hidden')
        topicsBarEl.innerHTML = ''
        const clampedIdx = Math.min(currentTopicIndex, Math.max(0, legend.topics.length - 1))
        currentTopicIndex = clampedIdx
        legend.topics.forEach((topic, idx) => {
          const chip = document.createElement('button')
          chip.type = 'button'
          chip.role = 'tab'
          chip.setAttribute('aria-selected', idx === clampedIdx ? 'true' : 'false')
          chip.className = idx === clampedIdx ? 'sp-topic-chip active' : 'sp-topic-chip'
          chip.textContent = pickText(topic.title, locale)
          chip.addEventListener('click', () => {
            playTap()
            currentTopicIndex = idx
            topicsBarEl.querySelectorAll('.sp-topic-chip').forEach((el, i) => {
              el.classList.toggle('active', i === idx)
              el.setAttribute('aria-selected', i === idx ? 'true' : 'false')
            })
            topicContentEl.style.opacity = '0.25'
            window.setTimeout(() => {
              topicContentEl.textContent = pickText(topic.text, locale)
              topicContentEl.style.opacity = '1'
              syncSubtitleOffset()
            }, 90)
            analytics.track('topic_viewed', legend.id, topic.id)
          })
          topicsBarEl.appendChild(chip)
        })
        topicContentEl.textContent = pickText(legend.topics[clampedIdx].text, locale)
      }

      quoteEl.innerHTML = `“${escapeHtml(pickText(legend.quote.text, locale))}”<small>${escapeHtml(pickText(legend.quote.context, locale))}</small>`

      ctaLinkEl.href = legend.cta.url
      ctaLabelEl.textContent = pickText(legend.cta.label, locale)
      ctaSubEl.textContent = pickText(legend.cta.sublabel, locale)

      // Hide spoiler prev/next when only 1 legend is discovered; open Map otherwise
      const showPrevNext = navPool.length >= 2
      prevBtn.textContent = showPrevNext ? `‹ ${t.prevLegend}` : `⌖ ${t.mapBtn}`
      nextBtn.textContent = showPrevNext ? `${t.nextLegend} ›` : `⌕ ${t.scanBtn}`

      const dotLimit = Math.min(8, navPool.length)
      dotsEl.innerHTML = navPool
        .slice(0, dotLimit)
        .map(l => `<span class="sp-dot${l.id === legend.id ? ' active' : ''}"></span>`)
        .join('')

      const creditLink = legend.photoLicenseUrl
        ? ` · <a href="${escapeHtml(legend.photoLicenseUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t.sourceWord)}</a>`
        : ''
      inlineCreditEl.innerHTML = `${escapeHtml(legend.photoCredit)}${creditLink}`

      cardEl.classList.toggle('is-minimized', isMinimized)
      cardEl.classList.toggle('is-expanded', isCardExpanded && !isMinimized)
      cardEl.classList.remove('hidden')
      bottomDockEl.classList.add('hidden')
      syncStageControls()
      window.requestAnimationFrame(syncSubtitleOffset)
    }

    const openLegend = (legendId: string, skipDiscoveryAnim = false) => {
      const legend = getLegend(legendId)
      if (!legend || !catalog) return

      if (legend.id !== currentLegendId) {
        stopVoiceUi()
        scaleTape.hide()
        orchestra.stop()
        orchestra.hideCompass()
        violinsLockOpen = false
        currentTopicIndex = 0
      }

      currentLegendId = legend.id
      if (!skipDiscoveryAnim) pedestal.triggerEntrance()
      applyTotemToEntity(legend)
      renderCardContent(legend)
      renderDevSwitcher()

      const prevViolinCount = FIVE_VIOLINS_IDS.filter(id => loadPassport().discovered.includes(id)).length
      const { isNewDiscovery, justCompleted, state: nextPassport } = markLegendDiscovered(legend.id, catalog.legends.length)
      const nextViolinCount = FIVE_VIOLINS_IDS.filter(id => nextPassport.discovered.includes(id)).length
      updateTopChrome()
      analytics.track('plaque_opened', legend.id)

      if (prevViolinCount < 5 && nextViolinCount === 5) {
        playViolinChord()
        spawnConfetti()
        showToast('♪ Os Cinco Violinos reunidos! Orquestra 3D desbloqueada!')
      } else if (justCompleted) {
        playDiscoveryChime()
        spawnConfetti()
        showToast(UI_COPY[locale].passportRewardTitle)
      } else if (isNewDiscovery && !skipDiscoveryAnim) {
        playDiscoveryChime()
        spawnConfetti()
        showToast(`★ ${legend.name} · ${UI_COPY[locale].passportUnlocked}!`)
      }
    }

    const stepLegend = (delta: number) => {
      if (!catalog) return
      const passport = loadPassport()
      const pool = devMode ? catalog.legends : catalog.legends.filter(l => passport.discovered.includes(l.id))
      if (pool.length < 2) {
        if (delta < 0) openMapModal()
        else openScannerModal()
        return
      }
      const idx = pool.findIndex(l => l.id === currentLegendId)
      const nextIdx = (idx + delta + pool.length) % pool.length
      if (!isPlaced) placeLegend(anchorMode === 'preview-3d' ? 'preview-3d' : 'manual-slam')
      openLegend(pool[nextIdx].id)
    }

    const closeModal = () => {
      momentCleanup?.()
      momentCleanup = null
      activeModal = 'none'
      modalRootEl.classList.add('hidden')
      modalRootEl.innerHTML = ''
      if (activePhoto) {
        URL.revokeObjectURL(activePhoto.url)
        activePhoto = null
      }
    }

    const openPortraitModal = () => {
      const legend = getLegend(currentLegendId)
      if (!legend || !catalog) return
      const passport = loadPassport()
      const pool = devMode ? catalog.legends : catalog.legends.filter(l => passport.discovered.includes(l.id))
      activeModal = 'portrait'
      openPortraitViewerModal({
        container: modalRootEl,
        legend,
        locale,
        eraBlend,
        canNavigate: pool.length >= 2,
        onEraChange: (next) => {
          eraBlend = next
          tunnelSliderEl.value = String(Math.round(eraBlend * 100))
          pedestal.setAccentColor(lerpHexColor([212, 175, 55], [0, 224, 122], eraBlend))
          if (eraTimer !== null) window.clearTimeout(eraTimer)
          eraTimer = window.setTimeout(() => {
            const active = getLegend(currentLegendId)
            if (active && isPlaced) applyTotemToEntity(active)
          }, 60)
        },
        onStepLegend: (delta) => {
          stepLegend(delta)
          openPortraitModal()
        },
        onClose: closeModal,
      })
    }

    const openDailyFact = () => {
      factBannerEl.classList.add('hidden')
      activeModal = 'fact'
      openDailyFactModal(
        modalRootEl,
        locale,
        undefined,
        (legendId) => {
          closeModal()
          if (!isPlaced) placeLegend(isArCameraActive ? 'manual-slam' : 'preview-3d')
          openLegend(legendId)
        },
        closeModal
      )
    }

    const openExtrasModal = () => {
      if (!catalog) return
      activeModal = 'extras'
      openExtrasHubModal({
        container: modalRootEl,
        legends: catalog.legends,
        passport: loadPassport(),
        locale,
        juniorMode,
        onToggleJunior: () => {
          juniorMode = !juniorMode
          saveJuniorMode(juniorMode)
          playTap()
          updateTopChrome()
          const activeLegend = getLegend(currentLegendId)
          if (activeLegend && !cardEl.classList.contains('hidden')) renderCardContent(activeLegend)
          showToast(juniorMode ? '🦁 Modo Júnior ativado!' : 'Modo Júnior desativado')
        },
        onSoundChange: syncSoundButton,
        onOpenDailyFact: openDailyFact,
        onOpenLegend: (id) => {
          if (!isPlaced) placeLegend(isArCameraActive ? 'manual-slam' : 'preview-3d')
          openLegend(id)
        },
        onClose: closeModal,
      })
    }

    const toggleGps = () => {
      if (gpsWatchId !== null) {
        navigator.geolocation?.clearWatch(gpsWatchId)
        gpsWatchId = null
        userCoords = null
        if (activeModal === 'map') openMapModal()
        return
      }
      if (!navigator.geolocation) {
        showToast(UI_COPY[locale].mapGpsError)
        return
      }
      gpsWatchId = navigator.geolocation.watchPosition(
        (pos) => {
          userCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude }
          if (activeModal === 'map') openMapModal()
          else if (isPlaced && !cardEl.classList.contains('hidden')) {
            const activeLegend = getLegend(currentLegendId)
            if (activeLegend && (FIVE_VIOLINS_IDS as readonly string[]).includes(activeLegend.id)) {
              renderCardContent(activeLegend)
            }
          }
        },
        () => {
          gpsWatchId = null
          showToast(UI_COPY[locale].mapGpsError)
        },
        { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
      )
    }

    const openMapModal = () => {
      if (!catalog) return
      activeModal = 'map'
      analytics.track('map_opened')
      renderRouteMapModal({
        container: modalRootEl,
        legends: catalog.legends,
        passport: loadPassport(),
        locale,
        userCoords,
        gpsActive: gpsWatchId !== null,
        juniorMode,
        onToggleGps: toggleGps,
        onOpenLegend: (id) => {
          closeModal()
          if (!isPlaced) placeLegend(isArCameraActive ? 'manual-slam' : 'preview-3d')
          openLegend(id)
        },
        onRequestScan: (hint) => {
          openScannerModal(hint)
        },
        onClose: closeModal,
      })
    }

    const openScannerModal = (hintLegend?: LegendData) => {
      if (!catalog) return
      const t = UI_COPY[locale]
      activeModal = 'scan'
      modalRootEl.classList.remove('hidden')

      const hintClue = hintLegend
        ? juniorMode && JUNIOR_LEGENDS[hintLegend.id]
          ? pickText(JUNIOR_LEGENDS[hintLegend.id].clue, locale)
          : pickText(hintLegend.clue, locale)
        : ''
      const clueBanner = hintLegend
        ? `<div class="sp-scan-status"><strong>${juniorMode ? '🦁 ' : ''}${escapeHtml(t.mapHintLabel)}:</strong> ${escapeHtml(hintClue)}</div>`
        : ''

      modalRootEl.innerHTML = `
        <div class="sp-modal-backdrop" id="sp-modal-bg">
          <div class="sp-modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(t.scanTitle)}">
            <div class="sp-modal-head">
              <div>
                <h3>${escapeHtml(t.scanTitle)}</h3>
                <p>${escapeHtml(t.scanSubtitle)}</p>
              </div>
              <button type="button" class="sp-round-btn" id="sp-modal-close" aria-label="${escapeHtml(t.close)}">✕</button>
            </div>
            ${clueBanner}
            <button type="button" class="sp-btn-primary" id="sp-ocr-run" style="width:100%; margin-top:10px;">
              ⌕ ${escapeHtml(t.scanOcrBtn)}
            </button>
            <input type="text" class="sp-scan-input" id="sp-scan-input" placeholder="${escapeHtml(t.scanInputPlaceholder)}" autocomplete="off" />
            <div class="sp-quick-chips">
              ${t.scanQuickTags.map(tag => `<button type="button" class="sp-quick-chip" data-tag="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`).join('')}
            </div>
            <div class="sp-scan-status hidden" id="sp-scan-status"></div>
            <div class="sp-scan-results" id="sp-scan-results"></div>
          </div>
        </div>
      `

      const inputEl = modalRootEl.querySelector('#sp-scan-input') as HTMLInputElement
      const statusEl = modalRootEl.querySelector('#sp-scan-status') as HTMLDivElement
      const resultsEl = modalRootEl.querySelector('#sp-scan-results') as HTMLDivElement
      const ocrBtn = modalRootEl.querySelector('#sp-ocr-run') as HTMLButtonElement

      const revealMatches = (raw: string, source: 'ocr' | 'typed') => {
        const matches = matchLegendsByText(raw, catalog!.legends).slice(0, 5)
        resultsEl.innerHTML = ''
        if (!raw.trim()) return

        if (matches.length === 0) {
          resultsEl.innerHTML = `<div class="sp-scan-status">${escapeHtml(source === 'ocr' ? `${t.scanOcrNoMatch} "${raw}"` : t.scanNoResults)}</div>`
          return
        }

        const passport = loadPassport()
        matches.forEach(({ legend }) => {
          const found = passport.discovered.includes(legend.id)
          const btn = document.createElement('button')
          btn.type = 'button'
          btn.className = 'sp-scan-match'
          const clueLine = juniorMode && JUNIOR_LEGENDS[legend.id]
            ? pickText(JUNIOR_LEGENDS[legend.id].clue, locale)
            : pickText(legend.clue, locale)
          btn.innerHTML = `
            <div>
              <strong>${escapeHtml(found ? legend.name : pickText(legend.locationZone, locale))}</strong>
              <span>${escapeHtml(found ? `${legend.era} · ${pickText(legend.discipline, locale)}` : clueLine)}</span>
            </div>
            <em>${escapeHtml(found ? t.mapOpenLegend : t.scanUnlockAction)} →</em>
          `
          btn.addEventListener('click', () => {
            if (source === 'ocr') analytics.track('ocr_matched', legend.id, raw.slice(0, 40))
            closeModal()
            if (!isPlaced) placeLegend(isArCameraActive ? 'manual-slam' : 'preview-3d')
            openLegend(legend.id)
          })
          resultsEl.appendChild(btn)
        })
      }

      inputEl.addEventListener('input', () => revealMatches(inputEl.value, 'typed'))
      inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const first = resultsEl.querySelector<HTMLButtonElement>('.sp-scan-match')
          first?.click()
        }
      })

      modalRootEl.querySelectorAll<HTMLButtonElement>('.sp-quick-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          inputEl.value = chip.dataset.tag || ''
          revealMatches(inputEl.value, 'typed')
        })
      })

      ocrBtn.addEventListener('click', async () => {
        statusEl.classList.remove('hidden')
        statusEl.textContent = t.scanOcrRunning
        const out = await scanFrameWithOcr(catalog!.legends, world)
        if (!out.supported) {
          statusEl.textContent = t.scanOcrUnsupported
          inputEl.focus()
          return
        }
        if (!out.rawText) {
          statusEl.textContent = t.scanOcrNoText
          return
        }
        inputEl.value = out.rawText.slice(0, 60)
        statusEl.textContent = `"${out.rawText.slice(0, 60)}"`
        revealMatches(out.rawText, 'ocr')
      })

      modalRootEl.querySelector('#sp-modal-close')?.addEventListener('click', closeModal)
      modalRootEl.querySelector('#sp-modal-bg')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeModal()
      })
    }

    const openQuizModal = () => {
      const legend = getLegend(currentLegendId)
      if (!legend || !catalog) return
      const t = UI_COPY[locale]
      activeModal = 'quiz'
      modalRootEl.classList.remove('hidden')

      const activeQuiz = juniorMode && JUNIOR_LEGENDS[legend.id] ? JUNIOR_LEGENDS[legend.id].quiz : legend.quiz
      const optionsHtml = activeQuiz.options[locale]
        .map((opt, idx) => `<button type="button" class="sp-quiz-opt" data-idx="${idx}">${escapeHtml(opt)}</button>`)
        .join('')

      modalRootEl.innerHTML = `
        <div class="sp-modal-backdrop" id="sp-modal-bg">
          <div class="sp-modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(t.quizTitle)}">
            <div class="sp-modal-head">
              <div>
                <h3>${juniorMode ? '🦁 ' : ''}${escapeHtml(t.quizTitle)}</h3>
                <p>${escapeHtml(legend.name)}</p>
              </div>
              <button type="button" class="sp-round-btn" id="sp-modal-close" aria-label="${escapeHtml(t.close)}">✕</button>
            </div>
            <p class="sp-quiz-q">${escapeHtml(pickText(activeQuiz.question, locale))}</p>
            <div class="sp-quiz-options">${optionsHtml}</div>
            <div class="sp-quiz-feedback hidden" id="sp-quiz-fb"></div>
          </div>
        </div>
      `

      modalRootEl.querySelector('#sp-modal-close')?.addEventListener('click', closeModal)
      modalRootEl.querySelector('#sp-modal-bg')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeModal()
      })

      const fb = modalRootEl.querySelector('#sp-quiz-fb') as HTMLDivElement
      modalRootEl.querySelectorAll<HTMLButtonElement>('.sp-quiz-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          const chosen = Number(btn.dataset.idx)
          const correct = chosen === activeQuiz.correctIndex
          btn.classList.toggle('is-correct', correct)
          btn.classList.toggle('is-wrong', !correct)
          fb.classList.remove('hidden')
          fb.classList.toggle('is-error', !correct)

          if (correct) {
            const { newlySolved, allSolved } = recordQuizResult(legend.id, true, catalog!.legends.length)
            fb.textContent = `${juniorMode ? '⭐ ' : ''}${t.quizCorrectBadge} ${pickText(activeQuiz.explanation, locale)}`
            playQuizSuccess()
            analytics.track('quiz_answered', legend.id, 'correct')
            if (newlySolved || allSolved) spawnConfetti()
            updateTopChrome()
            renderDevSwitcher()
            renderCardContent(legend)
            modalRootEl.querySelectorAll<HTMLButtonElement>('.sp-quiz-opt').forEach((b) => { b.disabled = true })
          } else {
            recordQuizResult(legend.id, false, catalog!.legends.length)
            fb.textContent = t.quizWrongTry
            playQuizWrong()
            analytics.track('quiz_answered', legend.id, 'wrong')
          }
        })
      })
    }

    const openPassportModal = () => {
      if (!catalog) return
      const t = UI_COPY[locale]
      const passport = loadPassport()
      const total = catalog.legends.length
      const pct = Math.round((passport.discovered.length / Math.max(1, total)) * 100)
      const allFound = passport.discovered.length >= total
      activeModal = 'passport'
      analytics.track('passport_opened')
      modalRootEl.classList.remove('hidden')

      // Never spoil undiscovered names — show mystery label + zone clue!
      const rowsHtml = catalog.legends
        .map((legend) => {
          const found = passport.discovered.includes(legend.id)
          const solved = passport.quizzesSolved.includes(legend.id)
          const badge = solved ? '★ Quiz ✓' : found ? t.passportUnlocked : t.passportLocked
          const clueLine = juniorMode && JUNIOR_LEGENDS[legend.id]
            ? pickText(JUNIOR_LEGENDS[legend.id].clue, locale)
            : pickText(legend.clue, locale)
          return `
            <div class="sp-stamp-row${found ? ' is-discovered' : ''}" data-legend="${escapeHtml(legend.id)}" data-found="${found ? '1' : '0'}">
              <div>
                <strong>${found ? escapeHtml(legend.name) : `${juniorMode ? '🦁 ' : '? '}${escapeHtml(t.passportMysteryName)}`}</strong>
                <span>${escapeHtml(found ? `${pickText(legend.locationZone, locale)} · ${legend.era}` : clueLine)}</span>
              </div>
              <span class="sp-stamp-badge${found ? ' is-ok' : ''}">${escapeHtml(badge)}</span>
            </div>
          `
        })
        .join('')

      const rewardHtml = allFound
        ? `
          <div class="sp-reward-box">
            <strong>★ ${escapeHtml(t.passportRewardTitle)}</strong>
            <p>${escapeHtml(t.passportRewardDesc)}</p>
            <span class="sp-reward-code">${escapeHtml(t.passportRewardDemoTag)}</span>
          </div>
        `
        : ''

      modalRootEl.innerHTML = `
        <div class="sp-modal-backdrop" id="sp-modal-bg">
          <div class="sp-modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(t.passportTitle)}">
            <div class="sp-modal-head">
              <div>
                <h3>${escapeHtml(t.passportTitle)}</h3>
                <p>${passport.discovered.length}/${total} ${escapeHtml(t.passportProgress)}</p>
              </div>
              <button type="button" class="sp-round-btn" id="sp-modal-close" aria-label="${escapeHtml(t.close)}">✕</button>
            </div>
            <div class="sp-passport-bar"><div style="width:${pct}%"></div></div>
            <div class="sp-passport-grid">${rowsHtml}</div>
            ${rewardHtml}
          </div>
        </div>
      `

      modalRootEl.querySelector('#sp-modal-close')?.addEventListener('click', closeModal)
      modalRootEl.querySelector('#sp-modal-bg')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeModal()
      })
      modalRootEl.querySelectorAll<HTMLElement>('.sp-stamp-row').forEach((row) => {
        row.addEventListener('click', () => {
          const id = row.dataset.legend
          const found = row.dataset.found === '1'
          if (!id) return
          if (found) {
            closeModal()
            if (!isPlaced) placeLegend(isArCameraActive ? 'manual-slam' : 'preview-3d')
            openLegend(id)
          } else {
            const leg = getLegend(id)
            openScannerModal(leg)
          }
        })
      })
    }

    const handleCapturePhoto = async () => {
      const legend = getLegend(currentLegendId)
      if (!legend) return
      const t = UI_COPY[locale]
      try {
        if (!isPlaced) placeLegend(isArCameraActive ? 'manual-slam' : 'preview-3d')
        const captured = await captureCommemorativePhoto(world, legend, locale, t.photoFrameSub, isArCameraActive)
        activePhoto = captured
        activeModal = 'photo'
        analytics.track('photo_captured', legend.id)
        modalRootEl.classList.remove('hidden')

        const canShareFile = (() => {
          try {
            const file = new File([captured.blob], captured.filename, { type: 'image/png' })
            return typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })
          } catch {
            return false
          }
        })()

        modalRootEl.innerHTML = `
          <div class="sp-modal-backdrop" id="sp-modal-bg">
            <div class="sp-modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(t.photoTitle)}">
              <div class="sp-modal-head">
                <div>
                  <h3>${escapeHtml(t.photoTitle)}</h3>
                  <p>${escapeHtml(legend.name)} · ${escapeHtml(legend.era)}</p>
                </div>
                <button type="button" class="sp-round-btn" id="sp-modal-close" aria-label="${escapeHtml(t.close)}">✕</button>
              </div>
              <img class="sp-photo-preview" src="${captured.url}" alt="${escapeHtml(legend.name)}" />
              <div class="sp-modal-actions">
                ${canShareFile ? `<button type="button" class="sp-btn-primary" id="sp-share-photo">${escapeHtml(t.photoShare)}</button>` : ''}
                <button type="button" class="${canShareFile ? 'sp-btn-secondary' : 'sp-btn-primary'}" id="sp-save-photo">${escapeHtml(t.photoSave)}</button>
                <button type="button" class="sp-btn-secondary" id="sp-back-ar">${escapeHtml(t.photoBack)}</button>
              </div>
            </div>
          </div>
        `

        modalRootEl.querySelector('#sp-modal-close')?.addEventListener('click', closeModal)
        modalRootEl.querySelector('#sp-back-ar')?.addEventListener('click', closeModal)
        modalRootEl.querySelector('#sp-modal-bg')?.addEventListener('click', (e) => {
          if (e.target === e.currentTarget) closeModal()
        })
        modalRootEl.querySelector('#sp-save-photo')?.addEventListener('click', () => {
          const a = document.createElement('a')
          a.href = captured.url
          a.download = captured.filename
          a.click()
        })
        modalRootEl.querySelector('#sp-share-photo')?.addEventListener('click', async () => {
          try {
            const file = new File([captured.blob], captured.filename, { type: 'image/png' })
            await navigator.share({
              files: [file],
              title: `${legend.name} · Museu Sporting AR`,
              text: pickText(legend.quote.text, locale),
            })
            analytics.track('photo_shared', legend.id)
          } catch {
            // user cancelled
          }
        })
      } catch {
        showToast('Erro ao capturar fotografia.')
      }
    }

    const openInfoModal = () => {
      if (!catalog) return
      const t = UI_COPY[locale]
      analytics.flushDwell()
      const summary = getAnalyticsSummary()
      activeModal = 'info'
      modalRootEl.classList.remove('hidden')

      const totalViews = Object.values(summary.legendViews).reduce((a, b) => a + b, 0)
      const sourceLabel =
        catalogSource === 'remote-cms'
          ? t.sourceRemote
          : catalogSource === 'local-json'
            ? t.sourceLocal
            : catalogSource === 'cache'
              ? t.sourceCache
              : t.sourceBundled

      const passport = loadPassport()
      const creditsHtml = catalog.legends
        .filter(l => devMode || passport.discovered.includes(l.id) || l.imageUrl)
        .slice(0, 18)
        .map((l) => {
          const link = l.photoLicenseUrl
            ? ` (<a href="${escapeHtml(l.photoLicenseUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t.sourceWord)}</a>)`
            : ''
          const nameLabel = passport.discovered.includes(l.id) ? l.shortName : 'Arquivo'
          return `<div class="sp-credit-line"><strong>${escapeHtml(nameLabel)}:</strong> ${escapeHtml(l.photoCredit)}${link}</div>`
        })
        .join('')

      modalRootEl.innerHTML = `
        <div class="sp-modal-backdrop" id="sp-modal-bg">
          <div class="sp-modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(t.infoTitle)}">
            <div class="sp-modal-head">
              <div>
                <h3>${escapeHtml(t.infoTitle)}</h3>
                <p>${escapeHtml(pickText(catalog.venue, locale))}</p>
              </div>
              <button type="button" class="sp-round-btn" id="sp-modal-close" aria-label="${escapeHtml(t.close)}">✕</button>
            </div>
            <div class="sp-info-section">
              <h4>${escapeHtml(t.infoAnalyticsLabel)}</h4>
              <div class="sp-metrics-grid">
                <div class="sp-metric-cell"><strong>${totalViews}</strong><span>${escapeHtml(t.statViews)}</span></div>
                <div class="sp-metric-cell"><strong>${summary.voicePlays}</strong><span>${escapeHtml(t.statVoice)}</span></div>
                <div class="sp-metric-cell"><strong>${summary.quizzesSolved}</strong><span>${escapeHtml(t.statQuizzes)}</span></div>
                <div class="sp-metric-cell"><strong>${summary.photosCaptured}</strong><span>${escapeHtml(t.statPhotos)}</span></div>
                <div class="sp-metric-cell"><strong>${summary.ctaClicks}</strong><span>${escapeHtml(t.statCta)}</span></div>
                <div class="sp-metric-cell"><strong>${summary.totalEvents}</strong><span>Total eventos</span></div>
              </div>
            </div>
            <div class="sp-info-section">
              <h4>${escapeHtml(t.infoCmsLabel)}</h4>
              <div class="sp-credit-line">${escapeHtml(sourceLabel)} · v${escapeHtml(catalog.version)} · <strong>${catalog.legends.length}</strong> placas/figuras</div>
              <div class="sp-credit-line">Image Targets ativos: <strong>${imageTargetCount}</strong></div>
            </div>
            <div class="sp-info-section">
              <h4>${escapeHtml(t.infoCreditsLabel)}</h4>
              ${creditsHtml}
            </div>
            <div class="sp-modal-actions">
              <button type="button" class="sp-btn-primary" id="sp-share-url">${escapeHtml(t.infoShareLabel)}</button>
              <button type="button" class="sp-btn-secondary" id="sp-reset-all">${escapeHtml(t.infoResetLabel)}</button>
            </div>
          </div>
        </div>
      `

      modalRootEl.querySelector('#sp-modal-close')?.addEventListener('click', closeModal)
      modalRootEl.querySelector('#sp-modal-bg')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeModal()
      })
      modalRootEl.querySelector('#sp-share-url')?.addEventListener('click', async () => {
        const shareUrl = window.location.href
        if (navigator.share) {
          try {
            await navigator.share({ title: 'Museu Sporting AR', url: shareUrl })
            return
          } catch {
            // fallback
          }
        }
        try {
          await navigator.clipboard.writeText(shareUrl)
          showToast(t.linkCopied)
        } catch {
          showToast(shareUrl)
        }
      })
      modalRootEl.querySelector('#sp-reset-all')?.addEventListener('click', () => {
        resetPassport()
        analytics.reset()
        orchestra.stop()
        orchestra.hideCompass()
        violinsLockOpen = false
        updateTopChrome()
        renderDevSwitcher()
        showToast(t.infoResetDone)
        closeModal()
      })
    }

    // Wire events
    extrasBtn.addEventListener('click', () => { playTap(); openExtrasModal() })
    muteBtn.addEventListener('click', () => {
      const muted = toggleSoundMuted()
      syncSoundButton()
      showToast(muted ? (locale === 'pt' ? '🔇 Som silenciado' : locale === 'es' ? '🔇 Sonido silenciado' : '🔇 Sound muted') : (locale === 'pt' ? '🔊 Som ativado' : locale === 'es' ? '🔊 Sonido activado' : '🔊 Sound on'))
    })
    stagePhotoBtn.addEventListener('click', () => { playTap(); openPortraitModal() })
    stageCenterBtn.addEventListener('click', () => {
      playTap()
      recenterNow()
      showToast(locale === 'pt' ? '◎ Lenda centrada' : locale === 'es' ? '◎ Leyenda centrada' : '◎ Legend centered')
    })
    stageLockBtn.addEventListener('click', () => {
      playTap()
      viewLocked = !viewLocked
      if (viewLocked) recenterNow()
      updateTopChrome()
      showToast(viewLocked
        ? (locale === 'pt' ? '📌 Modo estável — não foge do ecrã' : locale === 'es' ? '📌 Modo estable activo' : '📌 Steady view — stays framed')
        : (locale === 'pt' ? '🌍 AR livre — anda à volta da placa' : locale === 'es' ? '🌍 AR libre activo' : '🌍 Free AR — walk around the plaque'))
    })
    fbOpenBtn.addEventListener('click', () => { playTap(); openDailyFact() })
    fbCloseBtn.addEventListener('click', () => { playTap(); factBannerEl.classList.add('hidden') })
    ctabStoryBtn.addEventListener('click', () => { playTap(); cardTab = 'story'; applyCardTab() })
    ctabStatsBtn.addEventListener('click', () => { playTap(); cardTab = 'stats'; applyCardTab() })
    ctabExtrasBtn.addEventListener('click', () => { playTap(); cardTab = 'extras'; applyCardTab() })
    tunnelSliderEl.addEventListener('input', () => {
      eraBlend = Number(tunnelSliderEl.value) / 100
      pedestal.setAccentColor(lerpHexColor([212, 175, 55], [0, 224, 122], eraBlend))
      if (eraTimer !== null) window.clearTimeout(eraTimer)
      eraTimer = window.setTimeout(() => {
        const legend = getLegend(currentLegendId)
        if (legend && isPlaced) applyTotemToEntity(legend)
      }, 45)
    })
    mapDockBtn.addEventListener('click', () => { playTap(); openMapModal() })
    scanDockBtn.addEventListener('click', () => { playTap(); openScannerModal() })
    passportBtn.addEventListener('click', () => { playTap(); openPassportModal() })
    tnavMapBtn.addEventListener('click', () => { playTap(); openMapModal() })
    tnavScanBtn.addEventListener('click', () => { playTap(); openScannerModal() })
    tnavPassBtn.addEventListener('click', () => { playTap(); openPassportModal() })
    tnavExtrasBtn.addEventListener('click', () => { playTap(); openExtrasModal() })
    topbarProgBtn.addEventListener('click', () => { playTap(); openPassportModal() })
    infoBtn.addEventListener('click', () => { playTap(); openInfoModal() })
    photoBtn.addEventListener('click', handleCapturePhoto)
    quizBtn.addEventListener('click', openQuizModal)
    ctaLinkEl.addEventListener('click', () => analytics.track('cta_clicked', currentLegendId))
    prevBtn.addEventListener('click', () => stepLegend(-1))
    nextBtn.addEventListener('click', () => stepLegend(1))

    const toggleMinimize = () => {
      isMinimized = !isMinimized
      if (isMinimized) isCardExpanded = false
      if (isPlaced && viewLocked) recenterNow()
      const legend = getLegend(currentLegendId)
      if (legend) renderCardContent(legend)
    }

    minCardBtn.addEventListener('click', toggleMinimize)
    cardHandleEl.addEventListener('click', () => {
      if (isMinimized) {
        isMinimized = false
        isCardExpanded = false
      } else {
        isCardExpanded = !isCardExpanded
      }
      if (isPlaced && viewLocked) recenterNow()
      const legend = getLegend(currentLegendId)
      if (legend) renderCardContent(legend)
    })
    cardHandleEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        toggleMinimize()
      }
    })

    closeCardBtn.addEventListener('click', () => {
      stopVoiceUi()
      cardEl.classList.add('hidden')
      bottomDockEl.classList.remove('hidden')
      if (isArCameraActive) reticleEl.classList.remove('hidden')
      updateTopChrome()
      syncSubtitleOffset()
    })

    voiceBtn.addEventListener('click', () => {
      const legend = getLegend(currentLegendId)
      if (!legend) return
      const t = UI_COPY[locale]
      if (voice.isPlaying()) {
        stopVoiceUi()
        return
      }
      pedestal.setVoiceActive(true)
      cardEl.classList.add('is-speaking')
      voiceBtn.classList.add('playing')
      voiceIconEl.textContent = '■'
      voiceLabelEl.textContent = t.stopListening
      subtitleStatusEl.textContent = t.voiceActive
      subtitleBarEl.classList.remove('hidden')
      syncSubtitleOffset()
      analytics.track('voice_played', legend.id)

      voice.play(pickText(legend.voiceScript, locale), locale, legend.audioUrl, {
        onCaption: (caption, progress) => {
          subtitleTextEl.textContent = caption
          subtitleFillEl.style.width = `${Math.round(progress * 100)}%`
        },
        onFallbackMode: () => {
          subtitleStatusEl.textContent = t.voiceNoSpeech
        },
        onEnd: (completed) => {
          pedestal.setVoiceActive(false)
          cardEl.classList.remove('is-speaking')
          voiceBtn.classList.remove('playing')
          voiceIconEl.textContent = '▶'
          voiceLabelEl.textContent = UI_COPY[locale].listenLegend
          subtitleBarEl.classList.add('hidden')
          if (completed) analytics.track('voice_completed', legend.id)
        },
      })
    })

    const selectLocale = (nextLocale: Locale) => {
      setLangMenuOpen(false)
      if (nextLocale === locale) return
      locale = nextLocale
      saveLocale(locale)
      playTap()
      analytics.track('language_changed', currentLegendId, locale)
      if (voice.isPlaying()) stopVoiceUi()
      updateTopChrome()
      renderDevSwitcher()
      const legend = getLegend(currentLegendId)
      if (legend && !cardEl.classList.contains('hidden')) {
        renderCardContent(legend)
        if (isPlaced) applyTotemToEntity(legend)
      }
      if (activeModal === 'passport') openPassportModal()
      if (activeModal === 'map') openMapModal()
      if (activeModal === 'info') openInfoModal()
      if (activeModal === 'fact') openDailyFact()
      if (activeModal === 'extras') openExtrasModal()
      if (activeModal === 'portrait') openPortraitModal()
      if (!factBannerEl.classList.contains('hidden')) showDailyFactBanner()
    }

    langBtn.addEventListener('click', (e) => {
      e.stopPropagation()
      const isClosed = langMenuEl.classList.contains('hidden')
      setLangMenuOpen(isClosed)
    })

    langOptions.forEach((opt) => {
      opt.addEventListener('click', (e) => {
        e.stopPropagation()
        const chosen = opt.dataset.lang as Locale
        if (chosen === 'pt' || chosen === 'en' || chosen === 'es') {
          selectLocale(chosen)
        }
      })
    })

    const onDocClickCloseLang = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target?.closest('#sp-lang-wrap')) {
        setLangMenuOpen(false)
      }
    }
    document.addEventListener('click', onDocClickCloseLang)

    // Swipe left/right on card header to cycle discovered legends
    let swipeStartX = 0
    let swipeActive = false
    const onCardTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return
      swipeStartX = e.touches[0].clientX
      swipeActive = true
    }
    const onCardTouchEnd = (e: TouchEvent) => {
      if (!swipeActive || e.changedTouches.length !== 1) return
      swipeActive = false
      const dx = e.changedTouches[0].clientX - swipeStartX
      if (Math.abs(dx) >= 64) {
        stepLegend(dx < 0 ? 1 : -1)
      }
    }
    const cardHeaderEl = cardEl.querySelector('.sp-card-header') as HTMLElement | null
    cardHeaderEl?.addEventListener('touchstart', onCardTouchStart, { passive: true })
    cardHeaderEl?.addEventListener('touchend', onCardTouchEnd, { passive: true })

    // Keyboard shortcuts (Escape, ArrowLeft/Right, M for Map, S for Scan)
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')
      if (e.key === 'Escape') {
        if (!langMenuEl.classList.contains('hidden')) setLangMenuOpen(false)
        else if (activeModal !== 'none') closeModal()
        return
      }
      if (typing || activeModal !== 'none') return
      if (e.key === 'ArrowRight') stepLegend(1)
      else if (e.key === 'ArrowLeft') stepLegend(-1)
      else if (e.key.toLowerCase() === 'm') openMapModal()
      else if (e.key.toLowerCase() === 's') openScannerModal()
    }
    window.addEventListener('keydown', onKeyDown)

    const onPointerDown = (e: PointerEvent) => {
      if (anchorMode !== 'preview-3d') return
      const target = e.target as HTMLElement | null
      if (target?.closest('#sporting-plaque-ui')) return
      previewDragActive = true
      previewDragLastX = e.clientX
    }
    const onPointerMove = (e: PointerEvent) => {
      if (!previewDragActive || anchorMode !== 'preview-3d') return
      const dx = e.clientX - previewDragLastX
      previewDragLastX = e.clientX
      previewYawRad += dx * 0.0085
      applyRootRotation(previewYawRad)
    }
    const onPointerUp = () => { previewDragActive = false }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)

    const onVisibilityChange = () => { if (document.hidden) analytics.flushDwell() }
    const onBeforeUnload = () => analytics.flushDwell()
    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('beforeunload', onBeforeUnload)

    const onRealityReady = () => {
      if (forcedPreview) return
      isArCameraActive = true
      if (anchorMode === 'preview-3d') {
        document.body.classList.remove('sp-preview-mode')
        dragHintEl.classList.add('hidden')
      }
    }
    world.events.addListener(world.events.globalId, 'realityready', onRealityReady)

    const imageTargetBridge = initImageTargetBridge(world, (legendId, pose) => {
      if (isDisposed) return
      analytics.track('target_found', legendId, pose.name)
      const switchedLegend = legendId !== currentLegendId
      if (anchorMode !== 'image-target-slam' || switchedLegend) {
        placeLegend('image-target-slam', pose)
        openLegend(legendId)
      }
    })
    imageTargetBridge.ready.then((count) => {
      imageTargetCount = count
      if (!isDisposed) updateTopChrome()
    })

    // Boot catalog & dynamic discovery mode
    loadLegendsCatalog().then(({ catalog: loaded, source }) => {
      if (isDisposed) return
      catalog = loaded
      catalogSource = source
      const requestedId = params.get('legend')
      const matched = loaded.legends.find(l => l.id === requestedId)
      currentLegendId = matched ? matched.id : loaded.defaultLegendId

      analytics.track('session_start', currentLegendId, source)
      renderDevSwitcher()
      updateTopChrome()

      if (matched) {
        // Explicit deep-link (?legend=...) opens straight into that legend
        window.setTimeout(() => {
          if (isDisposed) return
          placeLegend(isArCameraActive ? 'manual-slam' : 'preview-3d')
          openLegend(matched.id)
          dismissSplash()
        }, 280)
      } else if (forcedPreview || isLikelyDesktop()) {
        // Desktop / preview: show featured monument cleanly + Daily Historical Curiosity card
        window.setTimeout(() => {
          if (isDisposed || isArCameraActive) return
          placeLegend('preview-3d')
          openLegend(currentLegendId, true)
          dismissSplash()
          if (params.get('no-fact') !== '1' && shouldShowDailyFactToday()) {
            window.setTimeout(() => {
              if (!isDisposed && activeModal === 'none') showDailyFactBanner()
            }, 420)
          }
        }, 280)
      } else {
        // Mobile AR: stay in dynamic discovery/scanner mode + non-blocking curiosity banner
        window.setTimeout(() => {
          dismissSplash()
          if (!isDisposed && params.get('no-fact') !== '1' && shouldShowDailyFactToday() && activeModal === 'none') {
            showDailyFactBanner()
          }
        }, 320)

        // Safety fallback: if camera doesn't start within 2.6s, open interactive 3D showcase
        window.setTimeout(() => {
          if (isDisposed || isArCameraActive || isPlaced || activeModal !== 'none') return
          placeLegend('preview-3d')
          openLegend(currentLegendId, true)
          showToast(UI_COPY[locale].cameraErrorTitle)
        }, 2600)
      }
    })

    window.setTimeout(dismissSplash, 2000)

    const tick = (dtSec: number) => {
      if (isDisposed || !isPlaced) return
      elapsedSec += dtSec
      ensurePedestalAttached()

      const anim = pedestal.tick(dtSec, elapsedSec)
      scaleTape.tick(elapsedSec)
      orchestra.tick(dtSec, elapsedSec)

      if (photoEntity) {
        const targetHeight = activeIsCutout ? 1.54 : 1.46
        const baseY = activeIsCutout ? targetHeight * 0.5 + 0.02 : targetHeight * 0.5 + 0.08
        // Zero vertical bobbing — calm, rock-steady museum portrait presentation!
        ecs.Position.set(world, photoEntity, {
          x: 0,
          y: baseY + anim.entranceLiftY,
          z: 0,
        })
        const s = anim.entranceScale
        ecs.Scale.set(world, photoEntity, {
          x: targetHeight * activeAspect * s,
          y: targetHeight * s,
          z: 1,
        })
        if (activeMaterial) {
          activeMaterial.opacity = anim.entranceOpacity
        }
      }

      if (anchorMode === 'preview-3d') {
        // Rock-steady pedestal: NEVER auto-spins or drifts unless user explicitly drags!
      } else if (figureRoot && viewLocked) {
        // Generous 22° deadzone in live camera steady mode: stays STILL while reading,
        // glides calmly back into view only if you turn far away!
        const desired = computeSteadyPose()
        const curYaw = computeYawToCamera(currentBasePos.x, currentBasePos.z)
        let angleOff = desired.yaw - curYaw
        while (angleOff > Math.PI) angleOff -= Math.PI * 2
        while (angleOff < -Math.PI) angleOff += Math.PI * 2
        const distDrift = Math.hypot(desired.pos.x - currentBasePos.x, desired.pos.z - currentBasePos.z)
        if (Math.abs(angleOff) > 0.38 || distDrift > 1.25) {
          const k = Math.min(1, dtSec * 3.0)
          currentBasePos = {
            x: currentBasePos.x + (desired.pos.x - currentBasePos.x) * k,
            y: currentBasePos.y + (desired.pos.y - currentBasePos.y) * k,
            z: currentBasePos.z + (desired.pos.z - currentBasePos.z) * k,
          }
          ecs.Position.set(world, figureRoot, currentBasePos)
        }
        const targetYaw = computeYawToCamera(currentBasePos.x, currentBasePos.z)
        let diff = targetYaw - lastYawRad
        while (diff > Math.PI) diff -= Math.PI * 2
        while (diff < -Math.PI) diff += Math.PI * 2
        applyRootRotation(lastYawRad + diff * Math.min(1, dtSec * 4.2))
      } else if (figureRoot) {
        // Free AR mode on physical plaque: stays anchored on ground, gently turns to face viewer
        const targetYaw = computeYawToCamera(currentBasePos.x, currentBasePos.z)
        let diff = targetYaw - lastYawRad
        while (diff > Math.PI) diff -= Math.PI * 2
        while (diff < -Math.PI) diff += Math.PI * 2
        applyRootRotation(lastYawRad + diff * Math.min(1, dtSec * 2.5))
      }
    }

    stateMap.set(component.eid, {
      tick,
      cleanup: () => {
        isDisposed = true
        analytics.flushDwell()
        voice.stop()
        momentCleanup?.()
        if (eraTimer !== null) window.clearTimeout(eraTimer)
        if (gpsWatchId !== null) navigator.geolocation?.clearWatch(gpsWatchId)
        imageTargetBridge.dispose()
        scaleTape.dispose()
        orchestra.dispose()
        pedestal.dispose()
        disposeTotemTexture()
        if (toastTimer !== null) window.clearTimeout(toastTimer)
        if (activePhoto) {
          URL.revokeObjectURL(activePhoto.url)
          activePhoto = null
        }
        window.removeEventListener('pointerdown', onPointerDown)
        window.removeEventListener('pointermove', onPointerMove)
        window.removeEventListener('pointerup', onPointerUp)
        window.removeEventListener('pointercancel', onPointerUp)
        document.removeEventListener('click', onDocClickCloseLang)
        window.removeEventListener('keydown', onKeyDown)
        cardHeaderEl?.removeEventListener('touchstart', onCardTouchStart)
        cardHeaderEl?.removeEventListener('touchend', onCardTouchEnd)
        document.removeEventListener('visibilitychange', onVisibilityChange)
        window.removeEventListener('beforeunload', onBeforeUnload)
        world.events.removeListener(world.events.globalId, 'realityready', onRealityReady)
        document.body.classList.remove('sp-preview-mode')
        styleEl.remove()
        uiRoot.remove()
      },
    })
  },
  tick: (world, component) => {
    const dtMs = world.time?.delta || 16.67
    const dtSec = Math.min(0.08, Math.max(0.001, dtMs / 1000))
    stateMap.get(component.eid)?.tick(dtSec)
  },
  remove: (_world, component) => {
    stateMap.get(component.eid)?.cleanup()
    stateMap.delete(component.eid)
  },
})
