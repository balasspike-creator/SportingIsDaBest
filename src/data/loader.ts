import bundledCatalog from './legends.json'
import type { LegendsCatalog } from '../types'

const CMS_CACHE_KEY = 'sporting_ar_cms_cache_v2'

function isValidCatalog(data: unknown): data is LegendsCatalog {
  if (!data || typeof data !== 'object') return false
  const c = data as Partial<LegendsCatalog>
  return Array.isArray(c.legends) && c.legends.length > 0 && typeof c.defaultLegendId === 'string'
}

export interface LoadedCatalogResult {
  catalog: LegendsCatalog
  source: 'remote-cms' | 'local-json' | 'cache' | 'bundled'
}

/**
 * Loads the legends catalog externally so club/museum teams can update content
 * without recompiling code. Priority:
 * 1) ?cms=<https-url> query param (validated + cached)
 * 2) ./data/legends.json (copied to dist/data/legends.json by webpack)
 * 3) localStorage cache (resilient on spotty matchday 4G)
 * 4) bundled legends.json fallback (guaranteed offline)
 */
export async function loadLegendsCatalog(): Promise<LoadedCatalogResult> {
  const params = new URLSearchParams(window.location.search)
  const cmsOverride = params.get('cms')

  const tryFetch = async (url: string, source: 'remote-cms' | 'local-json') => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 3500)
    try {
      const res = await fetch(url, {
        signal: controller.signal,
        cache: source === 'remote-cms' ? 'no-store' : 'default',
      })
      if (!res.ok) return null
      const json: unknown = await res.json()
      if (!isValidCatalog(json)) return null
      try {
        localStorage.setItem(CMS_CACHE_KEY, JSON.stringify(json))
      } catch {
        // Quota or private mode — ignore safely
      }
      return { catalog: json, source }
    } catch {
      return null
    } finally {
      window.clearTimeout(timer)
    }
  }

  if (cmsOverride && /^https?:\/\//i.test(cmsOverride)) {
    const remote = await tryFetch(cmsOverride, 'remote-cms')
    if (remote) return remote
  }

  const local = await tryFetch('./data/legends.json', 'local-json')
  if (local) return local

  try {
    const cached = localStorage.getItem(CMS_CACHE_KEY)
    if (cached) {
      const parsed: unknown = JSON.parse(cached)
      if (isValidCatalog(parsed)) {
        return { catalog: parsed, source: 'cache' }
      }
    }
  } catch {
    // ignore invalid cache
  }

  return {
    catalog: bundledCatalog as unknown as LegendsCatalog,
    source: 'bundled',
  }
}
