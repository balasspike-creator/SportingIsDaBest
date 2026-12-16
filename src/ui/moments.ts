import type { Locale } from '../types'

const SUPPORTED_MOMENTS = new Set([
  'placa-joao-morais',
  'placa-carlos-lopes',
  'placa-francis-obikwelu',
  'placa-patricia-mamona',
  'placa-peyroteo',
  'placa-yazalde',
])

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
  onClose: () => void
): () => void {
  let rafId = 0
  let closed = false

  const titles: Record<string, Record<Locale, { title: string; sub: string }>> = {
    'placa-joao-morais': {
      pt: { title: '«Cantinho do Morais» · 1964', sub: 'Finalíssima da Taça das Taças vs MTK Budapeste' },
      en: { title: '“Cantinho do Morais” · 1964', sub: 'Cup Winners’ Cup Final replay vs MTK Budapest' },
      es: { title: '«Cantinho do Morais» · 1964', sub: 'Final de la Recopa ante el MTK Budapest' },
    },
    'placa-carlos-lopes': {
      pt: { title: 'Maratona · 2:07:12 (1985)', sub: 'Ritmo 3:01 min/km vs corredor amador (6:00 min/km)' },
      en: { title: 'Marathon · 2:07:12 (1985)', sub: '3:01 min/km pace vs everyday runner (6:00 min/km)' },
      es: { title: 'Maratón · 2:07:12 (1985)', sub: 'Ritmo 3:01 min/km vs corredor aficionado' },
    },
    'placa-francis-obikwelu': {
      pt: { title: '100 m Atenas · 9,86 s', sub: 'Tempo real vs corredor amador (14,5 s)' },
      en: { title: '100m Athens · 9.86s', sub: 'Real-time race vs amateur runner (14.5s)' },
      es: { title: '100 m Atenas · 9,86 s', sub: 'Tiempo real vs corredor amateur (14,5 s)' },
    },
    'placa-patricia-mamona': {
      pt: { title: 'Triplo Salto · 15,01 m', sub: 'Hop → Step → Jump · Prata Olímpica Tóquio' },
      en: { title: 'Triple Jump · 15.01m', sub: 'Hop → Step → Jump · Tokyo Olympic Silver' },
      es: { title: 'Triple Salto · 15,01 m', sub: 'Hop → Step → Jump · Plata Olímpica Tokio' },
    },
    'placa-peyroteo': {
      pt: { title: '544 Golos em 334 Jogos', sub: 'A máquina goleadora de 1,63 golos por partida' },
      en: { title: '544 Goals in 334 Matches', sub: 'Unmatched 1.63 goals-per-game strike rate' },
      es: { title: '544 Goles en 334 Partidos', sub: 'Promedio histórico de 1,63 por encuentro' },
    },
    'placa-yazalde': {
      pt: { title: 'Bota de Ouro · 46 Golos', sub: 'Temporada histórica de 1973/74 jornada a jornada' },
      en: { title: 'Golden Shoe · 46 Goals', sub: 'Historic 1973/74 campaign matchday by matchday' },
      es: { title: 'Bota de Oro · 46 Goles', sub: 'Histórica Liga 1973/74 jornada a jornada' },
    },
  }

  const meta = titles[legendId]?.[locale] || { title: legendName, sub: '' }
  const replayLabel = locale === 'pt' ? 'Repetir animação' : locale === 'es' ? 'Repetir animación' : 'Replay'

  container.classList.remove('hidden')
  container.innerHTML = `
    <div class="sp-modal-backdrop" id="sp-modal-bg">
      <div class="sp-modal" role="dialog" aria-modal="true" aria-label="${meta.title}">
        <div class="sp-modal-head">
          <div>
            <h3>${meta.title}</h3>
            <p>${meta.sub}</p>
          </div>
          <button type="button" class="sp-round-btn" id="sp-modal-close" aria-label="Fechar">✕</button>
        </div>
        <canvas id="sp-moment-canvas" width="440" height="270" style="width:100%; height:auto; border-radius:14px; border:1px solid rgba(74,222,128,0.35); background:#03130c; display:block;"></canvas>
        <div class="sp-modal-actions">
          <button type="button" class="sp-btn-primary" id="sp-moment-replay">↻ ${replayLabel}</button>
        </div>
      </div>
    </div>
  `

  const canvas = container.querySelector('#sp-moment-canvas') as HTMLCanvasElement
  const ctx = canvas.getContext('2d')!
  let start = performance.now()

  const drawMorais = (t: number) => {
    const W = 440, H = 270
    ctx.fillStyle = '#06331e'
    ctx.fillRect(0, 0, W, H)
    // Pitch markings
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'
    ctx.lineWidth = 2
    ctx.strokeRect(24, 24, W - 48, H - 48)
    // Penalty box + goal
    ctx.strokeRect(110, 24, 220, 108)
    ctx.strokeRect(160, 24, 120, 42)
    ctx.fillStyle = 'rgba(230,194,90,0.22)'
    ctx.fillRect(178, 12, 84, 14)
    ctx.strokeStyle = '#E6C25A'
    ctx.strokeRect(178, 12, 84, 14)

    // Corner flag
    ctx.fillStyle = '#4ade80'
    ctx.beginPath()
    ctx.arc(W - 26, 28, 7, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#f9e8a2'
    ctx.font = '700 11px system-ui, sans-serif'
    ctx.textAlign = 'right'
    ctx.fillText('J. Morais', W - 38, 44)

    // Quadratic bezier curve into top far post
    const p0 = { x: W - 26, y: 28 }
    const p1 = { x: 315, y: 162 }
    const p2 = { x: 186, y: 18 }
    const prog = Math.min(1, t / 2.2)

    ctx.strokeStyle = 'rgba(74, 222, 128, 0.55)'
    ctx.lineWidth = 3
    ctx.setLineDash([7, 6])
    ctx.beginPath()
    ctx.moveTo(p0.x, p0.y)
    for (let i = 1; i <= 40; i += 1) {
      const s = (i / 40) * prog
      const x = (1 - s) * (1 - s) * p0.x + 2 * (1 - s) * s * p1.x + s * s * p2.x
      const y = (1 - s) * (1 - s) * p0.y + 2 * (1 - s) * s * p1.y + s * s * p2.y
      ctx.lineTo(x, y)
    }
    ctx.stroke()
    ctx.setLineDash([])

    const bx = (1 - prog) * (1 - prog) * p0.x + 2 * (1 - prog) * prog * p1.x + prog * prog * p2.x
    const by = (1 - prog) * (1 - prog) * p0.y + 2 * (1 - prog) * prog * p1.y + prog * prog * p2.y
    ctx.fillStyle = '#ffffff'
    ctx.shadowColor = '#4ade80'
    ctx.shadowBlur = 16
    ctx.beginPath()
    ctx.arc(bx, by, 7.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0

    if (prog >= 1) {
      const pulse = 12 + Math.sin(t * 7) * 6
      ctx.strokeStyle = '#E6C25A'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(p2.x, p2.y, pulse, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = '#f9e8a2'
      ctx.font = '800 22px system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('GOLO!! · 1–0 · 1964', W / 2, H - 56)
    }
  }

  const drawObikwelu = (t: number) => {
    const W = 440, H = 270
    ctx.fillStyle = '#041a11'
    ctx.fillRect(0, 0, W, H)

    const pObi = Math.min(1, t / 9.86)
    const pAma = Math.min(1, t / 14.5)
    const trackX = 36, trackW = W - 72

    // Clock
    ctx.fillStyle = '#E6C25A'
    ctx.font = '800 32px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(`${Math.min(t, 14.5).toFixed(2)} s`, W / 2, 54)

    // Lane 1: Obikwelu
    ctx.fillStyle = 'rgba(0,168,89,0.22)'
    ctx.fillRect(trackX, 92, trackW, 48)
    ctx.fillStyle = '#4ade80'
    ctx.fillRect(trackX, 92, trackW * pObi, 48)
    ctx.fillStyle = '#fff'
    ctx.font = '700 13px system-ui, sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText(`Francis Obikwelu · ${pObi >= 1 ? '9.86 s ★' : `${(pObi * 100).toFixed(0)} m`}`, trackX + 10, 121)

    // Lane 2: Amateur
    ctx.fillStyle = 'rgba(255,255,255,0.08)'
    ctx.fillRect(trackX, 162, trackW, 48)
    ctx.fillStyle = 'rgba(230,194,90,0.55)'
    ctx.fillRect(trackX, 162, trackW * pAma, 48)
    ctx.fillStyle = '#fff'
    ctx.fillText(`Amador (14,5 s) · ${(pAma * 100).toFixed(0)} m`, trackX + 10, 191)

    ctx.textAlign = 'center'
    ctx.fillStyle = '#a7f3d0'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(pObi >= 1 ? `10,14 m/s · Meta cruzada em 9,86 s!` : '100 m · Atenas 2004 (tempo real)', W / 2, 240)
  }

  const drawLopes = (t: number) => {
    const W = 440, H = 270
    ctx.fillStyle = '#041a11'
    ctx.fillRect(0, 0, W, H)
    const pLopes = Math.min(1, t / 6.0)
    const pJog = Math.min(1, t / 12.0)
    const totalSec = Math.round(pLopes * (2 * 3600 + 7 * 60 + 12))
    const hh = Math.floor(totalSec / 3600)
    const mm = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0')
    const ss = String(totalSec % 60).padStart(2, '0')

    ctx.fillStyle = '#E6C25A'
    ctx.font = '800 32px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(`${hh}:${mm}:${ss}`, W / 2, 52)
    ctx.fillStyle = '#a7f3d0'
    ctx.font = '700 12px system-ui, sans-serif'
    ctx.fillText(`${(pLopes * 42.195).toFixed(1)} km / 42,2 km · Roterdão 1985`, W / 2, 74)

    const x = 36, w = W - 72
    ctx.fillStyle = 'rgba(0,168,89,0.2)'
    ctx.fillRect(x, 102, w, 46)
    ctx.fillStyle = '#34d399'
    ctx.fillRect(x, 102, w * pLopes, 46)
    ctx.fillStyle = '#fff'
    ctx.font = '700 13px system-ui, sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText('Carlos Lopes · 3:01 min/km', x + 10, 130)

    ctx.fillStyle = 'rgba(255,255,255,0.08)'
    ctx.fillRect(x, 168, w, 46)
    ctx.fillStyle = 'rgba(230,194,90,0.45)'
    ctx.fillRect(x, 168, w * pJog, 46)
    ctx.fillStyle = '#fff'
    ctx.fillText(`Amador (6:00 min/km) · ${(pJog * 42.195).toFixed(1)} km`, x + 10, 196)
  }

  const drawMamona = (t: number) => {
    const W = 440, H = 270
    ctx.fillStyle = '#041a11'
    ctx.fillRect(0, 0, W, H)
    const groundY = 198
    const startX = 44
    const scale = (W - 88) / 16

    // Sandpit & markers
    ctx.fillStyle = 'rgba(230,194,90,0.18)'
    ctx.fillRect(startX + 9 * scale, groundY, 7 * scale, 22)
    ctx.strokeStyle = '#4ade80'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(startX, groundY)
    ctx.lineTo(W - 44, groundY)
    ctx.stroke()

    const prog = Math.min(1, t / 3.0)
    const segs = [
      { a: 0, b: 5.3, h: 48, lbl: 'Hop' },
      { a: 5.3, b: 9.8, h: 38, lbl: 'Step' },
      { a: 9.8, b: 15.01, h: 60, lbl: 'Jump ★' },
    ]
    const curM = prog * 15.01

    segs.forEach((s) => {
      if (curM <= s.a) return
      const local = Math.min(1, (curM - s.a) / (s.b - s.a))
      ctx.strokeStyle = s.b === 15.01 ? '#E6C25A' : '#4ade80'
      ctx.lineWidth = 3.5
      ctx.beginPath()
      for (let i = 0; i <= 28; i += 1) {
        const u = (i / 28) * local
        const px = startX + (s.a + (s.b - s.a) * u) * scale
        const py = groundY - Math.sin(u * Math.PI) * s.h
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
      if (local >= 1) {
        ctx.fillStyle = '#f9e8a2'
        ctx.font = '700 11px system-ui, sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(s.lbl, startX + ((s.a + s.b) / 2) * scale, groundY - s.h - 10)
      }
    })

    ctx.fillStyle = '#E6C25A'
    ctx.font = '800 28px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(`${curM.toFixed(2)} m`, W / 2, 54)
    ctx.fillStyle = '#a7f3d0'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText('Tóquio 2020 · Recorde Nacional & Prata Olímpica', W / 2, 244)
  }

  const drawCounter = (t: number, maxGoals: number, sub: string) => {
    const W = 440, H = 270
    ctx.fillStyle = '#041a11'
    ctx.fillRect(0, 0, W, H)
    const prog = Math.min(1, t / 2.8)
    const goals = Math.round(prog * maxGoals)

    ctx.fillStyle = '#E6C25A'
    ctx.font = '800 44px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(`${goals}`, W / 2, 62)
    ctx.fillStyle = '#a7f3d0'
    ctx.font = '700 13px system-ui, sans-serif'
    ctx.fillText(sub, W / 2, 86)

    // Visual dots representing goals
    const cols = maxGoals > 100 ? 34 : 12
    const totalDots = maxGoals > 100 ? 170 : maxGoals
    const activeDots = Math.round(prog * totalDots)
    const cell = maxGoals > 100 ? 10 : 24
    const startX = (W - cols * cell) / 2 + cell / 2
    const startY = 114

    for (let i = 0; i < totalDots; i += 1) {
      const r = Math.floor(i / cols)
      const c = i % cols
      ctx.fillStyle = i < activeDots ? (i % 7 === 0 ? '#E6C25A' : '#00A859') : 'rgba(255,255,255,0.08)'
      ctx.beginPath()
      ctx.arc(startX + c * cell, startY + r * (maxGoals > 100 ? 16 : 26), maxGoals > 100 ? 3.5 : 8, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.fillStyle = '#dceee4'
    ctx.font = '600 11px system-ui, sans-serif'
    ctx.fillText(
      maxGoals > 100 ? 'Média histórica: 1,63 golos por jogo oficial' : 'Recorde absoluto da Liga portuguesa · Bota de Ouro',
      W / 2,
      248
    )
  }

  const loop = () => {
    if (closed) return
    const t = (performance.now() - start) / 1000
    if (legendId === 'placa-joao-morais') drawMorais(t)
    else if (legendId === 'placa-francis-obikwelu') drawObikwelu(t)
    else if (legendId === 'placa-carlos-lopes') drawLopes(t)
    else if (legendId === 'placa-patricia-mamona') drawMamona(t)
    else if (legendId === 'placa-peyroteo') drawCounter(t, 544, 'golos oficiais em 334 jogos')
    else drawCounter(t, 46, 'golos numa só Liga (1973/74)')
    rafId = window.requestAnimationFrame(loop)
  }

  loop()

  const cleanup = () => {
    closed = true
    window.cancelAnimationFrame(rafId)
  }

  container.querySelector('#sp-moment-replay')?.addEventListener('click', () => {
    start = performance.now()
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
