import type { LegendCoords, LegendData, Locale, PassportState, ZoneKey } from '../types'
import { pickText, UI_COPY } from '../core/i18n'
import { JUNIOR_LEGENDS } from '../data/junior'
import { distanceMeters } from '../ar/plaque-matcher'

// Campus bounding box encompassing Estádio José Alvalade, Rotunda Visconde,
// Rua Prof. Moniz Pereira, Campos Peyroteo, and Pavilhão João Rocha.
const MAP_BOUNDS = {
  latMin: 38.7598,
  latMax: 38.7644,
  lngMin: -9.1631,
  lngMax: -9.1573,
}

const SVG_W = 360
const SVG_H = 300

function project(coords: LegendCoords): { x: number; y: number } {
  const nx = (coords.lng - MAP_BOUNDS.lngMin) / (MAP_BOUNDS.lngMax - MAP_BOUNDS.lngMin)
  const ny = 1 - (coords.lat - MAP_BOUNDS.latMin) / (MAP_BOUNDS.latMax - MAP_BOUNDS.latMin)
  return {
    x: Math.round(Math.max(18, Math.min(SVG_W - 18, nx * SVG_W))),
    y: Math.round(Math.max(18, Math.min(SVG_H - 18, ny * SVG_H))),
  }
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

type FilterKey = 'all' | ZoneKey | 'locked'

export interface RouteMapOptions {
  container: HTMLElement
  legends: LegendData[]
  passport: PassportState
  locale: Locale
  userCoords: LegendCoords | null
  gpsActive: boolean
  juniorMode?: boolean
  onToggleGps: () => void
  onOpenLegend: (legendId: string) => void
  onRequestScan: (hintLegend?: LegendData) => void
  onClose: () => void
}

export function renderRouteMapModal(opts: RouteMapOptions): void {
  const { container, legends, passport, locale, userCoords, gpsActive } = opts
  const t = UI_COPY[locale]
  let filter: FilterKey = 'all'
  let selectedId: string | null = legends[0]?.id || null

  const stadiumCenter = project({ lat: 38.76111, lng: -9.16083 })
  const arenaCenter = project({ lat: 38.76358, lng: -9.15833 })
  const roundabout = project({ lat: 38.76209, lng: -9.16252 })
  const camposPeyroteo = project({ lat: 38.76272, lng: -9.15975 })
  const monizStreet = project({ lat: 38.76348, lng: -9.15925 })

  const render = () => {
    const visibleLegends = legends.filter((l) => {
      if (filter === 'all') return true
      if (filter === 'locked') return !passport.discovered.includes(l.id)
      return l.zoneKey === filter
    })

    if (selectedId && !visibleLegends.some(l => l.id === selectedId)) {
      selectedId = visibleLegends[0]?.id || null
    }
    const selected = visibleLegends.find(l => l.id === selectedId) || null
    const pct = Math.round((passport.discovered.length / Math.max(1, legends.length)) * 100)

    const pinsSvg = visibleLegends
      .map((l) => {
        const pt = project(l.coords)
        const discovered = passport.discovered.includes(l.id)
        const solved = passport.quizzesSolved.includes(l.id)
        const isSel = l.id === selectedId
        const isNear = userCoords ? distanceMeters(userCoords, l.coords) <= 35 : false
        const fill = solved ? '#E6C25A' : discovered ? '#00A859' : '#0b2d1f'
        const stroke = isSel ? '#ffffff' : isNear ? '#4ade80' : discovered ? '#86efac' : 'rgba(230,194,90,0.75)'
        const label = solved ? '★' : discovered ? '✓' : '?'
        const txtColor = solved ? '#041910' : '#ffffff'
        const r = isSel ? 12 : 9.5
        return `
          <g class="sp-map-pin${isNear && !discovered ? ' is-near' : ''}" data-pin="${escapeHtml(l.id)}" transform="translate(${pt.x}, ${pt.y})" style="cursor:pointer;">
            ${isSel ? `<circle r="17" fill="none" stroke="#E6C25A" stroke-width="2" opacity="0.85" />` : ''}
            <circle r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${isSel ? 2.5 : 1.6}" />
            <text text-anchor="middle" dominant-baseline="central" fill="${txtColor}" font-size="${isSel ? 11 : 10}" font-weight="800">${label}</text>
          </g>
        `
      })
      .join('')

    let userDotSvg = ''
    if (userCoords) {
      const uPt = project(userCoords)
      const inBounds =
        userCoords.lat >= MAP_BOUNDS.latMin - 0.002 &&
        userCoords.lat <= MAP_BOUNDS.latMax + 0.002 &&
        userCoords.lng >= MAP_BOUNDS.lngMin - 0.002 &&
        userCoords.lng <= MAP_BOUNDS.lngMax + 0.002
      if (inBounds) {
        userDotSvg = `
          <g transform="translate(${uPt.x}, ${uPt.y})">
            <circle r="14" fill="rgba(56,189,248,0.28)" />
            <circle r="6" fill="#38bdf8" stroke="#ffffff" stroke-width="2" />
          </g>
        `
      }
    }

    let detailHtml = ''
    if (selected) {
      const discovered = passport.discovered.includes(selected.id)
      const solved = passport.quizzesSolved.includes(selected.id)
      const dist = userCoords ? Math.round(distanceMeters(userCoords, selected.coords)) : null
      const distBadge = dist !== null ? `<span class="sp-map-dist">${dist < 1000 ? `${dist} m` : `${(dist / 1000).toFixed(1)} km`} ${escapeHtml(t.mapDistanceAway)}</span>` : ''

      const clueText = opts.juniorMode && JUNIOR_LEGENDS[selected.id]
        ? pickText(JUNIOR_LEGENDS[selected.id].clue, locale)
        : pickText(selected.clue, locale)
      detailHtml = `
        <div class="sp-map-detail">
          <div class="sp-map-detail-head">
            <div>
              <span class="sp-map-zone">${opts.juniorMode ? '🦁 ' : ''}${escapeHtml(pickText(selected.locationZone, locale))}</span>
              <strong>${discovered ? escapeHtml(selected.name) : `? ${escapeHtml(t.passportMysteryName)}`}</strong>
              <span class="sp-map-sub">${discovered ? `${escapeHtml(selected.era)} · ${escapeHtml(pickText(selected.discipline, locale))}` : `${escapeHtml(t.mapHintLabel)}: ${escapeHtml(clueText)}`}</span>
            </div>
            ${distBadge || (solved ? '<span class="sp-stamp-badge is-ok">★ Quiz ✓</span>' : '')}
          </div>
          <div class="sp-map-detail-actions">
            ${
              discovered
                ? `<button type="button" class="sp-btn-primary" id="sp-map-open-ar">${escapeHtml(t.mapOpenLegend)}</button>`
                : `
                  <button type="button" class="sp-btn-primary" id="sp-map-scan">${escapeHtml(t.mapScanThis)}</button>
                  <button type="button" class="sp-btn-secondary" id="sp-map-demo">${escapeHtml(t.mapDemoUnlock)}</button>
                `
            }
          </div>
        </div>
      `
    }

    const filters: Array<{ key: FilterKey; label: string }> = [
      { key: 'all', label: `${t.mapFilterAll} (${legends.length})` },
      { key: 'pavilhao', label: t.mapFilterArena },
      { key: 'estadio', label: t.mapFilterStadium },
      { key: 'violinos-fundadores', label: t.mapFilterFounders },
      { key: 'locked', label: t.mapFilterLocked },
    ]

    container.classList.remove('hidden')
    container.innerHTML = `
      <div class="sp-modal-backdrop" id="sp-modal-bg">
        <div class="sp-modal sp-map-modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(t.mapTitle)}">
          <div class="sp-modal-head">
            <div>
              <h3>${escapeHtml(t.mapTitle)}</h3>
              <p>${passport.discovered.length}/${legends.length} ${escapeHtml(t.passportProgress)} · ${escapeHtml(t.mapSubtitle)}</p>
            </div>
            <button type="button" class="sp-round-btn" id="sp-modal-close" aria-label="${escapeHtml(t.close)}">✕</button>
          </div>
          <div class="sp-passport-bar"><div style="width:${pct}%"></div></div>
          <div class="sp-map-toolbar">
            <div class="sp-map-filters">
              ${filters.map(f => `<button type="button" class="sp-topic-chip${filter === f.key ? ' active' : ''}" data-filter="${f.key}">${escapeHtml(f.label)}</button>`).join('')}
            </div>
            <button type="button" class="sp-gps-btn${gpsActive ? ' is-on' : ''}" id="sp-map-gps">${gpsActive ? '● ' : '◎ '}${escapeHtml(gpsActive ? t.mapGpsOn : t.mapGpsOff)}</button>
          </div>
          <div class="sp-map-stage">
            <svg viewBox="0 0 ${SVG_W} ${SVG_H}" class="sp-campus-svg" role="img" aria-label="${escapeHtml(t.mapSubtitle)}">
              <defs>
                <radialGradient id="spMapBg" cx="50%" cy="45%" r="65%">
                  <stop offset="0%" stop-color="#0e422b" />
                  <stop offset="100%" stop-color="#03130c" />
                </radialGradient>
              </defs>
              <rect width="${SVG_W}" height="${SVG_H}" rx="16" fill="url(#spMapBg)" />
              <!-- Subtle paths linking Arena & Stadium -->
              <path d="M ${roundabout.x} ${roundabout.y} Q ${camposPeyroteo.x - 10} ${camposPeyroteo.y} ${arenaCenter.x} ${arenaCenter.y}" stroke="rgba(74,222,128,0.22)" stroke-width="5" fill="none" stroke-dasharray="6 6" />
              <path d="M ${stadiumCenter.x} ${stadiumCenter.y - 36} Q ${camposPeyroteo.x} ${camposPeyroteo.y} ${arenaCenter.x} ${arenaCenter.y}" stroke="rgba(230,194,90,0.2)" stroke-width="3" fill="none" />
              <!-- Estádio José Alvalade footprint -->
              <ellipse cx="${stadiumCenter.x}" cy="${stadiumCenter.y}" rx="68" ry="52" fill="rgba(0,168,89,0.18)" stroke="rgba(74,222,128,0.55)" stroke-width="2" />
              <ellipse cx="${stadiumCenter.x}" cy="${stadiumCenter.y}" rx="42" ry="30" fill="rgba(0,168,89,0.25)" stroke="rgba(255,255,255,0.22)" stroke-width="1" />
              <text x="${stadiumCenter.x}" y="${stadiumCenter.y - 3}" text-anchor="middle" fill="#ffffff" font-size="9" font-weight="800" opacity="0.9">ESTÁDIO</text>
              <text x="${stadiumCenter.x}" y="${stadiumCenter.y + 8}" text-anchor="middle" fill="#a7f3d0" font-size="7.5" font-weight="700" opacity="0.85">JOSÉ ALVALADE</text>
              <!-- Pavilhão João Rocha footprint -->
              <rect x="${arenaCenter.x - 42}" y="${arenaCenter.y - 24}" width="84" height="48" rx="10" fill="rgba(230,194,90,0.14)" stroke="rgba(230,194,90,0.55)" stroke-width="1.8" />
              <text x="${arenaCenter.x}" y="${arenaCenter.y - 2}" text-anchor="middle" fill="#f9e8a2" font-size="8.5" font-weight="800">PAVILHÃO</text>
              <text x="${arenaCenter.x}" y="${arenaCenter.y + 9}" text-anchor="middle" fill="#f3e5ab" font-size="7.5" font-weight="700">JOÃO ROCHA</text>
              <!-- Campus landmarks -->
              <text x="${monizStreet.x - 6}" y="${monizStreet.y - 16}" text-anchor="middle" fill="rgba(209,250,229,0.55)" font-size="6.8" font-weight="600">Rua Moniz Pereira</text>
              <text x="${roundabout.x}" y="${roundabout.y + 20}" text-anchor="middle" fill="rgba(249,232,162,0.72)" font-size="6.5" font-weight="700">Rotunda Leão</text>
              <text x="${camposPeyroteo.x}" y="${camposPeyroteo.y - 15}" text-anchor="middle" fill="rgba(167,243,208,0.6)" font-size="6.5" font-weight="600">Passeio da Fama</text>
              <!-- Compass North indicator -->
              <g transform="translate(${SVG_W - 26}, 26)" opacity="0.82">
                <circle r="13" fill="rgba(5,24,16,0.75)" stroke="rgba(230,194,90,0.45)" stroke-width="1" />
                <path d="M 0 -8 L 3 2 L 0 0 L -3 2 Z" fill="#E6C25A" />
                <text y="9.5" text-anchor="middle" fill="#dcfce7" font-size="6.5" font-weight="800">N</text>
              </g>
              ${pinsSvg}
              ${userDotSvg}
            </svg>
          </div>
          <div class="sp-map-legend" aria-hidden="true">
            <span><i class="is-locked">?</i>${escapeHtml(t.mapLegendLocked)}</span>
            <span><i class="is-found">✓</i>${escapeHtml(t.mapLegendFound)}</span>
            <span><i class="is-quiz">★</i>${escapeHtml(t.mapLegendQuiz)}</span>
          </div>
          ${(() => {
            const locked = legends.filter(l => !passport.discovered.includes(l.id))
            if (!locked.length) return ''
            const nextStop = userCoords
              ? [...locked].sort((a, b) => distanceMeters(userCoords, a.coords) - distanceMeters(userCoords, b.coords))[0]
              : locked[0]
            if (!nextStop || nextStop.id === selectedId) return ''
            const d = userCoords ? Math.round(distanceMeters(userCoords, nextStop.coords)) : null
            const label = d !== null ? `${pickText(nextStop.locationZone, locale)} (${d < 1000 ? `${d} m` : `${(d / 1000).toFixed(1)} km`})` : pickText(nextStop.locationZone, locale)
            return `
              <div class="sp-next-stop">
                <span><strong>${escapeHtml(t.mapNextStopLabel)}:</strong> ${escapeHtml(label)}</span>
                <button type="button" id="sp-map-focus-next" data-target="${escapeHtml(nextStop.id)}">${escapeHtml(t.mapFocusBtn)}</button>
              </div>
            `
          })()}
          ${detailHtml}
          <p class="sp-map-note">${escapeHtml(t.mapApproxNote)}</p>
        </div>
      </div>
    `

    container.querySelector('#sp-modal-close')?.addEventListener('click', opts.onClose)
    container.querySelector('#sp-modal-bg')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) opts.onClose()
    })
    container.querySelector('#sp-map-gps')?.addEventListener('click', opts.onToggleGps)

    container.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        filter = btn.dataset.filter as FilterKey
        render()
      })
    })

    container.querySelectorAll<SVGElement>('[data-pin]').forEach((pin) => {
      pin.addEventListener('click', () => {
        selectedId = pin.dataset.pin || null
        render()
      })
    })

    container.querySelector('#sp-map-open-ar')?.addEventListener('click', () => {
      if (selected) opts.onOpenLegend(selected.id)
    })
    container.querySelector('#sp-map-demo')?.addEventListener('click', () => {
      if (selected) opts.onOpenLegend(selected.id)
    })
    container.querySelector('#sp-map-scan')?.addEventListener('click', () => {
      opts.onRequestScan(selected || undefined)
    })
    container.querySelector<HTMLButtonElement>('#sp-map-focus-next')?.addEventListener('click', (e) => {
      const targetId = (e.currentTarget as HTMLButtonElement).dataset.target
      if (targetId) {
        selectedId = targetId
        render()
      }
    })
  }

  render()
}
