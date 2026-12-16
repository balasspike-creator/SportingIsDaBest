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

  const frameX = 36
  const frameY = 36
  const frameW = W - 72
  const frameH = H - 72
  const cornerR = 44

  // Ambient emerald outer halo
  const outerGlow = ctx.createRadialGradient(W / 2, H * 0.46, 120, W / 2, H * 0.46, W * 0.62)
  outerGlow.addColorStop(0, `${legend.accentColor}40`)
  outerGlow.addColorStop(0.65, `${legend.accentColor}16`)
  outerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = outerGlow
  ctx.fillRect(0, 0, W, H)

  // Monolith body clipped
  ctx.save()
  drawRoundedRect(ctx, frameX, frameY, frameW, frameH, cornerR)
  ctx.clip()

  // Deep Sporting glass background
  const bg = ctx.createLinearGradient(0, frameY, 0, frameY + frameH)
  bg.addColorStop(0, '#092e1f')
  bg.addColorStop(0.6, '#051a11')
  bg.addColorStop(1, '#020c08')
  ctx.fillStyle = bg
  ctx.fillRect(frameX, frameY, frameW, frameH)

  if (img) {
    // Photo area fills top ~82% cleanly; Time Tunnel slider morphs archival sepia <-> modern vibrant!
    const photoH = Math.round(frameH * 0.84)
    const sat = (0.28 + eraBlend * 0.92).toFixed(2)
    const sepia = ((1 - eraBlend) * 0.34).toFixed(2)
    const contrast = (1.14 - eraBlend * 0.04).toFixed(2)
    ctx.save()
    ctx.filter = `contrast(${contrast}) brightness(1.03) saturate(${sat}) sepia(${sepia})`
    drawCoverImage(ctx, img, frameX, frameY, frameW, photoH, 0.16)
    ctx.restore()

    // Subtle Sporting emerald shadow tint for cohesive museum tone
    const tint = ctx.createLinearGradient(0, frameY, 0, frameY + photoH)
    tint.addColorStop(0, eraBlend > 0.5 ? 'rgba(0, 168, 89, 0.10)' : 'rgba(6, 46, 29, 0.24)')
    tint.addColorStop(0.55, 'rgba(0, 168, 89, 0.05)')
    tint.addColorStop(1, 'rgba(3, 18, 12, 0.96)')
    ctx.fillStyle = tint
    ctx.fillRect(frameX, frameY, frameW, photoH)

    // Vignette around portrait edges
    const vig = ctx.createRadialGradient(
      W / 2,
      frameY + photoH * 0.44,
      frameW * 0.22,
      W / 2,
      frameY + photoH * 0.48,
      frameW * 0.72
    )
    vig.addColorStop(0, 'rgba(0,0,0,0)')
    vig.addColorStop(1, 'rgba(2, 12, 8, 0.56)')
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

  // Subtle holographic scanlines
  ctx.fillStyle = 'rgba(74, 222, 128, 0.028)'
  for (let y = frameY; y < frameY + frameH; y += 6) {
    ctx.fillRect(frameX, y, frameW, 2)
  }

  // Top badge plate
  const pillY = frameY + 30
  const badgeText = `SCP · ${legend.era}`
  ctx.font = '700 24px system-ui, -apple-system, sans-serif'
  const textW = ctx.measureText(badgeText).width
  const pillW = textW + 48
  const pillX = (W - pillW) / 2
  ctx.fillStyle = 'rgba(4, 20, 13, 0.78)'
  drawRoundedRect(ctx, pillX, pillY, pillW, 48, 24)
  ctx.fill()
  ctx.strokeStyle = 'rgba(230, 194, 90, 0.65)'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.fillStyle = '#f5e19a'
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

  // Gold divider hairline
  ctx.strokeStyle = 'rgba(230, 194, 90, 0.7)'
  ctx.lineWidth = 2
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
  ctx.fillStyle = '#4ade80'
  ctx.font = '700 26px system-ui, -apple-system, sans-serif'
  ctx.fillText(pickText(legend.badge, locale).toUpperCase(), W / 2, plateTop + 148, frameW - 80)

  // Thin emerald bottom grounding bar
  const barGrad = ctx.createLinearGradient(frameX, 0, frameX + frameW, 0)
  barGrad.addColorStop(0, 'rgba(0, 168, 89, 0)')
  barGrad.addColorStop(0.5, legend.accentColor)
  barGrad.addColorStop(1, 'rgba(0, 168, 89, 0)')
  ctx.fillStyle = barGrad
  ctx.fillRect(frameX, frameY + frameH - 12, frameW, 12)

  ctx.restore()

  // Outer crisp metallic-emerald frame border
  drawRoundedRect(ctx, frameX, frameY, frameW, frameH, cornerR)
  const borderGrad = ctx.createLinearGradient(frameX, frameY, frameX + frameW, frameY + frameH)
  borderGrad.addColorStop(0, '#4ade80')
  borderGrad.addColorStop(0.35, 'rgba(230, 194, 90, 0.85)')
  borderGrad.addColorStop(0.7, 'rgba(0, 168, 89, 0.65)')
  borderGrad.addColorStop(1, '#4ade80')
  ctx.strokeStyle = borderGrad
  ctx.lineWidth = 5
  ctx.stroke()

  // Inner subtle hairline
  drawRoundedRect(ctx, frameX + 10, frameY + 10, frameW - 20, frameH - 20, cornerR - 8)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)'
  ctx.lineWidth = 1.5
  ctx.stroke()

  // Corner museum bracket accents
  ctx.strokeStyle = '#E6C25A'
  ctx.lineWidth = 5
  const bLen = 42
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
