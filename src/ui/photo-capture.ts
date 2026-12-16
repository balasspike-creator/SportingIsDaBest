import type { LegendData, Locale } from '../types'
import { pickText } from '../core/i18n'

export interface CapturedPhoto {
  blob: Blob
  url: string
  filename: string
}

function loadImageFromSrc(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

async function grabSourceFrame(world: any, isArCameraActive: boolean): Promise<HTMLImageElement | HTMLCanvasElement> {
  // 1. Live 8th Wall AR frame (camera + WebGL composited)
  if (isArCameraActive && window.XR8?.CanvasScreenshot?.takeScreenshot && window.XR8?.addCameraPipelineModule) {
    try {
      const mod = window.XR8.CanvasScreenshot.pipelineModule()
      try {
        window.XR8.addCameraPipelineModule(mod)
      } catch {
        // Already registered
      }
      const base64 = await window.XR8.CanvasScreenshot.takeScreenshot()
      const dataUrl = base64.startsWith('data:') ? base64 : `data:image/jpeg;base64,${base64}`
      return await loadImageFromSrc(dataUrl)
    } catch {
      // Fall back to direct WebGL canvas capture below
    }
  }

  // 2. Direct Three.js renderer snapshot (works in simulator & 3D studio preview!)
  const renderer = world?.three?.renderer
  const scene = world?.three?.scene
  const activeCamera = world?.three?.activeCamera
  if (renderer && scene && activeCamera) {
    renderer.render(scene, activeCamera)
  }

  const canvas = renderer?.domElement as HTMLCanvasElement | undefined
  if (!canvas) {
    throw new Error('No WebGL canvas available for capture')
  }
  return canvas
}

let crestPromise: Promise<HTMLImageElement | null> | null = null
function loadSportingCrest(): Promise<HTMLImageElement | null> {
  if (!crestPromise) {
    crestPromise = new Promise((resolve) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = () => resolve(null)
      img.src = './assets/sporting-crest.svg'
    })
  }
  return crestPromise
}

async function drawCrest(ctx: CanvasRenderingContext2D, x: number, y: number, size: number): Promise<void> {
  const crest = await loadSportingCrest()
  ctx.save()
  ctx.beginPath()
  ctx.arc(x + size / 2, y + size / 2, size / 2 + 2, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)'
  ctx.fill()
  ctx.lineWidth = 2.5
  ctx.strokeStyle = '#E6C25A'
  ctx.stroke()

  if (crest) {
    const ratio = crest.naturalWidth / Math.max(1, crest.naturalHeight)
    const maxDim = size * 0.78
    const drawW = ratio >= 1 ? maxDim : maxDim * ratio
    const drawH = ratio >= 1 ? maxDim / ratio : maxDim
    ctx.drawImage(crest, x + (size - drawW) / 2, y + (size - drawH) / 2, drawW, drawH)
  }
  ctx.restore()
}

/**
 * Captures the live AR scene or 3D preview and composites a subtle Sporting CP
 * commemorative museum frame ready for Instagram/TikTok/WhatsApp sharing.
 */
export async function captureCommemorativePhoto(
  world: any,
  legend: LegendData,
  locale: Locale,
  frameSubtext: string,
  isArCameraActive: boolean
): Promise<CapturedPhoto> {
  const source = await grabSourceFrame(world, isArCameraActive)
  const srcW = source instanceof HTMLImageElement ? source.naturalWidth : source.width
  const srcH = source instanceof HTMLImageElement ? source.naturalHeight : source.height

  // Export crisp 1080px-wide portrait/landscape card
  const outW = 1080
  const aspect = Math.max(0.56, Math.min(1.5, srcH / Math.max(1, srcW)))
  const outH = Math.round(outW * aspect)

  const canvas = document.createElement('canvas')
  canvas.width = outW
  canvas.height = outH
  const ctx = canvas.getContext('2d')!

  // Deep emerald background behind transparent WebGL frames
  const bg = ctx.createRadialGradient(outW * 0.5, outH * 0.35, 80, outW * 0.5, outH * 0.5, Math.max(outW, outH) * 0.8)
  bg.addColorStop(0, '#0c472e')
  bg.addColorStop(1, '#03130c')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, outW, outH)

  // Draw AR frame with cover scaling
  const srcRatio = srcW / Math.max(1, srcH)
  const outRatio = outW / outH
  let dw = outW
  let dh = outH
  let dx = 0
  let dy = 0
  if (srcRatio > outRatio) {
    dw = outH * srcRatio
    dx = (outW - dw) / 2
  } else {
    dh = outW / srcRatio
    dy = (outH - dh) / 2
  }
  ctx.drawImage(source, dx, dy, dw, dh)

  // Subtle top & bottom emerald vignette for high legibility
  const topGrad = ctx.createLinearGradient(0, 0, 0, 210)
  topGrad.addColorStop(0, 'rgba(3, 18, 12, 0.72)')
  topGrad.addColorStop(1, 'rgba(3, 18, 12, 0)')
  ctx.fillStyle = topGrad
  ctx.fillRect(0, 0, outW, 210)

  const botGrad = ctx.createLinearGradient(0, outH - 290, 0, outH)
  botGrad.addColorStop(0, 'rgba(3, 18, 12, 0)')
  botGrad.addColorStop(0.55, 'rgba(3, 18, 12, 0.78)')
  botGrad.addColorStop(1, 'rgba(2, 12, 8, 0.94)')
  ctx.fillStyle = botGrad
  ctx.fillRect(0, outH - 290, outW, 290)

  // Thin gold hairline museum border
  ctx.strokeStyle = 'rgba(230, 194, 90, 0.72)'
  ctx.lineWidth = 3
  ctx.strokeRect(28, 28, outW - 56, outH - 56)

  // Corner emerald accents
  ctx.strokeStyle = '#4ade80'
  ctx.lineWidth = 6
  const l = 38
  const m = 28
  ctx.beginPath()
  ctx.moveTo(m, m + l); ctx.lineTo(m, m); ctx.lineTo(m + l, m)
  ctx.moveTo(outW - m - l, m); ctx.lineTo(outW - m, m); ctx.lineTo(outW - m, m + l)
  ctx.moveTo(m, outH - m - l); ctx.lineTo(m, outH - m); ctx.lineTo(m + l, outH - m)
  ctx.moveTo(outW - m - l, outH - m); ctx.lineTo(outW - m, outH - m); ctx.lineTo(outW - m, outH - m - l)
  ctx.stroke()

  // Top-left official 2026 Sporting CP crest badge
  await drawCrest(ctx, 56, 54, 62)
  ctx.fillStyle = '#ffffff'
  ctx.font = '800 28px system-ui, -apple-system, sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText('MUSEU SPORTING AR', 128, 84)
  ctx.fillStyle = '#86efac'
  ctx.font = '600 20px system-ui, -apple-system, sans-serif'
  ctx.fillText(pickText(legend.locationZone, locale).toUpperCase(), 128, 110)

  // Bottom commemorative legend signature
  ctx.textAlign = 'left'
  ctx.fillStyle = '#E6C25A'
  ctx.font = '700 22px system-ui, -apple-system, sans-serif'
  ctx.fillText(pickText(legend.badge, locale).toUpperCase(), 62, outH - 134)

  ctx.fillStyle = '#ffffff'
  ctx.font = '800 54px system-ui, -apple-system, sans-serif'
  ctx.fillText(legend.name, 62, outH - 80)

  ctx.fillStyle = '#d1fae5'
  ctx.font = '600 24px system-ui, -apple-system, sans-serif'
  ctx.fillText(`${legend.era}  ·  ${frameSubtext}`, 62, outH - 48)

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      b => (b ? resolve(b) : reject(new Error('Failed to encode photo'))),
      'image/png',
      0.95
    )
  })

  const slug = legend.id.replace(/[^a-z0-9-]+/gi, '-')
  return {
    blob,
    url: URL.createObjectURL(blob),
    filename: `sporting-ar-${slug}.png`,
  }
}
