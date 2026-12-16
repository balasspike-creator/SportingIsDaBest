import {
  CLUB_FACTS,
  formatYearsAgoLine,
  getFactMatchType,
  isDailyFactDismissedToday,
  MATCHDAY_TRAILS,
  pickDailyFact,
  setDailyFactDismissedToday,
  type ClubFact,
} from '../data/trivia'
import { getJuniorRankTitle } from '../data/junior'
import { addMemory, deleteMemory, getMemoriesForLegend } from '../core/memories'
import { isSoundMuted, playDiscoveryChime, playTap, toggleSoundMuted } from '../core/sound'
import { pickText } from '../core/i18n'
import type { LegendData, Locale, LocalizedText, PassportState } from '../types'

type PosterTheme = 'alvalade' | 'stromp' | 'retro'

interface PosterRole {
  key: string
  label: LocalizedText
  defaultId: string
}

const POSTER_ROLES: PosterRole[] = [
  { key: 'captain', label: { pt: 'Capitão', en: 'Captain', es: 'Capitán' }, defaultId: 'placa-manuel-fernandes' },
  { key: 'striker', label: { pt: 'Goleador', en: 'Top Scorer', es: 'Goleador' }, defaultId: 'placa-peyroteo' },
  { key: 'sports', label: { pt: 'Modalidades', en: 'Indoor & Track', es: 'Modalidades' }, defaultId: 'placa-carlos-lopes' },
  { key: 'academy', label: { pt: 'Formação', en: 'Academy', es: 'Academia' }, defaultId: 'placa-cristiano-ronaldo' },
  { key: 'foundation', label: { pt: 'Fundação', en: 'Foundation', es: 'Fundación' }, defaultId: 'placa-stromp' },
]

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function loadImgSafe(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    if (/^https?:\/\//i.test(src)) img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

function canShareBlob(blob: Blob, filename: string): boolean {
  try {
    const file = new File([blob], filename, { type: 'image/png' })
    return typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })
  } catch {
    return false
  }
}

async function shareBlob(blob: Blob, filename: string, title: string, text: string): Promise<void> {
  try {
    const file = new File([blob], filename, { type: 'image/png' })
    await navigator.share({ files: [file], title, text })
  } catch {
    // user cancelled or unavailable
  }
}

async function generateDreamTeamPoster(
  slots: Array<{ roleLabel: string; legend: LegendData }>,
  titleText: string,
  theme: PosterTheme,
  locale: Locale
): Promise<Blob> {
  const W = 1080
  const H = 1350
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  const isRetro = theme === 'retro'
  const isStromp = theme === 'stromp'

  // Background per theme
  if (isStromp) {
    // Iconic halved green & white Stromp shirt heritage!
    ctx.fillStyle = '#006E3C'
    ctx.fillRect(0, 0, W / 2, H)
    ctx.fillStyle = '#f3f7f4'
    ctx.fillRect(W / 2, 0, W / 2, H)
    const vig = ctx.createRadialGradient(W / 2, H * 0.45, 220, W / 2, H * 0.5, 920)
    vig.addColorStop(0, 'rgba(0,0,0,0)')
    vig.addColorStop(1, 'rgba(3,20,12,0.28)')
    ctx.fillStyle = vig
    ctx.fillRect(0, 0, W, H)
  } else if (isRetro) {
    // Warm 1970 Panini cream & sepia card poster
    const bg = ctx.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, '#f4ebd0')
    bg.addColorStop(1, '#dfd0a8')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = 'rgba(0, 107, 62, 0.08)'
    for (let y = 0; y < H; y += 72) {
      ctx.fillRect(0, y, W, 24)
    }
  } else {
    // Alvalade 2026 deep emerald & gold
    const bg = ctx.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, '#073b26')
    bg.addColorStop(1, '#020d08')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = 'rgba(74,222,128,0.035)'
    for (let y = 0; y < H; y += 84) {
      ctx.fillRect(0, y, W, 36)
    }
  }

  // Outer museum double border
  ctx.strokeStyle = isRetro ? '#006B3E' : '#E6C25A'
  ctx.lineWidth = isRetro ? 10 : 6
  ctx.strokeRect(32, 32, W - 64, H - 64)
  ctx.strokeStyle = isRetro ? '#b58d2e' : isStromp ? '#004d2a' : 'rgba(74,222,128,0.45)'
  ctx.lineWidth = 3
  ctx.strokeRect(48, 48, W - 96, H - 96)

  // 2026 Sporting crest medallion
  const crest = await loadImgSafe('./assets/sporting-crest.svg')
  ctx.beginPath()
  ctx.arc(W / 2, 138, 66, 0, Math.PI * 2)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
  ctx.lineWidth = 4
  ctx.strokeStyle = isRetro ? '#006B3E' : '#E6C25A'
  ctx.stroke()
  if (crest) {
    const r = crest.naturalWidth / Math.max(1, crest.naturalHeight)
    const maxD = 98
    const dw = r >= 1 ? maxD : maxD * r
    const dh = r >= 1 ? maxD / r : maxD
    ctx.drawImage(crest, W / 2 - dw / 2, 138 - dh / 2, dw, dh)
  }

  // Title ribbon
  ctx.textAlign = 'center'
  ctx.fillStyle = isRetro || isStromp ? 'rgba(5, 24, 16, 0.9)' : 'rgba(5, 24, 16, 0.55)'
  ctx.beginPath()
  ctx.roundRect(140, 224, W - 280, 118, 24)
  ctx.fill()
  ctx.strokeStyle = '#E6C25A'
  ctx.lineWidth = 3
  ctx.stroke()

  ctx.fillStyle = '#E6C25A'
  ctx.font = '800 20px system-ui, -apple-system, sans-serif'
  ctx.fillText(
    theme === 'retro' ? 'EDIÇÃO CROMO RETRO · 1970' : theme === 'stromp' ? 'EDIÇÃO CLÁSSICO STROMP · 1906' : 'MUSEU SPORTING AR · ALVALADE 2026',
    W / 2,
    264
  )
  ctx.fillStyle = '#ffffff'
  ctx.font = '800 46px system-ui, -apple-system, sans-serif'
  ctx.fillText(titleText.slice(0, 28), W / 2, 316)

  // Role card layout: Captain featured centered top, 4 others symmetrically beneath
  const positions = [
    { x: 540, y: 525 },
    { x: 265, y: 805 },
    { x: 815, y: 805 },
    { x: 265, y: 1105 },
    { x: 815, y: 1105 },
  ]
  const cardW = 330
  const cardH = 256

  for (let i = 0; i < Math.min(5, slots.length); i += 1) {
    const { roleLabel, legend: leg } = slots[i]
    const pos = positions[i]
    const x = pos.x - cardW / 2
    const y = pos.y - cardH / 2

    ctx.fillStyle = isRetro ? '#fffaf0' : '#062c1c'
    ctx.strokeStyle = isRetro ? '#006B3E' : '#E6C25A'
    ctx.lineWidth = isRetro ? 5 : 3.5
    ctx.beginPath()
    ctx.roundRect(x, y, cardW, cardH, 20)
    ctx.fill()
    ctx.stroke()

    const img = leg.imageUrl ? await loadImgSafe(leg.imageUrl) : null
    if (img) {
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(x + 12, y + 12, cardW - 24, 152, 12)
      ctx.clip()
      if (isRetro) ctx.filter = 'sepia(0.32) contrast(1.08) saturate(0.9)'
      const ir = img.naturalWidth / Math.max(1, img.naturalHeight)
      const br = (cardW - 24) / 152
      let sx = 0
      let sy = 0
      let sw = img.naturalWidth
      let sh = img.naturalHeight
      if (ir > br) { sw = sh * br; sx = (img.naturalWidth - sw) / 2 }
      else { sh = sw / br; sy = (img.naturalHeight - sh) * 0.16 }
      ctx.drawImage(img, sx, sy, sw, sh, x + 12, y + 12, cardW - 24, 152)
      ctx.restore()
    } else if (crest) {
      ctx.fillStyle = isRetro ? '#062c1c' : 'rgba(255,255,255,0.95)'
      ctx.beginPath()
      ctx.arc(pos.x, y + 88, 52, 0, Math.PI * 2)
      ctx.fill()
      ctx.drawImage(crest, pos.x - 36, y + 52, 72, 72)
    }

    // Role ribbon chip overlapping bottom of portrait
    ctx.fillStyle = '#E6C25A'
    ctx.beginPath()
    ctx.roundRect(pos.x - 86, y + 148, 172, 26, 13)
    ctx.fill()
    ctx.fillStyle = '#041910'
    ctx.font = '800 13px system-ui, -apple-system, sans-serif'
    ctx.fillText(roleLabel.toUpperCase(), pos.x, y + 165)

    ctx.fillStyle = isRetro ? '#062c1c' : '#ffffff'
    ctx.font = '800 23px system-ui, -apple-system, sans-serif'
    ctx.fillText(leg.shortName, pos.x, y + 206)
    ctx.fillStyle = isRetro ? '#006B3E' : '#86efac'
    ctx.font = '700 14px system-ui, -apple-system, sans-serif'
    ctx.fillText(`${leg.era} · ${pickText(leg.discipline, locale)}`, pos.x, y + 232, cardW - 24)
  }

  // Footer
  ctx.fillStyle = isRetro ? '#062c1c' : isStromp ? '#062c1c' : '#a7f3d0'
  ctx.font = '700 18px system-ui, -apple-system, sans-serif'
  ctx.fillText(`${new Date().toLocaleDateString(locale)} · Sporting Clube de Portugal · 1906`, W / 2, H - 62)

  return new Promise((resolve, reject) => {
    canvas.toBlob(b => (b ? resolve(b) : reject(new Error('poster failed'))), 'image/png', 0.95)
  })
}

async function generateJuniorCertificate(
  childName: string,
  discoveredCount: number,
  totalCount: number,
  favoriteLegend: LegendData | null,
  locale: Locale
): Promise<Blob> {
  const W = 1200
  const H = 850
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  const bg = ctx.createRadialGradient(W / 2, H * 0.35, 80, W / 2, H / 2, 760)
  bg.addColorStop(0, '#0f5c3a')
  bg.addColorStop(1, '#041a11')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  // Subtle decorative stars around border corners
  ctx.fillStyle = 'rgba(230, 194, 90, 0.25)'
  for (let i = 0; i < 16; i += 1) {
    ctx.beginPath()
    ctx.arc(84 + (i * 70) % (W - 168), i % 2 === 0 ? 86 : H - 86, 4, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.strokeStyle = '#E6C25A'
  ctx.lineWidth = 10
  ctx.strokeRect(34, 34, W - 68, H - 68)
  ctx.strokeStyle = 'rgba(74,222,128,0.55)'
  ctx.lineWidth = 3
  ctx.strokeRect(54, 54, W - 108, H - 108)

  const crest = await loadImgSafe('./assets/sporting-crest.svg')
  ctx.beginPath()
  ctx.arc(W / 2, 152, 68, 0, Math.PI * 2)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
  ctx.lineWidth = 4
  ctx.strokeStyle = '#E6C25A'
  ctx.stroke()
  if (crest) {
    const r = crest.naturalWidth / Math.max(1, crest.naturalHeight)
    const maxD = 102
    const dw = r >= 1 ? maxD : maxD * r
    const dh = r >= 1 ? maxD / r : maxD
    ctx.drawImage(crest, W / 2 - dw / 2, 152 - dh / 2, dw, dh)
  }

  const rankTitle = getJuniorRankTitle(discoveredCount, locale)

  ctx.textAlign = 'center'
  ctx.fillStyle = '#E6C25A'
  ctx.font = '800 22px system-ui, -apple-system, sans-serif'
  ctx.fillText(
    locale === 'pt' ? 'CAÇA AO LEÃO · MUSEU SPORTING AR' : locale === 'es' ? 'CAZA DEL LEÓN · MUSEO SPORTING AR' : 'LION HUNT · SPORTING MUSEUM AR',
    W / 2,
    264
  )

  ctx.fillStyle = '#ffffff'
  ctx.font = '800 44px system-ui, -apple-system, sans-serif'
  ctx.fillText(
    locale === 'pt' ? 'Certificado de Explorador Júnior' : locale === 'es' ? 'Certificado de Explorador Júnior' : 'Junior Explorer Certificate',
    W / 2,
    326
  )

  // Dynamic Rank Badge Pill
  ctx.fillStyle = 'rgba(230, 194, 90, 0.22)'
  ctx.strokeStyle = '#E6C25A'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.roundRect(W / 2 - 220, 352, 440, 44, 22)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#f9e8a2'
  ctx.font = '800 20px system-ui, -apple-system, sans-serif'
  ctx.fillText(`★ ${rankTitle.toUpperCase()} ★`, W / 2, 381)

  ctx.fillStyle = '#a7f3d0'
  ctx.font = '600 22px system-ui, -apple-system, sans-serif'
  ctx.fillText(locale === 'pt' ? 'Conferido com orgulho a' : locale === 'es' ? 'Otorgado con orgullo a' : 'Proudly awarded to', W / 2, 444)

  ctx.fillStyle = '#f9e8a2'
  ctx.font = '800 58px system-ui, -apple-system, sans-serif'
  ctx.fillText((childName.trim() || 'Pequeno Leão').slice(0, 26), W / 2, 514)

  ctx.strokeStyle = 'rgba(230,194,90,0.65)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(280, 536)
  ctx.lineTo(W - 280, 536)
  ctx.stroke()

  ctx.fillStyle = '#ffffff'
  ctx.font = '700 26px system-ui, -apple-system, sans-serif'
  const line =
    locale === 'pt'
      ? `Descobriu ${discoveredCount} de ${totalCount} lendas em Alvalade!`
      : locale === 'es'
        ? `¡Descubrió ${discoveredCount} de ${totalCount} leyendas en Alvalade!`
        : `Discovered ${discoveredCount} of ${totalCount} legends in Alvalade!`
  ctx.fillText(line, W / 2, 594)

  if (favoriteLegend) {
    ctx.fillStyle = '#86efac'
    ctx.font = '700 20px system-ui, -apple-system, sans-serif'
    const favLine =
      locale === 'pt'
        ? `Lenda favorita: ${favoriteLegend.name}`
        : locale === 'es'
          ? `Leyenda favorita: ${favoriteLegend.name}`
          : `Favorite legend: ${favoriteLegend.name}`
    ctx.fillText(favLine, W / 2, 640)
  }

  ctx.fillStyle = '#4ade80'
  ctx.font = '700 20px system-ui, -apple-system, sans-serif'
  ctx.fillText('Esforço · Dedicação · Devoção · Glória', W / 2, 704)

  ctx.fillStyle = 'rgba(220,238,228,0.78)'
  ctx.font = '600 18px system-ui, -apple-system, sans-serif'
  ctx.fillText(`${new Date().toLocaleDateString(locale)} · Sporting CP 1906`, W / 2, 760)

  return new Promise((resolve, reject) => {
    canvas.toBlob(b => (b ? resolve(b) : reject(new Error('cert failed'))), 'image/png', 0.95)
  })
}

export function openDailyFactModal(
  container: HTMLElement,
  locale: Locale,
  initialFact: ClubFact | undefined,
  onExploreLegend: (legendId: string) => void,
  onClose: () => void
): void {
  let idx = initialFact
    ? Math.max(0, CLUB_FACTS.findIndex(f => f.id === initialFact.id))
    : Math.max(0, CLUB_FACTS.findIndex(f => f.id === pickDailyFact().id))

  const render = () => {
    const fact = CLUB_FACTS[idx]
    const yearsLine = formatYearsAgoLine(fact, locale)
    const matchType = getFactMatchType(fact)
    const btnExplore = locale === 'pt' ? 'Descobrir esta Lenda' : locale === 'es' ? 'Descubrir Leyenda' : 'Explore Legend'
    const btnNext = locale === 'pt' ? 'Outra curiosidade' : locale === 'es' ? 'Otra curiosidad' : 'Another fact'
    const btnClose = locale === 'pt' ? 'Explorar AR' : locale === 'es' ? 'Explorar AR' : 'Start AR'
    const hideTodayLbl = locale === 'pt' ? 'Não mostrar novamente hoje' : locale === 'es' ? 'No mostrar de nuevo hoy' : 'Don’t show again today'
    const closeAria = locale === 'pt' ? 'Fechar' : locale === 'es' ? 'Cerrar' : 'Close'
    const dismissed = isDailyFactDismissedToday()

    container.classList.remove('hidden')
    container.innerHTML = `
      <div class="sp-modal-backdrop" id="sp-modal-bg">
        <div class="sp-modal sp-fact-modal${matchType === 'exact-day' ? ' is-exact-day' : ''}" role="dialog" aria-modal="true" aria-label="${escapeHtml(pickText(fact.title, locale))}">
          <div class="sp-fact-crest-row">
            <span class="sp-crest-badge"><img src="./assets/sporting-crest.svg" alt="Sporting CP" /></span>
            <span class="sp-fact-badge">${matchType === 'exact-day' ? '★ ' : ''}${escapeHtml(pickText(fact.badge, locale))}</span>
            <button type="button" class="sp-round-btn" id="sp-modal-close" aria-label="${escapeHtml(closeAria)}" style="margin-left:auto;">✕</button>
          </div>
          <div class="sp-fact-years">${escapeHtml(yearsLine)}</div>
          <h3 class="sp-fact-title">${escapeHtml(pickText(fact.title, locale))}</h3>
          <p class="sp-fact-body">${escapeHtml(pickText(fact.body, locale))}</p>
          <div class="sp-modal-actions">
            ${fact.linkedLegendId ? `<button type="button" class="sp-btn-primary" id="sp-fact-explore">${escapeHtml(btnExplore)}</button>` : ''}
            <button type="button" class="sp-btn-secondary" id="sp-fact-next">↻ ${escapeHtml(btnNext)}</button>
            <button type="button" class="sp-btn-secondary" id="sp-fact-go">${escapeHtml(btnClose)}</button>
          </div>
          <label class="sp-fact-dismiss-row">
            <input type="checkbox" id="sp-fact-dismiss" ${dismissed ? 'checked' : ''} />
            <span>${escapeHtml(hideTodayLbl)}</span>
          </label>
          <p class="sp-map-note" style="margin-top:6px;">${idx + 1}/${CLUB_FACTS.length} · ${locale === 'pt' ? 'Efemérides verificadas Sporting CP' : locale === 'es' ? 'Efemérides verificadas Sporting CP' : 'Verified Sporting CP milestones'}</p>
        </div>
      </div>
    `

    container.querySelector('#sp-modal-close')?.addEventListener('click', onClose)
    container.querySelector('#sp-fact-go')?.addEventListener('click', () => { playTap(); onClose() })
    container.querySelector('#sp-modal-bg')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) onClose()
    })
    container.querySelector('#sp-fact-dismiss')?.addEventListener('change', (e) => {
      setDailyFactDismissedToday((e.target as HTMLInputElement).checked)
    })
    container.querySelector('#sp-fact-next')?.addEventListener('click', () => {
      playTap()
      idx = (idx + 1) % CLUB_FACTS.length
      render()
    })
    container.querySelector('#sp-fact-explore')?.addEventListener('click', () => {
      if (fact.linkedLegendId) {
        playDiscoveryChime()
        onExploreLegend(fact.linkedLegendId)
      }
    })
  }
  render()
}

export function openMemoriesModal(
  container: HTMLElement,
  legend: LegendData,
  locale: Locale,
  onClose: () => void
): void {
  const render = () => {
    const items = getMemoriesForLegend(legend.id, locale)
    const title = locale === 'pt' ? 'Mural de Memórias' : locale === 'es' ? 'Muro de Memorias' : 'Memory Wall'
    const sub = locale === 'pt' ? `Pais para Filhos · ${legend.name}` : locale === 'es' ? `De Padres a Hijos · ${legend.name}` : `Generations · ${legend.name}`
    const placeholder = locale === 'pt' ? 'Partilha uma memória leonina (máx. 180 car.)…' : locale === 'es' ? 'Comparte una memoria leonina…' : 'Share a Sporting memory (max 180 chars)…'
    const localNote = locale === 'pt' ? 'Guardado apenas neste dispositivo (sem servidor partilhado).' : locale === 'es' ? 'Guardado solo en este dispositivo.' : 'Stored locally on this device only.'
    const closeAria = locale === 'pt' ? 'Fechar' : locale === 'es' ? 'Cerrar' : 'Close'

    container.classList.remove('hidden')
    container.innerHTML = `
      <div class="sp-modal-backdrop" id="sp-modal-bg">
        <div class="sp-modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
          <div class="sp-modal-head">
            <div>
              <h3>${escapeHtml(title)}</h3>
              <p>${escapeHtml(sub)}</p>
            </div>
            <button type="button" class="sp-round-btn" id="sp-modal-close" aria-label="${escapeHtml(closeAria)}">✕</button>
          </div>
          <form id="sp-mem-form" class="sp-mem-form">
            <div class="sp-mem-row">
              <input type="text" id="sp-mem-author" class="sp-scan-input" placeholder="${locale === 'pt' ? 'O teu nome' : locale === 'es' ? 'Tu nombre' : 'Your name'}" maxlength="28" />
              <input type="text" id="sp-mem-tag" class="sp-scan-input" placeholder="${locale === 'pt' ? 'Ex.: Pai & Filho' : locale === 'es' ? 'Ej.: Padre e Hijo' : 'e.g. Fan / Family'}" maxlength="24" />
            </div>
            <textarea id="sp-mem-text" class="sp-scan-input" rows="2" placeholder="${placeholder}" maxlength="180" required></textarea>
            <button type="submit" class="sp-btn-primary" style="width:100%; margin-top:6px;">
              ${locale === 'pt' ? 'Guardar memória neste telemóvel' : locale === 'es' ? 'Guardar memoria en este móvil' : 'Save memory on this device'}
            </button>
            <p class="sp-map-note" style="margin:6px 0 0;">${escapeHtml(localNote)}</p>
          </form>
          <div class="sp-mem-list">
            ${
              items.length
                ? items.map(m => `
                  <article class="sp-mem-item">
                    <div class="sp-mem-meta">
                      <strong>${escapeHtml(m.author)}</strong>
                      <span>${escapeHtml(m.tag)}</span>
                      ${m.isStarter ? '' : `<button type="button" class="sp-mem-del" data-del="${escapeHtml(m.id)}" aria-label="${locale === 'pt' ? 'Apagar' : locale === 'es' ? 'Borrar' : 'Delete'}">✕</button>`}
                    </div>
                    <p>“${escapeHtml(m.text)}”</p>
                  </article>
                `).join('')
                : `<p class="sp-map-note">${locale === 'pt' ? 'Sê o primeiro a deixar uma memória para esta lenda!' : locale === 'es' ? '¡Sé el primero en dejar una memoria!' : 'Be the first to share a memory for this legend!'}</p>`
            }
          </div>
        </div>
      </div>
    `
    container.querySelector('#sp-modal-close')?.addEventListener('click', onClose)
    container.querySelector('#sp-modal-bg')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) onClose()
    })
    container.querySelector('#sp-mem-form')?.addEventListener('submit', (e) => {
      e.preventDefault()
      const author = (container.querySelector('#sp-mem-author') as HTMLInputElement).value
      const tag = (container.querySelector('#sp-mem-tag') as HTMLInputElement).value
      const text = (container.querySelector('#sp-mem-text') as HTMLTextAreaElement).value
      if (addMemory(legend.id, author, tag, text)) {
        playDiscoveryChime()
        render()
      }
    })
    container.querySelectorAll<HTMLButtonElement>('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.del) deleteMemory(btn.dataset.del)
        playTap()
        render()
      })
    })
  }
  render()
}

export interface ExtrasHubOptions {
  container: HTMLElement
  legends: LegendData[]
  passport: PassportState
  locale: Locale
  juniorMode: boolean
  onToggleJunior: () => void
  onSoundChange?: () => void
  onOpenDailyFact: () => void
  onOpenLegend: (id: string) => void
  onClose: () => void
}

export function openExtrasHubModal(opts: ExtrasHubOptions): void {
  const { container, legends, passport, locale } = opts
  let tab: 'hub' | 'dream' | 'matchday' | 'junior' = 'hub'
  let theme: PosterTheme = 'alvalade'
  let dreamTitle = locale === 'pt' ? 'A Minha Equipa de Sonho' : locale === 'es' ? 'Mi Equipo de Ensueño' : 'My Dream Squad'
  let childName = ''
  let favLegendId = passport.discovered[0] || legends[0]?.id || ''

  // Initialize 5 role slots smartly using legend defaults
  const roleSelections: Record<string, string> = {}
  POSTER_ROLES.forEach((r, idx) => {
    const fallback = legends.find(l => l.id === r.defaultId)?.id || legends[idx]?.id || legends[0]?.id || ''
    roleSelections[r.key] = fallback
  })

  let posterBlob: Blob | null = null
  let posterUrl: string | null = null
  let certBlob: Blob | null = null
  let certUrl: string | null = null

  const revokeUrls = () => {
    if (posterUrl) { URL.revokeObjectURL(posterUrl); posterUrl = null }
    if (certUrl) { URL.revokeObjectURL(certUrl); certUrl = null }
    posterBlob = null
    certBlob = null
  }

  const close = () => {
    revokeUrls()
    opts.onClose()
  }

  const render = () => {
    const title = locale === 'pt' ? 'Experiências Extra' : locale === 'es' ? 'Experiencias Extra' : 'Extra Experiences'
    const backLbl = locale === 'pt' ? 'Voltar' : locale === 'es' ? 'Volver' : 'Back'
    const closeAria = locale === 'pt' ? 'Fechar' : locale === 'es' ? 'Cerrar' : 'Close'
    const savePngLbl = locale === 'pt' ? 'Guardar PNG' : locale === 'es' ? 'Guardar PNG' : 'Save PNG'
    const shareLbl = locale === 'pt' ? 'Partilhar' : locale === 'es' ? 'Compartir' : 'Share'

    let bodyHtml = ''
    if (tab === 'hub') {
      const muted = isSoundMuted()
      bodyHtml = `
        <div class="sp-extras-grid">
          <button type="button" class="sp-extra-tile" id="sp-ex-fact">
            <span>✦</span>
            <strong>${locale === 'pt' ? 'Efeméride do Dia' : locale === 'es' ? 'Efeméride del Día' : 'Daily Milestone'}</strong>
            <small>${locale === 'pt' ? `${CLUB_FACTS.length} datas históricas do clube` : locale === 'es' ? `${CLUB_FACTS.length} fechas históricas del club` : `${CLUB_FACTS.length} verified club milestones`}</small>
          </button>
          <button type="button" class="sp-extra-tile" id="sp-ex-dream">
            <span>🏆</span>
            <strong>${locale === 'pt' ? 'Equipa de Sonho' : locale === 'es' ? 'Equipo de Ensueño' : 'Dream Squad'}</strong>
            <small>${locale === 'pt' ? '5 posições · 3 temas retro' : locale === 'es' ? '5 puestos · 3 temas retro' : '5 roles · 3 retro themes'}</small>
          </button>
          <button type="button" class="sp-extra-tile" id="sp-ex-match">
            <span>⚡</span>
            <strong>${locale === 'pt' ? 'Rotas Dia de Jogo' : locale === 'es' ? 'Rutas Día de Partido' : 'Matchday Loops'}</strong>
            <small>${locale === 'pt' ? 'Percursos rápidos de 10 min' : locale === 'es' ? 'Rutas express de 10 min' : '10-minute express trails'}</small>
          </button>
          <button type="button" class="sp-extra-tile" id="sp-ex-junior">
            <span>🦁</span>
            <strong>${locale === 'pt' ? 'Caça ao Leão (Júnior)' : locale === 'es' ? 'Caza del León (Júnior)' : 'Lion Hunt (Junior)'}</strong>
            <small>${locale === 'pt' ? 'Histórias simples + Certificado' : locale === 'es' ? 'Historias + Certificado' : 'Kid stories + Certificate'}</small>
          </button>
        </div>
        <div class="sp-extras-status-row">
          <button type="button" class="sp-feat-chip${!muted ? ' active' : ''}" id="sp-hub-sound">
            ${muted ? '🔇' : '🔊'} ${locale === 'pt' ? (muted ? 'Som desligado' : 'Som ativo') : locale === 'es' ? (muted ? 'Sonido apagado' : 'Sonido activo') : (muted ? 'Sound muted' : 'Sound on')}
          </button>
          <button type="button" class="sp-feat-chip${opts.juniorMode ? ' active' : ''}" id="sp-hub-junior">
            🦁 ${locale === 'pt' ? 'Modo Júnior' : locale === 'es' ? 'Modo Júnior' : 'Junior Mode'}: ${opts.juniorMode ? 'ON' : 'OFF'}
          </button>
        </div>
      `
    } else if (tab === 'dream') {
      const canShare = posterBlob ? canShareBlob(posterBlob, 'sporting-equipa-sonho.png') : false
      bodyHtml = `
        <button type="button" class="sp-nav-btn" id="sp-ex-back">‹ ${escapeHtml(backLbl)}</button>
        <div class="sp-theme-row">
          ${(['alvalade', 'stromp', 'retro'] as PosterTheme[]).map((th) => {
            const lbl = th === 'alvalade' ? 'Alvalade 2026' : th === 'stromp' ? 'Clássico Stromp' : 'Cromo 1970'
            return `<button type="button" class="sp-topic-chip${theme === th ? ' active' : ''}" data-theme="${th}">${lbl}</button>`
          }).join('')}
        </div>
        <div class="sp-roles-grid">
          ${POSTER_ROLES.map(r => `
            <label class="sp-role-row">
              <span>${escapeHtml(pickText(r.label, locale))}</span>
              <select class="sp-role-select" data-role="${r.key}">
                ${legends.map(l => `<option value="${escapeHtml(l.id)}"${roleSelections[r.key] === l.id ? ' selected' : ''}>${escapeHtml(l.name)}</option>`).join('')}
              </select>
            </label>
          `).join('')}
        </div>
        <input type="text" id="sp-dream-title" class="sp-scan-input" value="${escapeHtml(dreamTitle)}" maxlength="28" />
        <button type="button" class="sp-btn-primary" id="sp-dream-gen" style="width:100%; margin-top:10px;">
          ${locale === 'pt' ? 'Gerar Póster PNG' : locale === 'es' ? 'Generar Póster PNG' : 'Generate PNG Poster'}
        </button>
        ${
          posterUrl
            ? `
              <img class="sp-photo-preview" src="${posterUrl}" alt="Poster" style="margin-top:10px;" />
              <div class="sp-modal-actions">
                ${canShare ? `<button type="button" class="sp-btn-primary" id="sp-dream-share">${escapeHtml(shareLbl)}</button>` : ''}
                <a class="${canShare ? 'sp-btn-secondary' : 'sp-btn-primary'}" href="${posterUrl}" download="sporting-equipa-sonho.png" style="text-align:center;text-decoration:none;">${escapeHtml(savePngLbl)}</a>
              </div>
            `
            : ''
        }
      `
    } else if (tab === 'matchday') {
      bodyHtml = `
        <button type="button" class="sp-nav-btn" id="sp-ex-back" style="margin-bottom:10px;">‹ ${escapeHtml(backLbl)}</button>
        <div class="sp-passport-grid">
          ${MATCHDAY_TRAILS.map((tr) => {
            const done = tr.legendIds.filter(id => passport.discovered.includes(id)).length
            const pct = Math.round((done / tr.legendIds.length) * 100)
            const nextId = tr.legendIds.find(id => !passport.discovered.includes(id)) || tr.legendIds[0]
            return `
              <div class="sp-trail-card">
                <div class="sp-map-detail-head">
                  <div>
                    <span class="sp-map-zone">${tr.icon} ${tr.durationMin} MIN · ${done}/${tr.legendIds.length}</span>
                    <strong>${escapeHtml(pickText(tr.title, locale))}</strong>
                    <span class="sp-map-sub">${escapeHtml(pickText(tr.subtitle, locale))}</span>
                  </div>
                  <button type="button" class="sp-btn-primary" data-trail-go="${escapeHtml(nextId)}" style="flex:0 0 auto; padding:8px 12px; font-size:11.5px;">${locale === 'pt' ? 'Ir' : locale === 'es' ? 'Ir' : 'Go'} →</button>
                </div>
                <div class="sp-passport-bar" style="margin:8px 0 0;"><div style="width:${pct}%"></div></div>
              </div>
            `
          }).join('')}
        </div>
      `
    } else {
      const rankTitle = getJuniorRankTitle(passport.discovered.length, locale)
      const canShare = certBlob ? canShareBlob(certBlob, 'certificado-explorador-sporting.png') : false
      bodyHtml = `
        <button type="button" class="sp-nav-btn" id="sp-ex-back" style="margin-bottom:10px;">‹ ${escapeHtml(backLbl)}</button>
        <div class="sp-trail-card" style="margin-bottom:10px;">
          <div class="sp-map-detail-head">
            <div>
              <strong>🦁 ${locale === 'pt' ? 'Modo Explorador Júnior' : locale === 'es' ? 'Modo Explorador Júnior' : 'Junior Explorer Mode'}</strong>
              <span class="sp-map-sub">${locale === 'pt' ? 'Ativa histórias curtas, «Sabias que…?» e quizzes fáceis nas 25 lendas.' : locale === 'es' ? 'Activa historias cortas y quizzes fáciles en las 25 leyendas.' : 'Turns on kid-friendly stories, fun facts & quizzes for all 25 legends.'}</span>
            </div>
            <button type="button" class="${opts.juniorMode ? 'sp-btn-primary' : 'sp-btn-secondary'}" id="sp-jr-toggle" style="flex:0 0 auto; padding:7px 12px; font-size:11.5px;">
              ${opts.juniorMode ? 'ON' : 'OFF'}
            </button>
          </div>
          <div class="sp-junior-rank-line">★ ${escapeHtml(rankTitle)} · ${passport.discovered.length}/${legends.length}</div>
        </div>
        <input type="text" id="sp-jr-name" class="sp-scan-input" value="${escapeHtml(childName)}" placeholder="${locale === 'pt' ? 'Nome da criança / explorador' : locale === 'es' ? 'Nombre del explorador' : 'Child’s name'}" maxlength="26" style="margin-top:0;" />
        <label class="sp-role-row" style="margin-top:8px;">
          <span>${locale === 'pt' ? 'Lenda favorita' : locale === 'es' ? 'Leyenda favorita' : 'Favorite legend'}</span>
          <select class="sp-role-select" id="sp-jr-fav">
            ${legends.map(l => `<option value="${escapeHtml(l.id)}"${favLegendId === l.id ? ' selected' : ''}>${escapeHtml(l.name)}</option>`).join('')}
          </select>
        </label>
        <button type="button" class="sp-btn-primary" id="sp-jr-gen" style="width:100%; margin-top:10px;">
          ${locale === 'pt' ? 'Gerar Certificado PNG' : locale === 'es' ? 'Generar Certificado PNG' : 'Generate Certificate PNG'}
        </button>
        ${
          certUrl
            ? `
              <img class="sp-photo-preview" src="${certUrl}" alt="Certificado" style="margin-top:10px;" />
              <div class="sp-modal-actions">
                ${canShare ? `<button type="button" class="sp-btn-primary" id="sp-jr-share">${escapeHtml(shareLbl)}</button>` : ''}
                <a class="${canShare ? 'sp-btn-secondary' : 'sp-btn-primary'}" href="${certUrl}" download="certificado-explorador-sporting.png" style="text-align:center;text-decoration:none;">${escapeHtml(savePngLbl)}</a>
              </div>
            `
            : ''
        }
      `
    }

    container.classList.remove('hidden')
    container.innerHTML = `
      <div class="sp-modal-backdrop" id="sp-modal-bg">
        <div class="sp-modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
          <div class="sp-modal-head">
            <div>
              <h3>✦ ${escapeHtml(title)}</h3>
              <p>Sporting CP · 1906 – ${new Date().getFullYear()}</p>
            </div>
            <button type="button" class="sp-round-btn" id="sp-modal-close" aria-label="${escapeHtml(closeAria)}">✕</button>
          </div>
          ${bodyHtml}
        </div>
      </div>
    `

    container.querySelector('#sp-modal-close')?.addEventListener('click', close)
    container.querySelector('#sp-modal-bg')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) close()
    })
    container.querySelector('#sp-ex-back')?.addEventListener('click', () => { playTap(); tab = 'hub'; render() })
    container.querySelector('#sp-ex-fact')?.addEventListener('click', () => { playTap(); revokeUrls(); opts.onOpenDailyFact() })
    container.querySelector('#sp-ex-dream')?.addEventListener('click', () => { playTap(); tab = 'dream'; render() })
    container.querySelector('#sp-ex-match')?.addEventListener('click', () => { playTap(); tab = 'matchday'; render() })
    container.querySelector('#sp-ex-junior')?.addEventListener('click', () => { playTap(); tab = 'junior'; render() })
    container.querySelector('#sp-hub-sound')?.addEventListener('click', () => {
      toggleSoundMuted()
      opts.onSoundChange?.()
      render()
    })
    container.querySelector('#sp-hub-junior')?.addEventListener('click', () => {
      opts.onToggleJunior()
      render()
    })

    container.querySelectorAll<HTMLButtonElement>('[data-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playTap()
        theme = btn.dataset.theme as PosterTheme
        render()
      })
    })
    container.querySelectorAll<HTMLSelectElement>('[data-role]').forEach((sel) => {
      sel.addEventListener('change', () => {
        if (sel.dataset.role) roleSelections[sel.dataset.role] = sel.value
      })
    })
    container.querySelector('#sp-dream-title')?.addEventListener('input', (e) => {
      dreamTitle = (e.target as HTMLInputElement).value
    })
    container.querySelector('#sp-dream-gen')?.addEventListener('click', async () => {
      const slots = POSTER_ROLES.map((r) => ({
        roleLabel: pickText(r.label, locale),
        legend: legends.find(l => l.id === roleSelections[r.key]) || legends[0],
      }))
      const blob = await generateDreamTeamPoster(slots, dreamTitle || 'Equipa de Sonho', theme, locale)
      if (posterUrl) URL.revokeObjectURL(posterUrl)
      posterBlob = blob
      posterUrl = URL.createObjectURL(blob)
      playDiscoveryChime()
      render()
    })
    container.querySelector('#sp-dream-share')?.addEventListener('click', () => {
      if (posterBlob) shareBlob(posterBlob, 'sporting-equipa-sonho.png', dreamTitle, 'Museu Sporting AR')
    })

    container.querySelectorAll<HTMLButtonElement>('[data-trail-go]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.trailGo
        if (id) {
          playDiscoveryChime()
          close()
          opts.onOpenLegend(id)
        }
      })
    })

    container.querySelector('#sp-jr-toggle')?.addEventListener('click', () => {
      opts.onToggleJunior()
      render()
    })
    container.querySelector('#sp-jr-name')?.addEventListener('input', (e) => {
      childName = (e.target as HTMLInputElement).value
    })
    container.querySelector('#sp-jr-fav')?.addEventListener('change', (e) => {
      favLegendId = (e.target as HTMLSelectElement).value
    })
    container.querySelector('#sp-jr-gen')?.addEventListener('click', async () => {
      const fav = legends.find(l => l.id === favLegendId) || null
      const blob = await generateJuniorCertificate(childName, passport.discovered.length, legends.length, fav, locale)
      if (certUrl) URL.revokeObjectURL(certUrl)
      certBlob = blob
      certUrl = URL.createObjectURL(blob)
      playDiscoveryChime()
      render()
    })
    container.querySelector('#sp-jr-share')?.addEventListener('click', () => {
      if (certBlob) shareBlob(certBlob, 'certificado-explorador-sporting.png', 'Certificado Júnior Sporting', 'Museu Sporting AR')
    })
  }

  render()
}
