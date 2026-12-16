import type { LegendData, Locale } from '../types'
import { pickText } from '../core/i18n'

export interface TotemRenderResult {
  canvas: HTMLCanvasElement
  aspect: number
  isCutout: boolean
}

const imageCache = new Map<string, Promise<HTMLImageElement>>()

function loadImage(url: string): Promise<HTMLImageElement> {
  const existing = imageCache.get(url)
  if (existing) return existing

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    if (/^https?:\/\//i.test(url)) {
      img.crossOrigin = 'anonymous'
    }
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => {
      imageCache.delete(url)
      reject(new Error(`Failed to load image: ${url}`))
    }
    img.src = url
  })

  imageCache.set(url, promise)
  return promise
}

function detectTransparency(img: HTMLImageElement): boolean {
  try {
    const probeW = 64
    const probeH = 64
    const probe = document.createElement('canvas')
    probe.width = probeW
    probe.height = probeH
    const ctx = probe.getContext('2d', { willReadFrequently: true })
    if (!ctx) return false
    ctx.drawImage(img, 0, 0, probeW, probeH)
    const { data } = ctx.getImageData(0, 0, probeW, probeH)

    let transparentBorderPixels = 0
    let totalBorderPixels = 0
    for (let y = 0; y < probeH; y += 1) {
      for (let x = 0; x < probeW; x += 1) {
        const isBorder = x < 4 || x >= probeW - 4 || y < 4 || y >= probeH - 4
        if (!isBorder) continue
        totalBorderPixels += 1
        const alpha = data[(y * probeW + x) * 4 + 3]
        if (alpha < 210) transparentBorderPixels += 1
      }
    }
    return totalBorderPixels > 0 && transparentBorderPixels / totalBorderPixels > 0.2
  } catch {
    // Tainted cross-origin image — safely treat as opaque archival photo
    return false
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + w - radius, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius)
  ctx.lineTo(x + w, y + h - radius)
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h)
  ctx.lineTo(x + radius, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  focalY = 0.2
): void {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight)
  const boxRatio = dw / Math.max(1, dh)
  let sx = 0
  let sy = 0
  let sw = img.naturalWidth
  let sh = img.naturalHeight

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio
    sx = (img.naturalWidth - sw) / 2
  } else {
    sh = img.naturalWidth / boxRatio
    sy = (img.naturalHeight - sh) * focalY
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh)
}

function drawCutoutStandee(
  img: HTMLImageElement,
  legend: LegendData
): TotemRenderResult {
  const H = 1024
  const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight)
  const clampedAspect = Math.max(0.5, Math.min(1.05, imgAspect))
  const W = Math.round(H * clampedAspect) + 120

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  const padX = 60
  const padTop = 52
  const padBottom = 40
  const maxW = W - padX * 2
  const maxH = H - padTop - padBottom
  const scale = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight)
  const drawW = img.naturalWidth * scale
  const drawH = img.naturalHeight * scale
  const drawX = (W - drawW) / 2
  const drawY = H - padBottom - drawH

  // Subtle emerald rim glow behind the cutout silhouette
  const aura = ctx.createRadialGradient(W / 2, H * 0.48, 20, W / 2, H * 0.48, W * 0.46)
  aura.addColorStop(0, `${legend.accentColor}44`)
  aura.addColorStop(0.55, `${legend.accentColor}14`)
  aura.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = aura
  ctx.fillRect(0, 0, W, H)

  ctx.save()
  ctx.shadowColor = legend.accentColor
  ctx.shadowBlur = 24
  ctx.drawImage(img, drawX, drawY, drawW, drawH)
  ctx.restore()

  // Crisp foreground pass
  ctx.drawImage(img, drawX, drawY, drawW, drawH)

  // Soft bottom grounding fade into the luminous pedestal
  ctx.save()
  ctx.globalCompositeOperation = 'destination-out'
  const fade = ctx.createLinearGradient(0, H - 100, 0, H)
  fade.addColorStop(0, 'rgba(0,0,0,0)')
  fade.addColorStop(1, 'rgba(0,0,0,0.85)')
  ctx.fillStyle = fade
  ctx.fillRect(0, H - 100, W, 100)
  ctx.restore()

  return { canvas, aspect: W / H, isCutout: true }
}

function lerpColor(a: [number, number, number], b: [number, number, number], t: number): string {
  const r = Math.round(a[0] + (b[0] - a[0]) * t)
  const g = Math.round(a[1] + (b[1] - a[1]) * t)
  const bl = Math.round(a[2] + (b[2] - a[2]) * t)
  return `rgb(${r}, ${g}, ${bl})`
}

function drawFilmGrain(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, strength: number): void {
  if (strength <= 0.02) return
  ctx.save()
  ctx.fillStyle = `rgba(255, 240, 200, ${(strength * 0.14).toFixed(3)})`
  const dots = Math.round(360 * strength)
  // Deterministic pseudo-random grain so the slider never flickers
  let seed = 1906
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
  for (let i = 0; i < dots; i += 1) {
    const px = x + rand() * w
    const py = y + rand() * h
    const sz = rand() > 0.7 ? 2.5 : 1.5
    ctx.fillRect(px, py, sz, sz)
  }
  ctx.restore()
}

function drawArchivalMonolith(
  img: HTMLImageElement | null,
  legend: LegendData,
  locale: Locale,
  crestImg: HTMLImageElement | null = null,
  eraBlend = 0
): TotemRenderResult {
  const W = 768
  const H = 1088
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const t = Math.max(0, Math.min(1, eraBlend))

  const frameX = 36
  const frameY = 36
  const frameW = W - 72
  const frameH = H - 72
  const cornerR = 44

  // Blended heritage gold (#D4AF37) <-> electric emerald (#00E07A)
  const primaryHexColor = lerpColor([212, 175, 55], [0, 224, 122], t)
  const secondaryColor = lerpColor([148, 114, 42], [74, 222, 128], t)

  // Ambient outer halo shifts smoothly from warm archive gold to crisp emerald
  const outerGlow = ctx.createRadialGradient(W / 2, H * 0.46, 120, W / 2, H * 0.46, W * 0.64)
  outerGlow.addColorStop(0, t < 0.5 ? 'rgba(212, 175, 55, 0.28)' : 'rgba(0, 224, 122, 0.30)')
  outerGlow.addColorStop(0.65, t < 0.5 ? 'rgba(212, 175, 55, 0.10)' : 'rgba(0, 168, 89, 0.12)')
  outerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = outerGlow
  ctx.fillRect(0, 0, W, H)

  // Monolith body clipped
  ctx.save()
  drawRoundedRect(ctx, frameX, frameY, frameW, frameH, cornerR)
  ctx.clip()

  // Background shifts subtly from warm museum charcoal-sepia to crisp Sporting emerald
  const bg = ctx.createLinearGradient(0, frameY, 0, frameY + frameH)
  bg.addColorStop(0, lerpColor([38, 30, 18], [8, 52, 34], t))
  bg.addColorStop(0.6, lerpColor([20, 17, 12], [5, 28, 18], t))
  bg.addColorStop(1, '#020c08')
  ctx.fillStyle = bg
  ctx.fillRect(frameX, frameY, frameW, frameH)

  if (img) {
    // Photo area fills top ~84%; Time Tunnel slider morphs archival sepia+grain <-> vibrant modern!
    const photoH = Math.round(frameH * 0.84)
    const sat = (0.18 + t * 1.12).toFixed(2)
    const sepia = ((1 - t) * 0.58).toFixed(2)
    const contrast = (1.18 - t * 0.08).toFixed(2)
    const bright = (0.97 + t * 0.10).toFixed(2)
    ctx.save()
    ctx.filter = `contrast(${contrast}) brightness(${bright}) saturate(${sat}) sepia(${sepia})`
    drawCoverImage(ctx, img, frameX, frameY, frameW, photoH, 0.16)
    ctx.restore()

    // Vintage sepia film grain fades out cleanly into modern clarity
    drawFilmGrain(ctx, frameX, frameY, frameW, photoH, 1 - t)

    // Subtle color wash tint
    const tint = ctx.createLinearGradient(0, frameY, 0, frameY + photoH)
    tint.addColorStop(0, `rgba(${Math.round(70 - t * 64)}, ${Math.round(48 + t * 120)}, ${Math.round(18 + t * 71)}, ${(0.24 - t * 0.12).toFixed(2)})`)
    tint.addColorStop(0.55, 'rgba(0, 168, 89, 0.04)')
    tint.addColorStop(1, lerpColor([18, 14, 9], [3, 18, 12], t))
    ctx.fillStyle = tint
    ctx.fillRect(frameX, frameY, frameW, photoH)

    // Archival vignette weakens in modern mode
    const vig = ctx.createRadialGradient(
      W / 2,
      frameY + photoH * 0.44,
      frameW * (0.18 + t * 0.12),
      W / 2,
      frameY + photoH * 0.48,
      frameW * 0.72
    )
    vig.addColorStop(0, 'rgba(0,0,0,0)')
    vig.addColorStop(1, `rgba(2, 10, 6, ${(0.72 - t * 0.34).toFixed(2)})`)
    ctx.fillStyle = vig
    ctx.fillRect(frameX, frameY, frameW, photoH)
  } else {
    // Regal Sporting CP Museum monogram monolith with the 2026 club crest
    const cx = W / 2
    const cy = frameY + 340

    const emblemGlow = ctx.createRadialGradient(cx, cy, 24, cx, cy, 245)
    emblemGlow.addColorStop(0, `${legend.accentColor}50`)
    emblemGlow.addColorStop(0.55, 'rgba(0, 128, 87, 0.22)')
    emblemGlow.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = emblemGlow
    ctx.fillRect(frameX, frameY, frameW, frameH * 0.78)

    // Subtle concentric heritage rings
    ctx.strokeStyle = 'rgba(230, 194, 90, 0.34)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.arc(cx, cy, 198, 0, Math.PI * 2)
    ctx.stroke()

    ctx.strokeStyle = 'rgba(74, 222, 128, 0.26)'
    ctx.lineWidth = 1.5
    ctx.setLineDash([8, 10])
    ctx.beginPath()
    ctx.arc(cx, cy, 228, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])

    // Ivory medallion showcasing the 2026 Sporting CP crest cleanly
    ctx.beginPath()
    ctx.arc(cx, cy, 152, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)'
    ctx.fill()
    ctx.lineWidth = 5
    ctx.strokeStyle = '#E6C25A'
    ctx.stroke()

    if (crestImg) {
      const ratio = crestImg.naturalWidth / Math.max(1, crestImg.naturalHeight)
      const maxDim = 236
      const dw = ratio >= 1 ? maxDim : maxDim * ratio
      const dh = ratio >= 1 ? maxDim / ratio : maxDim
      ctx.drawImage(crestImg, cx - dw / 2, cy - dh / 2, dw, dh)
    }

    // Legend initials pill beneath the crest
    const parts = legend.name.split(/\s+/).filter(Boolean)
    const initials = parts.length >= 2 ? `${parts[0][0]}${parts[parts.length - 1][0]}` : legend.name.slice(0, 2)
    ctx.fillStyle = 'rgba(4, 20, 13, 0.85)'
    drawRoundedRect(ctx, cx - 56, cy + 178, 112, 46, 23)
    ctx.fill()
    ctx.strokeStyle = 'rgba(230, 194, 90, 0.65)'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = '#f9e8a2'
    ctx.font = '800 24px system-ui, -apple-system, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(initials.toUpperCase(), cx, cy + 202)

    ctx.fillStyle = 'rgba(134, 239, 172, 0.92)'
    ctx.font = '700 22px system-ui, -apple-system, sans-serif'
    ctx.fillText(pickText(legend.discipline, locale).toUpperCase(), cx, cy + 266, frameW - 90)
  }

  // Holographic scanlines grow cleaner/sharper in modern mode
  ctx.fillStyle = `rgba(74, 222, 128, ${(0.012 + t * 0.036).toFixed(3)})`
  for (let y = frameY; y < frameY + frameH; y += 6) {
    ctx.fillRect(frameX, y, frameW, 2)
  }

  // Top badge plate reflects Time Tunnel era dynamically!
  const pillY = frameY + 30
  const archiveLabel = locale === 'pt' ? 'ARQUIVO' : locale === 'es' ? 'ARCHIVO' : 'ARCHIVE'
  const todayLabel = locale === 'pt' ? 'HOJE' : locale === 'es' ? 'HOY' : 'TODAY'
  const yearNow = new Date().getFullYear()
  const badgeText = img
    ? t >= 0.6
      ? `${todayLabel} · ${yearNow}`
      : `${archiveLabel} · ${legend.era}`
    : `SCP · ${legend.era}`
  ctx.font = '800 22px system-ui, -apple-system, sans-serif'
  const textW = ctx.measureText(badgeText).width
  const pillW = textW + 54
  const pillX = (W - pillW) / 2
  ctx.fillStyle = t >= 0.6 ? 'rgba(0, 42, 26, 0.88)' : 'rgba(26, 18, 9, 0.84)'
  drawRoundedRect(ctx, pillX, pillY, pillW, 48, 24)
  ctx.fill()
  ctx.strokeStyle = img ? primaryHexColor : 'rgba(230, 194, 90, 0.65)'
  ctx.lineWidth = 2.4
  ctx.stroke()
  ctx.fillStyle = img ? (t >= 0.6 ? '#bbf7d0' : '#f5e19a') : '#f5e19a'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(badgeText, W / 2, pillY + 25)

  // Bottom museum plinth plate
  const plateTop = frameY + frameH - 220
  const plateGrad = ctx.createLinearGradient(0, plateTop - 90, 0, frameY + frameH)
  plateGrad.addColorStop(0, 'rgba(3, 16, 11, 0)')
  plateGrad.addColorStop(0.35, 'rgba(3, 16, 11, 0.88)')
  plateGrad.addColorStop(1, 'rgba(2, 12, 8, 0.98)')
  ctx.fillStyle = plateGrad
  ctx.fillRect(frameX, plateTop - 90, frameW, 310)

  // Divider hairline shifts between archive brass gold and modern emerald
  ctx.strokeStyle = img ? primaryHexColor : 'rgba(230, 194, 90, 0.7)'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(W / 2 - 110, plateTop + 34)
  ctx.lineTo(W / 2 + 110, plateTop + 34)
  ctx.stroke()

  // Legend full name
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#ffffff'
  ctx.font = '800 54px system-ui, -apple-system, sans-serif'
  ctx.fillText(legend.name, W / 2, plateTop + 104, frameW - 64)

  // Discipline subtitle
  ctx.fillStyle = img ? secondaryColor : '#4ade80'
  ctx.font = '700 26px system-ui, -apple-system, sans-serif'
  ctx.fillText(pickText(legend.badge, locale).toUpperCase(), W / 2, plateTop + 148, frameW - 80)

  // Bottom grounding bar
  const barGrad = ctx.createLinearGradient(frameX, 0, frameX + frameW, 0)
  barGrad.addColorStop(0, 'rgba(0, 168, 89, 0)')
  barGrad.addColorStop(0.5, img ? primaryHexColor : legend.accentColor)
  barGrad.addColorStop(1, 'rgba(0, 168, 89, 0)')
  ctx.fillStyle = barGrad
  ctx.fillRect(frameX, frameY + frameH - 12, frameW, 12)

  ctx.restore()

  // Outer metallic frame border morphs heritage gold <-> neon emerald
  drawRoundedRect(ctx, frameX, frameY, frameW, frameH, cornerR)
  const borderGrad = ctx.createLinearGradient(frameX, frameY, frameX + frameW, frameY + frameH)
  if (img) {
    borderGrad.addColorStop(0, primaryHexColor)
    borderGrad.addColorStop(0.5, secondaryColor)
    borderGrad.addColorStop(1, primaryHexColor)
  } else {
    borderGrad.addColorStop(0, '#4ade80')
    borderGrad.addColorStop(0.35, 'rgba(230, 194, 90, 0.85)')
    borderGrad.addColorStop(0.7, 'rgba(0, 168, 89, 0.65)')
    borderGrad.addColorStop(1, '#4ade80')
  }
  ctx.strokeStyle = borderGrad
  ctx.lineWidth = img ? 5 + (1 - t) * 2.5 : 5
  ctx.stroke()

  // Inner archival double hairline (stronger in heritage archive mode)
  drawRoundedRect(ctx, frameX + 12, frameY + 12, frameW - 24, frameH - 24, cornerR - 10)
  ctx.strokeStyle = img
    ? t < 0.5
      ? `rgba(230, 194, 90, ${(0.55 - t * 0.4).toFixed(2)})`
      : 'rgba(74, 222, 128, 0.28)'
    : 'rgba(255, 255, 255, 0.16)'
  ctx.lineWidth = img && t < 0.5 ? 2.5 : 1.5
  ctx.stroke()

  // Corner museum bracket accents
  ctx.strokeStyle = img ? primaryHexColor : '#E6C25A'
  ctx.lineWidth = 5
  const bLen = img ? 50 - t * 18 : 42
  const inset = 22
  const corners = [
    [frameX + inset, frameY + inset, 1, 1],
    [frameX + frameW - inset, frameY + inset, -1, 1],
    [frameX + inset, frameY + frameH - inset, 1, -1],
    [frameX + frameW - inset, frameY + frameH - inset, -1, -1],
  ]
  for (const [cx, cy, sx, sy] of corners) {
    ctx.beginPath()
    ctx.moveTo(cx, cy + sy * bLen)
    ctx.lineTo(cx, cy)
    ctx.lineTo(cx + sx * bLen, cy)
    ctx.stroke()
  }

  return { canvas, aspect: W / H, isCutout: false }
}

/**
 * Generates a high-contrast museum-grade canvas texture for the AR athlete entity.
 * Automatically switches to a silhouette standee when a transparent PNG cutout is provided.
 */
export async function renderLegendTotem(
  legend: LegendData,
  locale: Locale,
  overrideUrl?: string,
  eraBlend = 0
): Promise<TotemRenderResult> {
  const url = overrideUrl ?? legend.imageUrl
  if (!url || legend.portraitMode === 'monogram') {
    const crestImg = await loadImage('./assets/sporting-crest.svg').catch(() => null)
    return drawArchivalMonolith(null, legend, locale, crestImg, eraBlend)
  }

  let img: HTMLImageElement | null = null
  try {
    img = await loadImage(url)
  } catch {
    img = null
  }

  if (img && (legend.portraitMode === 'cutout' || (legend.portraitMode === 'auto' && detectTransparency(img)))) {
    return drawCutoutStandee(img, legend)
  }

  const crestImg = img ? null : await loadImage('./assets/sporting-crest.svg').catch(() => null)
  return drawArchivalMonolith(img, legend, locale, crestImg, eraBlend)
}
