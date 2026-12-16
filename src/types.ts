export type Locale = 'pt' | 'en' | 'es'

export type LocalizedText = Record<Locale, string>

export type ZoneKey = 'pavilhao' | 'estadio' | 'violinos-fundadores'

export type MemorialType = 'passeio' | 'porta' | 'estatua' | 'busto' | 'rua' | 'campo'

export interface LegendCoords {
  lat: number
  lng: number
}

export interface LegendStat {
  value: string
  label: LocalizedText
}

export interface LegendTopic {
  id: string
  title: LocalizedText
  text: LocalizedText
}

export interface LegendQuiz {
  question: LocalizedText
  options: Record<Locale, string[]>
  correctIndex: number
  explanation: LocalizedText
}

export interface LegendCta {
  label: LocalizedText
  sublabel: LocalizedText
  url: string
  kind: 'museum' | 'store'
}

export interface LegendQuote {
  text: LocalizedText
  context: LocalizedText
}

export interface LegendData {
  id: string
  targetName: string
  shortName: string
  name: string
  era: string
  zoneKey: ZoneKey
  memorialType: MemorialType
  coords: LegendCoords
  clue: LocalizedText
  scanKeywords: string[]
  badge: LocalizedText
  discipline: LocalizedText
  locationZone: LocalizedText
  yearsLabel: LocalizedText
  accentColor: string
  imageUrl?: string
  portraitMode: 'auto' | 'archival' | 'cutout' | 'monogram'
  photoCredit: string
  photoLicenseUrl?: string
  audioUrl?: string
  voiceScript: LocalizedText
  quote: LegendQuote
  stats: LegendStat[]
  topics: LegendTopic[]
  quiz: LegendQuiz
  cta: LegendCta
}

export interface LegendsCatalog {
  version: string
  updatedAt: string
  venue: LocalizedText
  defaultLegendId: string
  legends: LegendData[]
}

export type AnchorMode = 'none' | 'image-target-slam' | 'manual-slam' | 'preview-3d'

export interface ImageTargetEntry {
  name: string
  legendId: string
  jsonUrl: string
  physicalWidthMeters?: number
}

export interface PassportState {
  discovered: string[]
  quizzesSolved: string[]
  quizAttempts: Record<string, number>
  firstVisitAt: number
  completedAt?: number
}

export type AnalyticsEventName =
  | 'session_start'
  | 'plaque_opened'
  | 'target_found'
  | 'ocr_matched'
  | 'map_opened'
  | 'topic_viewed'
  | 'voice_played'
  | 'voice_completed'
  | 'quiz_answered'
  | 'photo_captured'
  | 'photo_shared'
  | 'cta_clicked'
  | 'language_changed'
  | 'passport_opened'

export interface AnalyticsSummary {
  totalEvents: number
  legendViews: Record<string, number>
  legendDwellMs: Record<string, number>
  topicViews: Record<string, number>
  voicePlays: number
  quizzesSolved: number
  photosCaptured: number
  ctaClicks: number
  languageCounts: Record<Locale, number>
  recentEvents: Array<{ name: AnalyticsEventName; legendId?: string; detail?: string; ts: number }>
}

export interface XRImageTargetPose {
  name: string
  position: { x: number; y: number; z: number }
  rotation: { x: number; y: number; z: number; w: number }
  scale: number
  scaledWidth?: number
  scaledHeight?: number
}

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    THREE?: any
    TextDetector?: new () => {
      detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue?: string }>>
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    XR8?: {
      XrController?: {
        configure: (config: Record<string, unknown>) => void
        recenter?: () => void
      }
      CanvasScreenshot?: {
        pipelineModule: () => { name: string }
        takeScreenshot: () => Promise<string>
        setForegroundCanvas?: (canvas: HTMLCanvasElement) => void
      }
      addCameraPipelineModule?: (module: { name: string }) => void
      isInitialized?: () => boolean
    }
  }
}
