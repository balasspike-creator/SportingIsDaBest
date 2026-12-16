import type { LegendData } from '../types'

function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export interface MatchResult {
  legend: LegendData
  score: number
  matchedTerm: string
}

/**
 * Accent-insensitive fuzzy matcher between OCR / user-entered plaque text
 * and every legend in the catalog (names, short names, gate numbers, clues).
 */
export function matchLegendsByText(rawInput: string, legends: LegendData[]): MatchResult[] {
  const query = normalizeText(rawInput)
  if (!query || query.length < 2) return []

  const results: MatchResult[] = []

  for (const legend of legends) {
    const candidates = [
      legend.name,
      legend.shortName,
      legend.id.replace(/^placa-/, '').replace(/-/g, ' '),
      ...legend.scanKeywords,
    ]
    let bestScore = 0
    let bestTerm = ''

    for (const candidate of candidates) {
      const norm = normalizeText(candidate)
      if (!norm) continue

      if (query === norm) {
        if (100 > bestScore) {
          bestScore = 100
          bestTerm = candidate
        }
      } else if (query.includes(norm) && norm.length >= 3) {
        const s = 88 + Math.min(10, norm.length / 2)
        if (s > bestScore) {
          bestScore = s
          bestTerm = candidate
        }
      } else if (norm.includes(query) && query.length >= 3) {
        const s = 70 + Math.min(15, (query.length / norm.length) * 15)
        if (s > bestScore) {
          bestScore = s
          bestTerm = candidate
        }
      } else {
        // Token overlap score for multi-word OCR snippets
        const qTokens = query.split(' ').filter(t => t.length >= 3)
        const cTokens = norm.split(' ').filter(t => t.length >= 3)
        if (qTokens.length && cTokens.length) {
          let hits = 0
          for (const qt of qTokens) {
            if (cTokens.some(ct => ct === qt || (qt.length >= 4 && ct.startsWith(qt)))) {
              hits += 1
            }
          }
          if (hits > 0) {
            const s = (hits / cTokens.length) * 65
            if (s > bestScore) {
              bestScore = s
              bestTerm = candidate
            }
          }
        }
      }
    }

    if (bestScore >= 32) {
      results.push({ legend, score: bestScore, matchedTerm: bestTerm })
    }
  }

  return results.sort((a, b) => b.score - a.score)
}

export interface OcrScanOutcome {
  supported: boolean
  rawText: string
  matches: MatchResult[]
}

/**
 * Attempts on-device OCR using the browser's built-in TextDetector API
 * (zero heavy WASM downloads on matchday 4G/5G).
 * Reads from the live camera <video> when present, or the WebGL canvas.
 */
export async function scanFrameWithOcr(legends: LegendData[], world: any): Promise<OcrScanOutcome> {
  if (typeof window.TextDetector !== 'function') {
    return { supported: false, rawText: '', matches: [] }
  }

  const videoEl = document.querySelector('video') as HTMLVideoElement | null
  const canvasEl = world?.three?.renderer?.domElement as HTMLCanvasElement | undefined
  const source: ImageBitmapSource | null =
    videoEl && videoEl.readyState >= 2 ? videoEl : canvasEl || null

  if (!source) {
    return { supported: true, rawText: '', matches: [] }
  }

  try {
    const detector = new window.TextDetector()
    const blocks = await detector.detect(source)
    const rawText = blocks
      .map(b => b.rawValue || '')
      .filter(Boolean)
      .join(' ')
      .trim()

    if (!rawText) {
      return { supported: true, rawText: '', matches: [] }
    }

    return {
      supported: true,
      rawText,
      matches: matchLegendsByText(rawText, legends),
    }
  } catch {
    return { supported: true, rawText: '', matches: [] }
  }
}

/**
 * Computes approximate walking distance in meters between two WGS84 coordinates.
 */
export function distanceMeters(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const R = 6371000
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const s1 = Math.sin(dLat / 2)
  const s2 = Math.sin(dLng / 2)
  const h = s1 * s1 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * s2 * s2
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}
