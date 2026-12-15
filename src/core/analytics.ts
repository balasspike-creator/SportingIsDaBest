import type { AnalyticsEventName, AnalyticsSummary, Locale } from '../types'

const ANALYTICS_KEY = 'sporting_ar_analytics_v1'
const MAX_RECENT_EVENTS = 25

function emptySummary(): AnalyticsSummary {
  return {
    totalEvents: 0,
    legendViews: {},
    legendDwellMs: {},
    topicViews: {},
    voicePlays: 0,
    quizzesSolved: 0,
    photosCaptured: 0,
    ctaClicks: 0,
    languageCounts: { pt: 0, en: 0, es: 0 },
    recentEvents: [],
  }
}

export function getAnalyticsSummary(): AnalyticsSummary {
  try {
    const raw = localStorage.getItem(ANALYTICS_KEY)
    if (!raw) return emptySummary()
    const parsed = JSON.parse(raw) as Partial<AnalyticsSummary>
    return {
      ...emptySummary(),
      ...parsed,
      languageCounts: {
        pt: parsed.languageCounts?.pt ?? 0,
        en: parsed.languageCounts?.en ?? 0,
        es: parsed.languageCounts?.es ?? 0,
      },
      recentEvents: Array.isArray(parsed.recentEvents) ? parsed.recentEvents : [],
    }
  } catch {
    return emptySummary()
  }
}

function saveSummary(summary: AnalyticsSummary): void {
  try {
    localStorage.setItem(ANALYTICS_KEY, JSON.stringify(summary))
  } catch {
    // ignore storage errors
  }
}

class AnalyticsTracker {
  private activeLegendId: string | null = null
  private activeLegendStartedAt = 0
  private endpoint: string | null = null

  constructor() {
    const param = new URLSearchParams(window.location.search).get('analytics')
    if (param && /^https?:\/\//i.test(param)) {
      this.endpoint = param
    }
  }

  track(name: AnalyticsEventName, legendId?: string, detail?: string): void {
    const summary = getAnalyticsSummary()
    const ts = Date.now()
    summary.totalEvents += 1

    if (name === 'plaque_opened' && legendId) {
      this.flushDwellInto(summary, ts)
      this.activeLegendId = legendId
      this.activeLegendStartedAt = ts
      summary.legendViews[legendId] = (summary.legendViews[legendId] || 0) + 1
    } else if (name === 'topic_viewed' && legendId && detail) {
      const key = `${legendId}:${detail}`
      summary.topicViews[key] = (summary.topicViews[key] || 0) + 1
    } else if (name === 'voice_played') {
      summary.voicePlays += 1
    } else if (name === 'quiz_answered' && detail === 'correct') {
      summary.quizzesSolved += 1
    } else if (name === 'photo_captured') {
      summary.photosCaptured += 1
    } else if (name === 'cta_clicked') {
      summary.ctaClicks += 1
    } else if (name === 'language_changed' && (detail === 'pt' || detail === 'en' || detail === 'es')) {
      summary.languageCounts[detail as Locale] += 1
    }

    summary.recentEvents.unshift({ name, legendId, detail, ts })
    if (summary.recentEvents.length > MAX_RECENT_EVENTS) {
      summary.recentEvents.length = MAX_RECENT_EVENTS
    }

    saveSummary(summary)
    this.sendBeaconIfConfigured({ name, legendId, detail, ts })
  }

  flushDwell(): void {
    if (!this.activeLegendId || !this.activeLegendStartedAt) return
    const summary = getAnalyticsSummary()
    this.flushDwellInto(summary, Date.now())
    saveSummary(summary)
  }

  private flushDwellInto(summary: AnalyticsSummary, now: number): void {
    if (!this.activeLegendId || !this.activeLegendStartedAt) return
    const delta = Math.max(0, Math.min(now - this.activeLegendStartedAt, 10 * 60 * 1000))
    summary.legendDwellMs[this.activeLegendId] = (summary.legendDwellMs[this.activeLegendId] || 0) + delta
    this.activeLegendStartedAt = now
  }

  private sendBeaconIfConfigured(payload: Record<string, unknown>): void {
    if (!this.endpoint || typeof navigator.sendBeacon !== 'function') return
    try {
      const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' })
      navigator.sendBeacon(this.endpoint, blob)
    } catch {
      // Anonymous non-blocking telemetry — ignore network errors
    }
  }

  reset(): AnalyticsSummary {
    this.activeLegendId = null
    this.activeLegendStartedAt = 0
    const fresh = emptySummary()
    saveSummary(fresh)
    return fresh
  }
}

export const analytics = new AnalyticsTracker()
