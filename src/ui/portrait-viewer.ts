import type { LegendData, Locale } from '../types'
import { ERA_COMPARISONS } from '../data/trivia'
import { pickText } from '../core/i18n'
import { playTap } from '../core/sound'

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export interface PortraitViewerOptions {
  container: HTMLElement
  legend: LegendData
  locale: Locale
  eraBlend: number
  canNavigate: boolean
  onEraChange: (nextBlend: number) => void
  onStepLegend?: (delta: number) => void
  onClose: () => void
}

/**
 * Full-screen calm Museum Portrait Viewer:
 * eliminates AR perspective/motion jitter so fans can clearly admire the photo,
 * zoom in/out, and scrub between archival vintage and modern color cleanly.
 */
export function openPortraitViewerModal(opts: PortraitViewerOptions): void {
  const { container, legend, locale } = opts
  let zoomed = false
  let blend = opts.eraBlend

  const hasPhoto = Boolean(legend.imageUrl && legend.portraitMode !== 'monogram')
  const eraNote = ERA_COMPARISONS[legend.id]
  const closeLbl = locale === 'pt' ? 'Fechar' : locale === 'es' ? 'Cerrar' : 'Close'
  const archiveLbl = locale === 'pt' ? 'Arquivo' : locale === 'es' ? 'Archivo' : 'Archive'
  const todayLbl = locale === 'pt' ? 'Hoje' : locale === 'es' ? 'Hoy' : 'Today'
  const zoomHint = zoomed
    ? (locale === 'pt' ? 'Reduzir' : locale === 'es' ? 'Reducir' : 'Fit')
    : (locale === 'pt' ? 'Ampliar' : locale === 'es' ? 'Ampliar' : 'Zoom')

  const photoFilter = () => {
    const sat = (0.18 + blend * 1.1).toFixed(2)
    const sepia = ((1 - blend) * 0.56).toFixed(2)
    const contrast = (1.16 - blend * 0.08).toFixed(2)
    const bright = (0.98 + blend * 0.08).toFixed(2)
    return `contrast(${contrast}) brightness(${bright}) saturate(${sat}) sepia(${sepia})`
  }

  container.classList.remove('hidden')
  container.innerHTML = `
    <div class="sp-modal-backdrop sp-portrait-backdrop" id="sp-modal-bg">
      <div class="sp-portrait-dialog" role="dialog" aria-modal="true" aria-label="${escapeHtml(legend.name)}">
        <div class="sp-portrait-head">
          <div>
            <span class="sp-card-eyebrow">${escapeHtml(pickText(legend.badge, locale))} · ${escapeHtml(legend.era)}</span>
            <h3>${escapeHtml(legend.name)}</h3>
          </div>
          <div class="sp-card-ctrl-group">
            ${hasPhoto ? `<button type="button" class="sp-icon-pill" id="sp-pt-zoom" aria-label="${escapeHtml(zoomHint)}">⊕ ${escapeHtml(zoomHint)}</button>` : ''}
            <button type="button" class="sp-round-btn" id="sp-modal-close" aria-label="${escapeHtml(closeLbl)}">✕</button>
          </div>
        </div>

        <div class="sp-portrait-stage" id="sp-pt-stage">
          ${
            hasPhoto
              ? `<img id="sp-pt-img" src="${escapeHtml(legend.imageUrl!)}" alt="${escapeHtml(legend.name)}" style="filter:${photoFilter()}" />`
              : `
                <div class="sp-portrait-monogram">
                  <div class="sp-crest-badge is-xl"><img src="./assets/sporting-crest.svg" alt="Sporting CP" /></div>
                  <strong>${escapeHtml(legend.name)}</strong>
                  <span>${escapeHtml(pickText(legend.discipline, locale))}</span>
                  <small>${locale === 'pt' ? 'Registo histórico em catálogo (sem fotografia de arquivo livre).' : locale === 'es' ? 'Registro histórico sin fotografía de archivo libre.' : 'Catalog record without open-license archival photo.'}</small>
                </div>
              `
          }
          <span class="sp-portrait-pill" id="sp-pt-pill">${hasPhoto ? (blend >= 0.6 ? `${todayLbl.toUpperCase()} · ${new Date().getFullYear()}` : `${archiveLbl.toUpperCase()} · ${escapeHtml(legend.era)}`) : `SCP · ${escapeHtml(legend.era)}`}</span>
        </div>

        ${
          hasPhoto
            ? `
              <div class="sp-portrait-controls">
                <div class="sp-tunnel-row">
                  <span>${escapeHtml(archiveLbl)}</span>
                  <input type="range" min="0" max="100" value="${Math.round(blend * 100)}" class="sp-tunnel-slider" id="sp-pt-slider" aria-label="Túnel do Tempo" />
                  <span>${escapeHtml(todayLbl)}</span>
                </div>
                ${eraNote ? `<p class="sp-tunnel-caption">${escapeHtml(pickText(eraNote, locale))}</p>` : ''}
              </div>
            `
            : ''
        }

        <div class="sp-portrait-foot">
          ${opts.canNavigate ? `<button type="button" class="sp-nav-btn" id="sp-pt-prev">‹ ${locale === 'pt' ? 'Anterior' : locale === 'es' ? 'Anterior' : 'Prev'}</button>` : '<span></span>'}
          <span class="sp-inline-credit" style="margin:0;">${escapeHtml(legend.photoCredit)}</span>
          ${opts.canNavigate ? `<button type="button" class="sp-nav-btn" id="sp-pt-next">${locale === 'pt' ? 'Seguinte' : locale === 'es' ? 'Siguiente' : 'Next'} ›</button>` : '<span></span>'}
        </div>
      </div>
    </div>
  `

  const imgEl = container.querySelector('#sp-pt-img') as HTMLImageElement | null
  const stageEl = container.querySelector('#sp-pt-stage') as HTMLDivElement | null
  const zoomBtn = container.querySelector('#sp-pt-zoom') as HTMLButtonElement | null
  const sliderEl = container.querySelector('#sp-pt-slider') as HTMLInputElement | null
  const pillEl = container.querySelector('#sp-pt-pill') as HTMLSpanElement | null

  const applyZoom = () => {
    stageEl?.classList.toggle('is-zoomed', zoomed)
    if (zoomBtn) {
      const nextLbl = zoomed
        ? (locale === 'pt' ? 'Reduzir' : locale === 'es' ? 'Reducir' : 'Fit')
        : (locale === 'pt' ? 'Ampliar' : locale === 'es' ? 'Ampliar' : 'Zoom')
      zoomBtn.textContent = `${zoomed ? '⊖' : '⊕'} ${nextLbl}`
    }
  }

  zoomBtn?.addEventListener('click', () => {
    playTap()
    zoomed = !zoomed
    applyZoom()
  })
  imgEl?.addEventListener('click', () => {
    zoomed = !zoomed
    applyZoom()
  })

  sliderEl?.addEventListener('input', () => {
    blend = Number(sliderEl.value) / 100
    if (imgEl) imgEl.style.filter = photoFilter()
    if (pillEl) {
      pillEl.textContent = blend >= 0.6
        ? `${todayLbl.toUpperCase()} · ${new Date().getFullYear()}`
        : `${archiveLbl.toUpperCase()} · ${legend.era}`
    }
    opts.onEraChange(blend)
  })

  container.querySelector('#sp-pt-prev')?.addEventListener('click', () => {
    playTap()
    opts.onStepLegend?.(-1)
  })
  container.querySelector('#sp-pt-next')?.addEventListener('click', () => {
    playTap()
    opts.onStepLegend?.(1)
  })
  container.querySelector('#sp-modal-close')?.addEventListener('click', opts.onClose)
  container.querySelector('#sp-modal-bg')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) opts.onClose()
  })
}
