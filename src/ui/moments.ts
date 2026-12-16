import type { Locale } from '../types'
import { isSoundMuted, playDiscoveryChime, playGoalCheer, playStartGun, playTap, toggleSoundMuted } from '../core/sound'

const SUPPORTED_MOMENTS = new Set([
  'placa-joao-morais',
  'placa-carlos-lopes',
  'placa-francis-obikwelu',
  'placa-patricia-mamona',
  'placa-peyroteo',
  'placa-yazalde',
])

const DURATIONS: Record<string, number> = {
  'placa-joao-morais': 4.2,
  'placa-francis-obikwelu': 14.8,
  'placa-carlos-lopes': 8.2,
  'placa-patricia-mamona': 4.6,
  'placa-peyroteo': 4.4,
  'placa-yazalde': 4.4,
}

// Cumulative matchday distribution summing accurately to 46 goals in 1973/74
const YAZALDE_MD_GOALS = [
  1, 2, 1, 3, 2, 0, 2, 1, 2, 3,
  1, 2, 1, 0, 2, 3, 1, 2, 1, 2,
  1, 0, 2, 1, 3, 2, 1, 2, 1, 1,
]

function escapeHtml(raw: string): string {
  return raw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function drawRunnerSilhouette(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  phase: number,
  color: string,
  scale = 1
): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = 3
  ctx.lineCap = 'round'

  const swing = Math.sin(phase)
  // Head
  ctx.beginPath()
  ctx.arc(3, -18, 4, 0, Math.PI * 2)
  ctx.fill()
  // Torso (leaning forward)
  ctx.beginPath()
  ctx.moveTo(2, -14)
  ctx.lineTo(-2, -4)
  ctx.stroke()
  // Legs
  ctx.beginPath()
  ctx.moveTo(-2, -4)
  ctx.lineTo(-2 + swing * 9, 8)
  ctx.moveTo(-2, -4)
  ctx.lineTo(-2 - swing * 9, 8)
  ctx.stroke()
  // Arms
  ctx.beginPath()
  ctx.moveTo(1, -12)
  ctx.lineTo(1 - swing * 7, -5)
  ctx.moveTo(1, -12)
  ctx.lineTo(1 + swing * 7, -5)
  ctx.stroke()
  ctx.restore()
}

export function hasAnimatedMoment(legendId: string): boolean {
  return SUPPORTED_MOMENTS.has(legendId)
}

export function getMomentButtonLabel(legendId: string, locale: Locale): string {
  const map: Record<Locale, string> = {
    pt: legendId === 'placa-francis-obikwelu' ? 'Correr 9,86s' : 'Reviver Momento',
    en: legendId === 'placa-francis-obikwelu' ? 'Race 9.86s' : 'Replay Moment',
    es: legendId === 'placa-francis-obikwelu' ? 'Correr 9,86s' : 'Revivir Momento',
  }
  return map[locale]
}

export function openAnimatedMomentModal(
  container: HTMLElement,
  legendId: string,
  legendName: string,
  locale: Locale,
  onClose: () => void,
  onSoundChange?: () => void
): () => void {
  let rafId = 0
  let closed = false
  let playing = true
  let elapsed = 0
  let lastNow = performance.now()
  let firedStartSfx = false
  let firedClimaxSfx = false
  const duration = DURATIONS[legendId] || 4.5

  const titles: Record<string, Record<Locale, { title: string; sub: string }>> = {
    'placa-joao-morais': {
      pt: { title: '«Cantinho do Morais» · 1964', sub: 'Finalíssima da Taça das Taças vs MTK Budapeste' },
      en: { title: '“Cantinho do Morais” · 1964', sub: 'Cup Winners’ Cup Final replay vs MTK Budapest' },
      es: { title: '«Cantinho do Morais» · 1964', sub: 'Final de la Recopa ante el MTK Budapest' },
    },
    'placa-carlos-lopes': {
      pt: { title: 'Maratona · 2:07:12 (1985)', sub: 'Roterdão · 3:01 min/km vs corredor amador (6:00 min/km)' },
      en: { title: 'Marathon · 2:07:12 (1985)', sub: 'Rotterdam · 3:01 min/km vs everyday runner (6:00 min/km)' },
      es: { title: 'Maratón · 2:07:12 (1985)', sub: 'Róterdam · 3:01 min/km vs corredor aficionado (6:00 min/km)' },
    },
    'placa-francis-obikwelu': {
      pt: { title: '100 m Atenas · 9,86 s', sub: 'Tempo real vs corredor amador (14,5 s)' },
      en: { title: '100m Athens · 9.86s', sub: 'Real-time race vs amateur runner (14.5s)' },
      es: { title: '100 m Atenas · 9,86 s', sub: 'Tiempo real vs corredor aficionado (14,5 s)' },
    },
    'placa-patricia-mamona': {
      pt: { title: 'Triplo Salto · 15,01 m', sub: 'Hop → Step → Jump · Prata Olímpica Tóquio 2020' },
      en: { title: 'Triple Jump · 15.01m', sub: 'Hop → Step → Jump · Tokyo 2020 Olympic Silver' },
      es: { title: 'Triple Salto · 15,01 m', sub: 'Hop → Step → Jump · Plata Olímpica Tokio 2020' },
    },
    'placa-peyroteo': {
      pt: { title: '544 Golos em 334 Jogos', sub: 'Média imortal de 1,63 golos por jogo oficial' },
      en: { title: '544 Goals in 334 Matches', sub: 'Immortal 1.63 goals-per-game strike rate' },
      es: { title: '544 Goles en 334 Partidos', sub: 'Promedio inmortal de 1,63 goles por partido' },
    },
    'placa-yazalde': {
      pt: { title: 'Bota de Ouro · 46 Golos', sub: 'Época 1973/74 · 30 jornadas até ao recorde' },
      en: { title: 'Golden Shoe · 46 Goals', sub: '1973/74 campaign · 30 matchdays to the record' },
      es: { title: 'Bota de Oro · 46 Goles', sub: 'Liga 1973/74 · 30 jornadas hasta el récord' },
    },
  }

  const ui = {
    close: locale === 'pt' ? 'Fechar' : locale === 'es' ? 'Cerrar' : 'Close',
    replay: locale === 'pt' ? 'Repetir' : locale === 'es' ? 'Repetir' : 'Replay',
    pause: locale === 'pt' ? 'Pausa' : locale === 'es' ? 'Pausa' : 'Pause',
    play: locale === 'pt' ? 'Continuar' : locale === 'es' ? 'Reanudar' : 'Play',
    sound: locale === 'pt' ? 'Som' : locale === 'es' ? 'Sonido' : 'Sound',
    timeline: locale === 'pt' ? 'Linha temporal' : locale === 'es' ? 'Línea temporal' : 'Timeline',
  }

  const meta = titles[legendId]?.[locale] || { title: legendName, sub: '' }

  container.classList.remove('hidden')
  container.innerHTML = `
    <div class="sp-modal-backdrop" id="sp-modal-bg">
      <div class="sp-modal sp-moment-modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(meta.title)}">
        <div class="sp-modal-head">
          <div>
            <h3>${escapeHtml(meta.title)}</h3>
            <p>${escapeHtml(meta.sub)}</p>
          </div>
          <button type="button" class="sp-round-btn" id="sp-modal-close" aria-label="${escapeHtml(ui.close)}">✕</button>
        </div>
        <canvas id="sp-moment-canvas" width="480" height="300" class="sp-moment-canvas"></canvas>
        <div class="sp-moment-scrub-row">
          <span id="sp-moment-cur">0.0s</span>
          <input type="range" min="0" max="1000" value="0" id="sp-moment-scrub" class="sp-tunnel-slider" aria-label="${escapeHtml(ui.timeline)}" />
          <span>${duration.toFixed(1)}s</span>
        </div>
        <div class="sp-modal-actions">
          <button type="button" class="sp-btn-primary" id="sp-moment-toggle">⏸ ${escapeHtml(ui.pause)}</button>
          <button type="button" class="sp-btn-secondary" id="sp-moment-replay">↻ ${escapeHtml(ui.replay)}</button>
          <button type="button" class="sp-btn-secondary" id="sp-moment-mute" style="flex:0 0 auto; min-width:54px;" aria-label="${escapeHtml(ui.sound)}">${isSoundMuted() ? '🔇' : '🔊'}</button>
        </div>
      </div>
    </div>
  `

  const canvas = container.querySelector('#sp-moment-canvas') as HTMLCanvasElement
  const ctx = canvas.getContext('2d')!
  const scrubEl = container.querySelector('#sp-moment-scrub') as HTMLInputElement
  const curTimeEl = container.querySelector('#sp-moment-cur') as HTMLSpanElement
  const toggleBtn = container.querySelector('#sp-moment-toggle') as HTMLButtonElement
  const muteBtn = container.querySelector('#sp-moment-mute') as HTMLButtonElement

  const W = 480
  const H = 300

  const drawMorais = (t: number) => {
    // Rich stadium turf stripes
    ctx.fillStyle = '#03120b'
    ctx.fillRect(0, 0, W, H)

    // Crowd bokeh stand dots along the top
    for (let i = 0; i < 64; i += 1) {
      const cx = 14 + (i * 7.2) % (W - 28)
      const cy = 6 + (i % 3) * 5
      ctx.fillStyle = i % 5 === 0 ? 'rgba(230,194,90,0.45)' : i % 2 === 0 ? 'rgba(74,222,128,0.3)' : 'rgba(255,255,255,0.22)'
      ctx.beginPath()
      ctx.arc(cx, cy, 2, 0, Math.PI * 2)
      ctx.fill()
    }

    const pitchY = 34
    const pitchH = H - 56
    for (let i = 0; i < 9; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? '#094326' : '#0b4f2d'
      ctx.fillRect(20, pitchY + (i * pitchH) / 9, W - 40, pitchH / 9 + 1)
    }

    // Crisp pitch lines
    ctx.strokeStyle = 'rgba(255,255,255,0.68)'
    ctx.lineWidth = 2
    ctx.strokeRect(20, pitchY, W - 40, pitchH)
    // Penalty box + 6-yard box + arc
    ctx.strokeRect(112, pitchY, 256, 118)
    ctx.strokeRect(168, pitchY, 144, 48)
    ctx.beginPath()
    ctx.arc(240, pitchY + 86, 40, 0.28 * Math.PI, 0.72 * Math.PI)
    ctx.stroke()
    // Penalty spot
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.arc(240, pitchY + 86, 2.8, 0, Math.PI * 2)
    ctx.fill()

    // Goal + animated rippling net
    const goalX = 186
    const goalW = 108
    const goalH = 18
    const prog = Math.min(1, t / 2.25)
    const hitRipple = prog >= 1 ? Math.sin((t - 2.25) * 16) * Math.exp(-(t - 2.25) * 1.4) * 5 : 0

    ctx.fillStyle = 'rgba(230,194,90,0.16)'
    ctx.fillRect(goalX, pitchY - goalH, goalW, goalH)
    ctx.strokeStyle = 'rgba(255,255,255,0.34)'
    ctx.lineWidth = 1
    for (let x = goalX + 9; x < goalX + goalW; x += 9) {
      ctx.beginPath()
      ctx.moveTo(x, pitchY - goalH + hitRipple * 0.4)
      ctx.lineTo(x + hitRipple * 0.5, pitchY)
      ctx.stroke()
    }
    ctx.strokeStyle = '#E6C25A'
    ctx.lineWidth = 3
    ctx.strokeRect(goalX, pitchY - goalH, goalW, goalH)

    // Animated diving goalkeeper (misses near-post curling trajectory)
    const gkDive = Math.max(0, Math.min(1, (prog - 0.52) / 0.45))
    const gkX = 246 + gkDive * 28
    const gkY = pitchY + 12 + gkDive * 4
    ctx.save()
    ctx.translate(gkX, gkY)
    ctx.rotate(gkDive * 1.05)
    ctx.fillStyle = '#f87171'
    ctx.beginPath()
    ctx.roundRect(-10, -5, 20, 10, 4)
    ctx.fill()
    ctx.fillStyle = '#fde68a'
    ctx.beginPath()
    ctx.arc(0, -8, 4.2, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()

    // Corner flag + J. Morais tag
    ctx.fillStyle = '#4ade80'
    ctx.beginPath()
    ctx.arc(W - 22, pitchY + 4, 6.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#f9e8a2'
    ctx.font = '800 11px system-ui, sans-serif'
    ctx.textAlign = 'right'
    ctx.fillText('J. Morais', W - 34, pitchY + 20)

    // Quadratic bezier curler into top far corner (left post inside goal)
    const p0 = { x: W - 22, y: pitchY + 4 }
    const p1 = { x: 344, y: 194 }
    const p2 = { x: goalX + 10, y: pitchY - 8 }

    // Ribbon trail
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.72)'
    ctx.lineWidth = 4
    ctx.setLineDash([8, 6])
    ctx.beginPath()
    ctx.moveTo(p0.x, p0.y)
    for (let i = 1; i <= 48; i += 1) {
      const s = (i / 48) * prog
      const x = (1 - s) * (1 - s) * p0.x + 2 * (1 - s) * s * p1.x + s * s * p2.x
      const y = (1 - s) * (1 - s) * p0.y + 2 * (1 - s) * s * p1.y + s * s * p2.y
      ctx.lineTo(x, y)
    }
    ctx.stroke()
    ctx.setLineDash([])

    // Spinning ball with subtle height shadow
    const bx = (1 - prog) * (1 - prog) * p0.x + 2 * (1 - prog) * prog * p1.x + prog * prog * p2.x
    const by = (1 - prog) * (1 - prog) * p0.y + 2 * (1 - prog) * prog * p1.y + prog * prog * p2.y
    const lift = Math.sin(prog * Math.PI) * 10
    ctx.fillStyle = 'rgba(0,0,0,0.35)'
    ctx.beginPath()
    ctx.ellipse(bx, by + 4 + lift * 0.5, 6.5, 3.5, 0, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#ffffff'
    ctx.shadowColor = '#4ade80'
    ctx.shadowBlur = 16
    ctx.beginPath()
    ctx.arc(bx, by - lift * 0.4, 7.5 + lift * 0.14, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0

    // Celebratory goal banner
    if (prog >= 1) {
      const pulse = 12 + Math.sin(t * 9) * 5
      ctx.strokeStyle = '#E6C25A'
      ctx.lineWidth = 3.2
      ctx.beginPath()
      ctx.arc(p2.x, p2.y, pulse, 0, Math.PI * 2)
      ctx.stroke()

      const goalTxt = locale === 'pt' ? 'GOLO!! · 1–0 · 1964' : locale === 'es' ? '¡¡GOL!! · 1–0 · 1964' : 'GOAL!! · 1–0 · 1964'
      const subTxt = locale === 'pt' ? 'Canto direto em Antuérpia!' : locale === 'es' ? '¡Gol olímpico en Amberes!' : 'Direct corner goal in Antwerp!'
      ctx.fillStyle = 'rgba(3, 18, 12, 0.86)'
      ctx.beginPath()
      ctx.roundRect(102, 204, 276, 54, 14)
      ctx.fill()
      ctx.strokeStyle = '#E6C25A'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.fillStyle = '#f9e8a2'
      ctx.font = '800 22px system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(goalTxt, W / 2, 229)
      ctx.fillStyle = '#86efac'
      ctx.font = '700 11.5px system-ui, sans-serif'
      ctx.fillText(subTxt, W / 2, 247)
    }
  }

  const drawObikwelu = (t: number) => {
    ctx.fillStyle = '#071b13'
    ctx.fillRect(0, 0, W, H)

    const pObi = Math.min(1, t / 9.86)
    const pAma = Math.min(1, t / 14.5)
    const tx = 44
    const tw = W - 88

    // Top telemetry header
    const clock = Math.min(t, 14.5)
    const curSpeedMs = pObi < 1 ? (pObi < 0.25 ? pObi * 40.5 : 10.14 + Math.sin(pObi * Math.PI) * 1.1) : 0
    ctx.fillStyle = '#E6C25A'
    ctx.font = '800 34px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(`${clock.toFixed(2)} s`, W / 2, 46)
    ctx.fillStyle = '#86efac'
    ctx.font = '700 11px system-ui, sans-serif'
    const speedLabel = pObi < 1
      ? `${(curSpeedMs * 3.6).toFixed(1)} km/h · ${curSpeedMs.toFixed(1)} m/s`
      : locale === 'pt' ? '9,86 s · Recorde Europeu Atenas 2004 ★' : locale === 'es' ? '9,86 s · Récord de Europa Atenas 2004 ★' : '9.86s · European Record Athens 2004 ★'
    ctx.fillText(speedLabel, W / 2, 66)

    // Terracotta Olympic track
    ctx.fillStyle = '#7c2d23'
    ctx.beginPath()
    ctx.roundRect(tx, 86, tw, 134, 12)
    ctx.fill()

    // Distance gridlines (0..100m)
    for (let m = 0; m <= 100; m += 20) {
      const gx = tx + (m / 100) * tw
      ctx.strokeStyle = m === 100 ? '#f9e8a2' : 'rgba(255,255,255,0.28)'
      ctx.lineWidth = m === 100 ? 3.5 : 1.2
      ctx.beginPath()
      ctx.moveTo(gx, 86)
      ctx.lineTo(gx, 220)
      ctx.stroke()
      ctx.fillStyle = '#fef3c7'
      ctx.font = '700 10px system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(`${m}m`, gx, 236)
    }

    // Center lane separator
    ctx.strokeStyle = 'rgba(255,255,255,0.62)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(tx, 153)
    ctx.lineTo(tx + tw, 153)
    ctx.stroke()

    // Starter gun muzzle flash on start
    if (t < 0.3) {
      const alpha = 1 - t / 0.3
      ctx.fillStyle = `rgba(253, 224, 71, ${alpha.toFixed(2)})`
      ctx.beginPath()
      ctx.arc(tx - 14, 120, 12 + t * 40, 0, Math.PI * 2)
      ctx.fill()
    }

    // Lane 1: Obikwelu progress & runner silhouette
    const ox = tx + tw * pObi
    ctx.fillStyle = 'rgba(0, 224, 122, 0.32)'
    ctx.fillRect(tx, 86, tw * pObi, 66)
    drawRunnerSilhouette(ctx, Math.min(tx + tw - 8, ox), 130, t * 21, '#bbf7d0', 1.15)
    ctx.fillStyle = '#ffffff'
    ctx.font = '800 12.5px system-ui, sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText(`Francis Obikwelu · ${pObi >= 1 ? '9.86s ★' : `${(pObi * 100).toFixed(0)} m`}`, tx + 10, 108)

    // Lane 2: Amateur runner
    const ax = tx + tw * pAma
    ctx.fillStyle = 'rgba(230, 194, 90, 0.25)'
    ctx.fillRect(tx, 154, tw * pAma, 66)
    drawRunnerSilhouette(ctx, Math.min(tx + tw - 8, ax), 198, t * 14, '#fde68a', 1.05)
    const amateurLabel = locale === 'pt' ? 'Amador (14,5 s)' : locale === 'es' ? 'Aficionado (14,5 s)' : 'Amateur (14.5s)'
    ctx.fillStyle = '#fff'
    ctx.fillText(`${amateurLabel} · ${(pAma * 100).toFixed(0)} m`, tx + 10, 176)

    // Breaking finish tape effect
    if (pObi >= 1) {
      const gap = Math.min(18, (t - 9.86) * 28)
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(tx + tw, 92)
      ctx.lineTo(tx + tw + gap, 114)
      ctx.moveTo(tx + tw, 146)
      ctx.lineTo(tx + tw + gap, 126)
      ctx.stroke()
    }

    const footTxt = locale === 'pt'
      ? (pObi >= 1 ? 'Meta cruzada! O amador ainda estava nos 68 m.' : '100 m · Comparação em tempo real (1:1)')
      : locale === 'es'
        ? (pObi >= 1 ? '¡Meta! El aficionado aún iba por los 68 m.' : '100 m · Comparación en tiempo real (1:1)')
        : (pObi >= 1 ? 'Finish crossed! Amateur was still back at 68m.' : '100m · Real-time 1:1 pace comparison')
    ctx.fillStyle = '#a7f3d0'
    ctx.font = '700 11.5px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(footTxt, W / 2, 268)
  }

  const drawLopes = (t: number) => {
    ctx.fillStyle = '#041a11'
    ctx.fillRect(0, 0, W, H)

    const pLopes = Math.min(1, t / 5.8)
    const pJog = Math.min(1, t / 11.6)
    const totalSec = Math.round(pLopes * (2 * 3600 + 7 * 60 + 12))
    const hh = Math.floor(totalSec / 3600)
    const mm = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0')
    const ss = String(totalSec % 60).padStart(2, '0')

    ctx.fillStyle = '#E6C25A'
    ctx.font = '800 34px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(`${hh}:${mm}:${ss}`, W / 2, 46)
    ctx.fillStyle = '#86efac'
    ctx.font = '700 11.5px system-ui, sans-serif'
    const city = locale === 'pt' ? 'Roterdão 1985' : locale === 'es' ? 'Róterdam 1985' : 'Rotterdam 1985'
    ctx.fillText(`${(pLopes * 42.195).toFixed(1)} km / 42.2 km · ${city}`, W / 2, 66)

    // Dual marathon progress lanes
    const x = 36
    const w = W - 72
    ctx.fillStyle = 'rgba(0,168,89,0.22)'
    ctx.beginPath(); ctx.roundRect(x, 86, w, 46, 10); ctx.fill()
    ctx.fillStyle = '#10b981'
    ctx.beginPath(); ctx.roundRect(x, 86, Math.max(10, w * pLopes), 46, 10); ctx.fill()
    drawRunnerSilhouette(ctx, Math.min(x + w - 10, x + w * pLopes), 118, t * 18, '#dcfce7', 0.9)
    ctx.fillStyle = '#ffffff'
    ctx.font = '800 12.5px system-ui, sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText('Carlos Lopes · 3:01 min/km', x + 12, 114)

    ctx.fillStyle = 'rgba(255,255,255,0.08)'
    ctx.beginPath(); ctx.roundRect(x, 144, w, 46, 10); ctx.fill()
    ctx.fillStyle = 'rgba(230,194,90,0.48)'
    ctx.beginPath(); ctx.roundRect(x, 144, Math.max(10, w * pJog), 46, 10); ctx.fill()
    drawRunnerSilhouette(ctx, Math.min(x + w - 10, x + w * pJog), 176, t * 11, '#fef3c7', 0.85)
    const amaLbl = locale === 'pt' ? 'Amador (6:00 min/km)' : locale === 'es' ? 'Aficionado (6:00 min/km)' : 'Everyday (6:00 min/km)'
    ctx.fillStyle = '#fff'
    ctx.fillText(`${amaLbl} · ${(pJog * 42.195).toFixed(1)} km`, x + 12, 172)

    // Live split chips ticking on as Carlos Lopes passes each checkpoint
    const splits = [
      { km: 5, time: '15:05' },
      { km: 10, time: '30:09' },
      { km: 21.1, time: '1:03:36' },
      { km: 30, time: '1:30:27' },
      { km: 42.2, time: '2:07:12' },
    ]
    const chipW = 78
    const gap = 6
    const startX = (W - (splits.length * chipW + (splits.length - 1) * gap)) / 2
    const curKm = pLopes * 42.2
    splits.forEach((sp, i) => {
      const passed = curKm >= sp.km - 0.1
      const cx = startX + i * (chipW + gap)
      ctx.fillStyle = passed ? 'rgba(0, 168, 89, 0.34)' : 'rgba(255,255,255,0.06)'
      ctx.strokeStyle = passed ? '#E6C25A' : 'rgba(255,255,255,0.16)'
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.roundRect(cx, 210, chipW, 48, 10)
      ctx.fill()
      ctx.stroke()

      ctx.fillStyle = passed ? '#f9e8a2' : '#9ca3af'
      ctx.font = '800 11px system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(`${sp.km} km`, cx + chipW / 2, 229)
      ctx.fillStyle = passed ? '#ffffff' : 'rgba(255,255,255,0.35)'
      ctx.font = '700 10.5px system-ui, sans-serif'
      ctx.fillText(passed ? sp.time : '--:--', cx + chipW / 2, 247)
    })

    const foot = locale === 'pt' ? 'Recorde mundial: 1.º ser humano abaixo das 2h08m!' : locale === 'es' ? 'Récord mundial: ¡primero bajo las 2h08m!' : 'World record: first runner under 2:08:00!'
    ctx.fillStyle = '#a7f3d0'
    ctx.font = '600 11px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(foot, W / 2, 279)
  }

  const drawMamona = (t: number) => {
    ctx.fillStyle = '#041a11'
    ctx.fillRect(0, 0, W, H)

    const groundY = 208
    const startX = 48
    const scale = (W - 96) / 16

    // Runway + white takeoff board
    ctx.fillStyle = '#7c2d23'
    ctx.fillRect(startX - 24, groundY, 9.2 * scale + 24, 18)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(startX - 3, groundY - 2, 6, 12)

    // Sandpit with subtle grain speckles
    ctx.fillStyle = '#d6b472'
    ctx.fillRect(startX + 9 * scale, groundY, 7.2 * scale, 22)
    ctx.fillStyle = 'rgba(120, 82, 34, 0.35)'
    for (let i = 0; i < 42; i += 1) {
      const sx = startX + 9 * scale + ((i * 19) % (7 * scale))
      const sy = groundY + 3 + (i % 5) * 3.5
      ctx.fillRect(sx, sy, 2, 2)
    }

    const prog = Math.min(1, t / 3.1)
    const segs = [
      { a: 0, b: 5.3, h: 52, lbl: locale === 'pt' ? 'Hop · 5,3m' : 'Hop · 5.3m', col: '#4ade80' },
      { a: 5.3, b: 9.8, h: 42, lbl: locale === 'pt' ? 'Step · 9,8m' : 'Step · 9.8m', col: '#34d399' },
      { a: 9.8, b: 15.01, h: 68, lbl: locale === 'pt' ? 'Jump · 15,01m ★' : 'Jump · 15.01m ★', col: '#E6C25A' },
    ]
    const curM = prog * 15.01
    let jx = startX
    let jy = groundY - 10

    segs.forEach((s) => {
      if (curM <= s.a) return
      const local = Math.min(1, (curM - s.a) / (s.b - s.a))
      ctx.strokeStyle = s.col
      ctx.lineWidth = 4
      ctx.beginPath()
      for (let i = 0; i <= 32; i += 1) {
        const u = (i / 32) * local
        const px = startX + (s.a + (s.b - s.a) * u) * scale
        const py = groundY - Math.sin(u * Math.PI) * s.h
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
        if (i === 32 && local < 1) {
          jx = px
          jy = py
        }
      }
      ctx.stroke()
      if (local >= 1) {
        jx = startX + s.b * scale
        jy = groundY - 10
        ctx.fillStyle = '#f9e8a2'
        ctx.font = '800 11px system-ui, sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(s.lbl, startX + ((s.a + s.b) / 2) * scale, groundY - s.h - 14)
      }
    })

    // Animated jumper silhouette
    drawRunnerSilhouette(ctx, jx, jy - 2, prog * 28, '#ffffff', 0.95)

    // Sand splash particles + golden flag when landing at 15.01m
    if (prog >= 1) {
      const landX = startX + 15.01 * scale
      const dtLand = t - 3.1
      for (let i = 0; i < 14; i += 1) {
        const ang = -Math.PI * (0.15 + (i / 14) * 0.7)
        const dist = Math.min(40, dtLand * (42 + (i % 4) * 10))
        ctx.fillStyle = `rgba(230, 194, 90, ${Math.max(0, 1 - dtLand * 0.9).toFixed(2)})`
        ctx.beginPath()
        ctx.arc(landX + Math.cos(ang) * dist, groundY + Math.sin(ang) * dist + dtLand * dtLand * 18, 2.5, 0, Math.PI * 2)
        ctx.fill()
      }
      // Golden flag
      ctx.strokeStyle = '#E6C25A'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(landX, groundY)
      ctx.lineTo(landX, groundY - 46)
      ctx.stroke()
      ctx.fillStyle = '#00A859'
      ctx.beginPath()
      ctx.moveTo(landX, groundY - 46)
      ctx.lineTo(landX + 22, groundY - 39)
      ctx.lineTo(landX, groundY - 32)
      ctx.fill()
    }

    ctx.fillStyle = '#E6C25A'
    ctx.font = '800 34px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(`${curM.toFixed(2)} m`, W / 2, 48)
    ctx.fillStyle = '#a7f3d0'
    ctx.font = '700 11.5px system-ui, sans-serif'
    const foot = locale === 'pt' ? 'Tóquio 2020 · Recorde Nacional & Prata Olímpica' : locale === 'es' ? 'Tokio 2020 · Récord Nacional y Plata Olímpica' : 'Tokyo 2020 · National Record & Olympic Silver'
    ctx.fillText(foot, W / 2, 268)
  }

  const drawPeyroteo = (t: number) => {
    ctx.fillStyle = '#041a11'
    ctx.fillRect(0, 0, W, H)

    const prog = Math.min(1, t / 3.0)
    const goals = Math.round(prog * 544)
    ctx.fillStyle = '#E6C25A'
    ctx.font = '800 40px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(`${goals}`, W / 2, 48)
    ctx.fillStyle = '#a7f3d0'
    ctx.font = '700 12px system-ui, sans-serif'
    const sub = locale === 'pt' ? 'golos oficiais em 334 jogos (1937–1949)' : locale === 'es' ? 'goles oficiales en 334 partidos (1937–1949)' : 'official goals in 334 matches (1937–1949)'
    ctx.fillText(sub, W / 2, 68)

    // Comparative strike-rate bars
    const bars = [
      { lbl: 'Peyroteo', val: 1.63, col: '#E6C25A' },
      { lbl: locale === 'pt' ? 'Fenómeno (1,00)' : locale === 'es' ? 'Fenómeno (1,00)' : 'World Elite (1.00)', val: 1.0, col: '#34d399' },
      { lbl: locale === 'pt' ? 'Bota de Ouro típica' : locale === 'es' ? 'Bota de Oro típica' : 'Typical Golden Shoe', val: 0.85, col: '#10b981' },
      { lbl: locale === 'pt' ? 'Goleador de topo' : locale === 'es' ? 'Goleador top' : 'Top Striker', val: 0.55, col: 'rgba(255,255,255,0.35)' },
    ]
    const bx = 38
    const maxW = W - 180
    bars.forEach((b, i) => {
      const y = 88 + i * 27
      ctx.fillStyle = 'rgba(255,255,255,0.08)'
      ctx.beginPath(); ctx.roundRect(bx + 114, y, maxW, 18, 9); ctx.fill()
      ctx.fillStyle = b.col
      ctx.beginPath(); ctx.roundRect(bx + 114, y, Math.max(8, (b.val / 1.75) * maxW * prog), 18, 9); ctx.fill()
      ctx.fillStyle = '#e2f2ea'
      ctx.font = '700 10.5px system-ui, sans-serif'
      ctx.textAlign = 'right'
      ctx.fillText(b.lbl, bx + 106, y + 13)
      ctx.fillStyle = i === 0 ? '#f9e8a2' : '#d1fae5'
      ctx.textAlign = 'left'
      ctx.fillText(`${(b.val * prog).toFixed(2)}`, bx + 120 + (b.val / 1.75) * maxW * prog, y + 13)
    })

    // 12-season visual dot matrix (136 dots = 4 goals each)
    const cols = 34
    const totalDots = 136
    const activeDots = Math.round(prog * totalDots)
    const sx = (W - cols * 11) / 2 + 5
    const sy = 210
    for (let i = 0; i < totalDots; i += 1) {
      const r = Math.floor(i / cols)
      const c = i % cols
      ctx.fillStyle = i < activeDots ? (i % 7 === 0 ? '#E6C25A' : '#00A859') : 'rgba(255,255,255,0.08)'
      ctx.beginPath()
      ctx.arc(sx + c * 11, sy + r * 12, 3.6, 0, Math.PI * 2)
      ctx.fill()
    }
    const foot = locale === 'pt' ? 'Cada ponto = 4 golos · Média histórica: 1,63/jogo' : locale === 'es' ? 'Cada punto = 4 goles · Promedio: 1,63/partido' : 'Each dot = 4 goals · All-time average: 1.63/game'
    ctx.fillStyle = '#dceee4'
    ctx.font = '600 10.5px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(foot, W / 2, 279)
  }

  const drawYazalde = (t: number) => {
    ctx.fillStyle = '#041a11'
    ctx.fillRect(0, 0, W, H)

    const prog = Math.min(1, t / 3.0)
    const curMd = Math.floor(prog * YAZALDE_MD_GOALS.length)
    let sum = 0
    for (let i = 0; i < curMd; i += 1) sum += YAZALDE_MD_GOALS[i]
    if (prog >= 1) sum = 46

    ctx.fillStyle = '#E6C25A'
    ctx.font = '800 42px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(`${sum}`, W / 2, 48)
    ctx.fillStyle = '#a7f3d0'
    ctx.font = '700 12px system-ui, sans-serif'
    const sub = locale === 'pt'
      ? `Jornada ${Math.min(30, curMd)}/30 · Liga 1973/74`
      : locale === 'es'
        ? `Jornada ${Math.min(30, curMd)}/30 · Liga 1973/74`
        : `Matchday ${Math.min(30, curMd)}/30 · 1973/74 League`
    ctx.fillText(sub, W / 2, 68)

    // 30-matchday cumulative bar chart
    const gx = 32
    const gw = W - 64
    const baseY = 242
    const maxH = 148
    const bw = gw / YAZALDE_MD_GOALS.length - 2
    let running = 0

    for (let i = 0; i < YAZALDE_MD_GOALS.length; i += 1) {
      running += YAZALDE_MD_GOALS[i]
      const x = gx + i * (gw / YAZALDE_MD_GOALS.length)
      const h = (running / 46) * maxH
      const isLit = i < curMd
      ctx.fillStyle = isLit ? (YAZALDE_MD_GOALS[i] === 3 ? '#E6C25A' : '#00A859') : 'rgba(255,255,255,0.08)'
      ctx.beginPath()
      ctx.roundRect(x, baseY - h, bw, h, [3, 3, 0, 0])
      ctx.fill()
    }

    // Peak Golden Shoe marker line
    ctx.strokeStyle = 'rgba(230,194,90,0.4)'
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.moveTo(gx, baseY - maxH)
    ctx.lineTo(gx + gw, baseY - maxH)
    ctx.stroke()
    ctx.setLineDash([])

    if (prog >= 1) {
      ctx.fillStyle = '#f9e8a2'
      ctx.font = '800 12px system-ui, sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText('★ 46', gx + 4, baseY - maxH - 6)
    }

    const foot = locale === 'pt'
      ? 'Barras douradas = hat-tricks · Bota de Ouro Europeia'
      : locale === 'es'
        ? 'Barras doradas = hat-tricks · Bota de Oro Europea'
        : 'Gold bars = hat-tricks · UEFA Golden Shoe record'
    ctx.fillStyle = '#dceee4'
    ctx.font = '600 11px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(foot, W / 2, 272)
  }

  const drawFrame = (t: number) => {
    if (legendId === 'placa-joao-morais') drawMorais(t)
    else if (legendId === 'placa-francis-obikwelu') drawObikwelu(t)
    else if (legendId === 'placa-carlos-lopes') drawLopes(t)
    else if (legendId === 'placa-patricia-mamona') drawMamona(t)
    else if (legendId === 'placa-peyroteo') drawPeyroteo(t)
    else drawYazalde(t)
  }

  const loop = (now: number) => {
    if (closed) return
    const dt = Math.min(0.08, Math.max(0, (now - lastNow) / 1000))
    lastNow = now

    if (playing) {
      elapsed = Math.min(duration, elapsed + dt)
      if (!firedStartSfx && elapsed >= 0.04 && legendId === 'placa-francis-obikwelu') {
        firedStartSfx = true
        playStartGun()
      }
      if (!firedClimaxSfx) {
        if (legendId === 'placa-joao-morais' && elapsed >= 2.25) {
          firedClimaxSfx = true
          playGoalCheer()
        } else if (legendId === 'placa-francis-obikwelu' && elapsed >= 9.86) {
          firedClimaxSfx = true
          playDiscoveryChime()
        } else if (legendId === 'placa-patricia-mamona' && elapsed >= 3.1) {
          firedClimaxSfx = true
          playDiscoveryChime()
        } else if ((legendId === 'placa-peyroteo' || legendId === 'placa-yazalde') && elapsed >= 3.0) {
          firedClimaxSfx = true
          playDiscoveryChime()
        } else if (legendId === 'placa-carlos-lopes' && elapsed >= 5.8) {
          firedClimaxSfx = true
          playDiscoveryChime()
        }
      }
      if (elapsed >= duration) {
        playing = false
        toggleBtn.textContent = `▶ ${ui.play}`
      }
    }

    drawFrame(elapsed)
    scrubEl.value = String(Math.round((elapsed / duration) * 1000))
    curTimeEl.textContent = `${elapsed.toFixed(1)}s`
    rafId = window.requestAnimationFrame(loop)
  }

  rafId = window.requestAnimationFrame(loop)

  const cleanup = () => {
    closed = true
    window.cancelAnimationFrame(rafId)
  }

  scrubEl.addEventListener('input', () => {
    elapsed = (Number(scrubEl.value) / 1000) * duration
    firedStartSfx = elapsed > 0.2
    firedClimaxSfx = elapsed >= duration * 0.72
    drawFrame(elapsed)
    curTimeEl.textContent = `${elapsed.toFixed(1)}s`
  })

  toggleBtn.addEventListener('click', () => {
    playTap()
    if (elapsed >= duration) {
      elapsed = 0
      firedStartSfx = false
      firedClimaxSfx = false
    }
    playing = !playing
    lastNow = performance.now()
    toggleBtn.textContent = playing ? `⏸ ${ui.pause}` : `▶ ${ui.play}`
  })

  container.querySelector('#sp-moment-replay')?.addEventListener('click', () => {
    playTap()
    elapsed = 0
    firedStartSfx = false
    firedClimaxSfx = false
    playing = true
    lastNow = performance.now()
    toggleBtn.textContent = `⏸ ${ui.pause}`
  })

  muteBtn.addEventListener('click', () => {
    const muted = toggleSoundMuted()
    muteBtn.textContent = muted ? '🔇' : '🔊'
    onSoundChange?.()
  })

  container.querySelector('#sp-modal-close')?.addEventListener('click', () => {
    cleanup()
    onClose()
  })
  container.querySelector('#sp-modal-bg')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      cleanup()
      onClose()
    }
  })

  return cleanup
}
