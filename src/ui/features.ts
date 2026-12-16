import { CLUB_FACTS, formatYearsAgoLine, MATCHDAY_TRAILS, pickDailyFact, type ClubFact } from '../data/trivia'
import { addMemory, deleteMemory, getMemoriesForLegend } from '../core/memories'
import { pickText } from '../core/i18n'
import type { LegendData, Locale, PassportState } from '../types'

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

async function generateDreamTeamPoster(legends: LegendData[], titleText: string, locale: Locale): Promise<Blob> {
  const W = 1080, H = 1350
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  // Rich retro Alvalade green-stripes background
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#073522')
  bg.addColorStop(1, '#020e09')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = 'rgba(255,255,255,0.03)'
  for (let y = 0; y < H; y += 84) {
    ctx.fillRect(0, y, W, 36)
  }

  // Gold double museum frame
  ctx.strokeStyle = '#E6C25A'
  ctx.lineWidth = 6
  ctx.strokeRect(32, 32, W - 64, H - 64)
  ctx.strokeStyle = 'rgba(74,222,128,0.45)'
  ctx.lineWidth = 2
  ctx.strokeRect(46, 46, W - 92, H - 92)

  // 2026 Sporting crest medallion
  const crest = await loadImgSafe('./assets/sporting-crest.svg')
  ctx.beginPath()
  ctx.arc(W / 2, 146, 68, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255,255,255,0.96)'
  ctx.fill()
  ctx.lineWidth = 4
  ctx.strokeStyle = '#E6C25A'
  ctx.stroke()
  if (crest) {
    const r = crest.naturalWidth / Math.max(1, crest.naturalHeight)
    const maxD = 102
    const dw = r >= 1 ? maxD : maxD * r
    const dh = r >= 1 ? maxD / r : maxD
    ctx.drawImage(crest, W / 2 - dw / 2, 146 - dh / 2, dw, dh)
  }

  // Title header
  ctx.textAlign = 'center'
  ctx.fillStyle = '#E6C25A'
  ctx.font = '800 22px system-ui, -apple-system, sans-serif'
  ctx.fillText('MUSEU SPORTING AR · ALVALADE', W / 2, 254)
  ctx.fillStyle = '#ffffff'
  ctx.font = '800 50px system-ui, -apple-system, sans-serif'
  ctx.fillText(titleText.slice(0, 28), W / 2, 316)

  // Cards grid (up to 5 legends in retro Panini style!)
  const positions = [
    { x: 540, y: 550 },
    { x: 255, y: 790 },
    { x: 825, y: 790 },
    { x: 255, y: 1090 },
    { x: 825, y: 1090 },
  ]
  const cardW = 300, cardH = 240

  for (let i = 0; i < Math.min(5, legends.length); i += 1) {
    const leg = legends[i]
    const pos = positions[i]
    const x = pos.x - cardW / 2
    const y = pos.y - cardH / 2

    ctx.fillStyle = '#0a3a26'
    ctx.strokeStyle = '#E6C25A'
    ctx.lineWidth = 3.5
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
      const ir = img.naturalWidth / Math.max(1, img.naturalHeight)
      const br = (cardW - 24) / 152
      let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight
      if (ir > br) { sw = sh * br; sx = (img.naturalWidth - sw) / 2 }
      else { sh = sw / br; sy = (img.naturalHeight - sh) * 0.16 }
      ctx.drawImage(img, sx, sy, sw, sh, x + 12, y + 12, cardW - 24, 152)
      ctx.restore()
    } else if (crest) {
      ctx.fillStyle = 'rgba(255,255,255,0.92)'
      ctx.beginPath()
      ctx.arc(pos.x, y + 88, 52, 0, Math.PI * 2)
      ctx.fill()
      ctx.drawImage(crest, pos.x - 36, y + 52, 72, 72)
    }

    ctx.fillStyle = '#ffffff'
    ctx.font = '800 22px system-ui, -apple-system, sans-serif'
    ctx.fillText(leg.shortName, pos.x, y + 195)
    ctx.fillStyle = '#4ade80'
    ctx.font = '700 14px system-ui, -apple-system, sans-serif'
    ctx.fillText(`${leg.era} · ${pickText(leg.discipline, locale)}`, pos.x, y + 220, cardW - 20)
  }

  // Footer
  ctx.fillStyle = '#a7f3d0'
  ctx.font = '600 19px system-ui, -apple-system, sans-serif'
  ctx.fillText(`${new Date().toLocaleDateString(locale)} · Sporting CP 1906`, W / 2, H - 64)

  return new Promise((resolve, reject) => {
    canvas.toBlob(b => (b ? resolve(b) : reject(new Error('poster failed'))), 'image/png', 0.95)
  })
}

async function generateJuniorCertificate(childName: string, discoveredCount: number, totalCount: number, locale: Locale): Promise<Blob> {
  const W = 1200, H = 850
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  const bg = ctx.createRadialGradient(W / 2, H * 0.35, 80, W / 2, H / 2, 760)
  bg.addColorStop(0, '#0d4e32')
  bg.addColorStop(1, '#041a11')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  ctx.strokeStyle = '#E6C25A'
  ctx.lineWidth = 10
  ctx.strokeRect(34, 34, W - 68, H - 68)
  ctx.strokeStyle = 'rgba(74,222,128,0.5)'
  ctx.lineWidth = 3
  ctx.strokeRect(54, 54, W - 108, H - 108)

  const crest = await loadImgSafe('./assets/sporting-crest.svg')
  ctx.beginPath()
  ctx.arc(W / 2, 165, 72, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255,255,255,0.96)'
  ctx.fill()
  ctx.lineWidth = 4
  ctx.strokeStyle = '#E6C25A'
  ctx.stroke()
  if (crest) {
    const r = crest.naturalWidth / Math.max(1, crest.naturalHeight)
    const maxD = 108
    const dw = r >= 1 ? maxD : maxD * r
    const dh = r >= 1 ? maxD / r : maxD
    ctx.drawImage(crest, W / 2 - dw / 2, 165 - dh / 2, dw, dh)
  }

  ctx.textAlign = 'center'
  ctx.fillStyle = '#E6C25A'
  ctx.font = '800 24px system-ui, -apple-system, sans-serif'
  ctx.fillText(locale === 'pt' ? 'CAÇA AO LEÃO · MUSEU SPORTING AR' : locale === 'es' ? 'CAZA DEL LEÓN · MUSEO SPORTING AR' : 'LION HUNT · SPORTING MUSEUM AR', W / 2, 286)

  ctx.fillStyle = '#ffffff'
  ctx.font = '800 44px system-ui, -apple-system, sans-serif'
  ctx.fillText(locale === 'pt' ? 'Certificado de Explorador Júnior' : locale === 'es' ? 'Certificado de Explorador Júnior' : 'Junior Explorer Certificate', W / 2, 354)

  ctx.fillStyle = '#a7f3d0'
  ctx.font = '600 24px system-ui, -apple-system, sans-serif'
  ctx.fillText(locale === 'pt' ? 'Conferido com orgulho a' : locale === 'es' ? 'Otorgado con orgullo a' : 'Proudly awarded to', W / 2, 424)

  ctx.fillStyle = '#f9e8a2'
  ctx.font = '800 60px system-ui, -apple-system, sans-serif'
  ctx.fillText((childName.trim() || 'Pequeno Leão').slice(0, 26), W / 2, 504)

  ctx.strokeStyle = 'rgba(230,194,90,0.65)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(280, 526)
  ctx.lineTo(W - 280, 526)
  ctx.stroke()

  ctx.fillStyle = '#ffffff'
  ctx.font = '700 28px system-ui, -apple-system, sans-serif'
  const line =
    locale === 'pt'
      ? `Descobriu ${discoveredCount} de ${totalCount} lendas em Alvalade!`
      : locale === 'es'
        ? `¡Descubrió ${discoveredCount} de ${totalCount} leyendas en Alvalade!`
        : `Discovered ${discoveredCount} of ${totalCount} legends in Alvalade!`
  ctx.fillText(line, W / 2, 594)

  ctx.fillStyle = '#4ade80'
  ctx.font = '700 22px system-ui, -apple-system, sans-serif'
  ctx.fillText('Esforço · Dedicação · Devoção · Glória', W / 2, 668)

  ctx.fillStyle = 'rgba(220,238,228,0.75)'
  ctx.font = '600 18px system-ui, -apple-system, sans-serif'
  ctx.fillText(new Date().toLocaleDateString(locale), W / 2, 740)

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
    const btnExplore = locale === 'pt' ? 'Descobrir esta Lenda' : locale === 'es' ? 'Descubrir Leyenda' : 'Explore Legend'
    const btnNext = locale === 'pt' ? 'Outra curiosidade' : locale === 'es' ? 'Otra curiosidad' : 'Another fact'
    const btnClose = locale === 'pt' ? 'Explorar AR' : locale === 'es' ? 'Explorar AR' : 'Start AR'

    container.classList.remove('hidden')
    container.innerHTML = `
      <div class="sp-modal-backdrop" id="sp-modal-bg">
        <div class="sp-modal sp-fact-modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(pickText(fact.title, locale))}">
          <div class="sp-fact-crest-row">
            <span class="sp-crest-badge"><img src="./assets/sporting-crest.svg" alt="Sporting CP" /></span>
            <span class="sp-fact-badge">${escapeHtml(pickText(fact.badge, locale))}</span>
            <button type="button" class="sp-round-btn" id="sp-modal-close" aria-label="Fechar" style="margin-left:auto;">✕</button>
          </div>
          <div class="sp-fact-years">${escapeHtml(yearsLine)}</div>
          <h3 class="sp-fact-title">${escapeHtml(pickText(fact.title, locale))}</h3>
          <p class="sp-fact-body">${escapeHtml(pickText(fact.body, locale))}</p>
          <div class="sp-modal-actions">
            ${fact.linkedLegendId ? `<button type="button" class="sp-btn-primary" id="sp-fact-explore">${escapeHtml(btnExplore)}</button>` : ''}
            <button type="button" class="sp-btn-secondary" id="sp-fact-next">↻ ${escapeHtml(btnNext)}</button>
            <button type="button" class="sp-btn-secondary" id="sp-fact-go">${escapeHtml(btnClose)}</button>
          </div>
        </div>
      </div>
    `
    container.querySelector('#sp-modal-close')?.addEventListener('click', onClose)
    container.querySelector('#sp-fact-go')?.addEventListener('click', onClose)
    container.querySelector('#sp-modal-bg')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) onClose()
    })
    container.querySelector('#sp-fact-next')?.addEventListener('click', () => {
      idx = (idx + 1) % CLUB_FACTS.length
      render()
    })
    container.querySelector('#sp-fact-explore')?.addEventListener('click', () => {
      if (fact.linkedLegendId) onExploreLegend(fact.linkedLegendId)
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

    container.classList.remove('hidden')
    container.innerHTML = `
      <div class="sp-modal-backdrop" id="sp-modal-bg">
        <div class="sp-modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
          <div class="sp-modal-head">
            <div>
              <h3>${escapeHtml(title)}</h3>
              <p>${escapeHtml(sub)}</p>
            </div>
            <button type="button" class="sp-round-btn" id="sp-modal-close" aria-label="Fechar">✕</button>
          </div>
          <form id="sp-mem-form" class="sp-mem-form">
            <div class="sp-mem-row">
              <input type="text" id="sp-mem-author" class="sp-scan-input" placeholder="${locale === 'pt' ? 'O teu nome' : locale === 'es' ? 'Tu nombre' : 'Your name'}" maxlength="28" />
              <input type="text" id="sp-mem-tag" class="sp-scan-input" placeholder="${locale === 'pt' ? 'Ex.: Pai & Filho' : locale === 'es' ? 'Ej.: Padre e Hijo' : 'e.g. Fan / Family'}" maxlength="24" />
            </div>
            <textarea id="sp-mem-text" class="sp-scan-input" rows="2" placeholder="${placeholder}" maxlength="180" required></textarea>
            <button type="submit" class="sp-btn-primary" style="width:100%; margin-top:6px;">
              ${locale === 'pt' ? 'Publicar memória (local)' : locale === 'es' ? 'Publicar memoria (local)' : 'Post memory (local)'}
            </button>
          </form>
          <div class="sp-mem-list">
            ${
              items.length
                ? items.map(m => `
                  <article class="sp-mem-item">
                    <div class="sp-mem-meta">
                      <strong>${escapeHtml(m.author)}</strong>
                      <span>${escapeHtml(m.tag)}</span>
                      ${m.isStarter ? '' : `<button type="button" class="sp-mem-del" data-del="${escapeHtml(m.id)}" aria-label="Apagar">✕</button>`}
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
        render()
      }
    })
    container.querySelectorAll<HTMLButtonElement>('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.del) deleteMemory(btn.dataset.del)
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
  onOpenDailyFact: () => void
  onOpenLegend: (id: string) => void
  onClose: () => void
}

export function openExtrasHubModal(opts: ExtrasHubOptions): void {
  const { container, legends, passport, locale } = opts
  let tab: 'hub' | 'dream' | 'matchday' | 'junior' = 'hub'
  const selectedIds = new Set<string>(passport.discovered.slice(0, 5))
  let posterUrl: string | null = null
  let certUrl: string | null = null

  const revokeUrls = () => {
    if (posterUrl) { URL.revokeObjectURL(posterUrl); posterUrl = null }
    if (certUrl) { URL.revokeObjectURL(certUrl); certUrl = null }
  }

  const close = () => {
    revokeUrls()
    opts.onClose()
  }

  const render = () => {
    const title = locale === 'pt' ? 'Experiências Extra' : locale === 'es' ? 'Experiencias Extra' : 'Extra Experiences'

    let bodyHtml = ''
    if (tab === 'hub') {
      bodyHtml = `
        <div class="sp-extras-grid">
          <button type="button" class="sp-extra-tile" id="sp-ex-fact">
            <span>✦</span>
            <strong>${locale === 'pt' ? 'Efeméride do Dia' : locale === 'es' ? 'Efeméride del Día' : 'Daily Milestone'}</strong>
            <small>${locale === 'pt' ? 'Aniversários e recordes do clube' : locale === 'es' ? 'Aniversarios y récords' : 'Club anniversaries & records'}</small>
          </button>
          <button type="button" class="sp-extra-tile" id="sp-ex-dream">
            <span>🏆</span>
            <strong>${locale === 'pt' ? 'Equipa de Sonho' : locale === 'es' ? 'Equipo de Ensueño' : 'Dream Squad'}</strong>
            <small>${locale === 'pt' ? 'Cria e partilha o teu póster retro' : locale === 'es' ? 'Crea tu póster retro' : 'Build your retro poster'}</small>
          </button>
          <button type="button" class="sp-extra-tile" id="sp-ex-match">
            <span>⚡</span>
            <strong>${locale === 'pt' ? 'Rotas Dia de Jogo' : locale === 'es' ? 'Rutas Día de Partido' : 'Matchday Loops'}</strong>
            <small>${locale === 'pt' ? 'Percursos rápidos de 10 minutos' : locale === 'es' ? 'Rutas express de 10 min' : '10-minute express trails'}</small>
          </button>
          <button type="button" class="sp-extra-tile" id="sp-ex-junior">
            <span>🦁</span>
            <strong>${locale === 'pt' ? 'Caça ao Leão (Júnior)' : locale === 'es' ? 'Caza del León (Júnior)' : 'Lion Hunt (Junior)'}</strong>
            <small>${locale === 'pt' ? 'Certificado digital para crianças' : locale === 'es' ? 'Certificado digital infantil' : 'Digital kids certificate'}</small>
          </button>
        </div>
      `
    } else if (tab === 'dream') {
      const unlocked = legends.filter(l => passport.discovered.includes(l.id))
      const pool = unlocked.length >= 1 ? unlocked : legends.slice(0, 5)
      if (!selectedIds.size) pool.slice(0, 5).forEach(l => selectedIds.add(l.id))
      bodyHtml = `
        <button type="button" class="sp-nav-btn" id="sp-ex-back">‹ ${locale === 'pt' ? 'Voltar' : locale === 'es' ? 'Volver' : 'Back'}</button>
        <p class="sp-map-note" style="margin:8px 0; text-align:left;">
          ${locale === 'pt' ? `Escolhe até 5 lendas para o teu póster retro (${selectedIds.size}/5):` : locale === 'es' ? `Elige hasta 5 leyendas para tu póster (${selectedIds.size}/5):` : `Pick up to 5 legends for your retro poster (${selectedIds.size}/5):`}
        </p>
        <div class="sp-quick-chips" style="margin-bottom:10px;">
          ${pool.map(l => `<button type="button" class="sp-topic-chip${selectedIds.has(l.id) ? ' active' : ''}" data-pick="${escapeHtml(l.id)}">${escapeHtml(l.shortName)}</button>`).join('')}
        </div>
        <input type="text" id="sp-dream-title" class="sp-scan-input" value="${locale === 'pt' ? 'A Minha Equipa de Sonho' : locale === 'es' ? 'Mi Equipo de Ensueño' : 'My Dream Squad'}" maxlength="28" style="margin-top:0;" />
        <button type="button" class="sp-btn-primary" id="sp-dream-gen" style="width:100%; margin-top:10px;">
          ${locale === 'pt' ? 'Gerar Póster PNG' : locale === 'es' ? 'Generar Póster PNG' : 'Generate PNG Poster'}
        </button>
        ${posterUrl ? `<img class="sp-photo-preview" src="${posterUrl}" alt="Poster" style="margin-top:10px;" /><div class="sp-modal-actions"><a class="sp-btn-primary" href="${posterUrl}" download="sporting-equipa-sonho.png" style="text-align:center;text-decoration:none;">Guardar PNG</a></div>` : ''}
      `
    } else if (tab === 'matchday') {
      bodyHtml = `
        <button type="button" class="sp-nav-btn" id="sp-ex-back" style="margin-bottom:10px;">‹ ${locale === 'pt' ? 'Voltar' : locale === 'es' ? 'Volver' : 'Back'}</button>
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
                  <button type="button" class="sp-btn-primary" data-trail-go="${escapeHtml(nextId)}" style="flex:0 0 auto; padding:8px 12px; font-size:11.5px;">${locale === 'pt' ? 'Ir' : 'Go'} →</button>
                </div>
                <div class="sp-passport-bar" style="margin:8px 0 0;"><div style="width:${pct}%"></div></div>
              </div>
            `
          }).join('')}
        </div>
      `
    } else {
      bodyHtml = `
        <button type="button" class="sp-nav-btn" id="sp-ex-back" style="margin-bottom:10px;">‹ ${locale === 'pt' ? 'Voltar' : locale === 'es' ? 'Volver' : 'Back'}</button>
        <div class="sp-trail-card" style="margin-bottom:10px;">
          <div class="sp-map-detail-head">
            <div>
              <strong>🦁 ${locale === 'pt' ? 'Modo Explorador Júnior' : locale === 'es' ? 'Modo Explorador Júnior' : 'Junior Explorer Mode'}</strong>
              <span class="sp-map-sub">${locale === 'pt' ? 'Linguagem divertida e pistas com estrelas para os mais novos.' : locale === 'es' ? 'Experiencia amigable para los más pequeños.' : 'Friendly star-powered experience for young fans.'}</span>
            </div>
            <button type="button" class="${opts.juniorMode ? 'sp-btn-primary' : 'sp-btn-secondary'}" id="sp-jr-toggle" style="flex:0 0 auto; padding:7px 12px; font-size:11.5px;">
              ${opts.juniorMode ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>
        <input type="text" id="sp-jr-name" class="sp-scan-input" placeholder="${locale === 'pt' ? 'Nome da criança / explorador' : locale === 'es' ? 'Nombre del explorador' : 'Child’s name'}" maxlength="26" style="margin-top:0;" />
        <button type="button" class="sp-btn-primary" id="sp-jr-gen" style="width:100%; margin-top:10px;">
          ${locale === 'pt' ? 'Gerar Certificado PNG' : locale === 'es' ? 'Generar Certificado PNG' : 'Generate Certificate PNG'}
        </button>
        ${certUrl ? `<img class="sp-photo-preview" src="${certUrl}" alt="Certificado" style="margin-top:10px;" /><div class="sp-modal-actions"><a class="sp-btn-primary" href="${certUrl}" download="certificado-explorador-sporting.png" style="text-align:center;text-decoration:none;">Guardar PNG</a></div>` : ''}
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
            <button type="button" class="sp-round-btn" id="sp-modal-close" aria-label="Fechar">✕</button>
          </div>
          ${bodyHtml}
        </div>
      </div>
    `

    container.querySelector('#sp-modal-close')?.addEventListener('click', close)
    container.querySelector('#sp-modal-bg')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) close()
    })
    container.querySelector('#sp-ex-back')?.addEventListener('click', () => { tab = 'hub'; render() })
    container.querySelector('#sp-ex-fact')?.addEventListener('click', () => { revokeUrls(); opts.onOpenDailyFact() })
    container.querySelector('#sp-ex-dream')?.addEventListener('click', () => { tab = 'dream'; render() })
    container.querySelector('#sp-ex-match')?.addEventListener('click', () => { tab = 'matchday'; render() })
    container.querySelector('#sp-ex-junior')?.addEventListener('click', () => { tab = 'junior'; render() })

    container.querySelectorAll<HTMLButtonElement>('[data-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.pick!
        if (selectedIds.has(id)) selectedIds.delete(id)
        else if (selectedIds.size < 5) selectedIds.add(id)
        render()
      })
    })
    container.querySelector('#sp-dream-gen')?.addEventListener('click', async () => {
      const titleInput = (container.querySelector('#sp-dream-title') as HTMLInputElement).value
      const chosen = legends.filter(l => selectedIds.has(l.id))
      if (!chosen.length) return
      const blob = await generateDreamTeamPoster(chosen, titleInput || 'Equipa de Sonho', locale)
      if (posterUrl) URL.revokeObjectURL(posterUrl)
      posterUrl = URL.createObjectURL(blob)
      render()
    })
    container.querySelectorAll<HTMLButtonElement>('[data-trail-go]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.trailGo
        if (id) {
          close()
          opts.onOpenLegend(id)
        }
      })
    })
    container.querySelector('#sp-jr-toggle')?.addEventListener('click', () => {
      opts.onToggleJunior()
      render()
    })
    container.querySelector('#sp-jr-gen')?.addEventListener('click', async () => {
      const name = (container.querySelector('#sp-jr-name') as HTMLInputElement).value
      const blob = await generateJuniorCertificate(name, passport.discovered.length, legends.length, locale)
      if (certUrl) URL.revokeObjectURL(certUrl)
      certUrl = URL.createObjectURL(blob)
      render()
    })
  }

  render()
}
