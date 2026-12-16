import type { Locale } from '../types'

export interface VoiceCallbacks {
  onCaption: (caption: string, progress: number) => void
  onEnd: (completed: boolean) => void
  onFallbackMode?: () => void
}

export interface VoiceController {
  play: (script: string, locale: Locale, audioUrl: string | undefined, callbacks: VoiceCallbacks) => void
  stop: () => void
  isPlaying: () => boolean
}

function splitIntoChunks(text: string, maxChars = 68): string[] {
  const sentences = text.match(/[^.!?]+[.!?]*/g) || [text]
  const chunks: string[] = []
  for (const s of sentences) {
    const trimmed = s.trim()
    if (!trimmed) continue
    if (trimmed.length <= maxChars) {
      chunks.push(trimmed)
      continue
    }
    const words = trimmed.split(/\s+/)
    let line = ''
    for (const w of words) {
      if ((line + ' ' + w).trim().length > maxChars && line) {
        chunks.push(line.trim())
        line = w
      } else {
        line = (line + ' ' + w).trim()
      }
    }
    if (line.trim()) chunks.push(line.trim())
  }
  return chunks.length ? chunks : [text]
}

function pickBestVoice(locale: Locale): SpeechSynthesisVoice | null {
  if (!('speechSynthesis' in window)) return null
  const voices = window.speechSynthesis.getVoices()
  if (!voices.length) return null

  const preferred =
    locale === 'pt'
      ? ['pt-pt', 'pt']
      : locale === 'es'
        ? ['es-es', 'es-pt', 'es']
        : ['en-gb', 'en-us', 'en']

  for (const prefix of preferred) {
    const match = voices.find(v => v.lang.toLowerCase().startsWith(prefix))
    if (match) return match
  }
  return null
}

/**
 * Plays a legend's narration either via a real archival audio file (`audioUrl`)
 * or Web Speech API with synchronized live captions (essential in loud matchday crowds).
 */
export function createVoiceController(): VoiceController {
  let playing = false
  let audioEl: HTMLAudioElement | null = null
  let captionTimer: number | null = null
  let activeCallbacks: VoiceCallbacks | null = null

  // Pre-warm speech voices early (Chrome/Safari often return [] on the first call)
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.getVoices()
      window.speechSynthesis.onvoiceschanged = () => {
        try { window.speechSynthesis.getVoices() } catch { /* ignore */ }
      }
    } catch {
      // ignore
    }
  }

  const clearTimers = () => {
    if (captionTimer !== null) {
      window.clearInterval(captionTimer)
      captionTimer = null
    }
  }

  const stop = (completed = false) => {
    clearTimers()
    if (audioEl) {
      try {
        audioEl.pause()
        audioEl.src = ''
      } catch {
        // ignore
      }
      audioEl = null
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel()
      } catch {
        // ignore
      }
    }
    const cb = activeCallbacks
    activeCallbacks = null
    if (playing) {
      playing = false
      cb?.onEnd(completed)
    }
  }

  const startTimedCaptions = (chunks: string[], durationMs: number, callbacks: VoiceCallbacks, finishOnEnd: boolean) => {
    clearTimers()
    const totalChars = chunks.reduce((acc, c) => acc + c.length, 0) || 1
    const start = performance.now()
    let lastIdx = -1

    const update = () => {
      const elapsed = performance.now() - start
      const progress = Math.min(1, elapsed / Math.max(1200, durationMs))
      let cursor = 0
      let idx = chunks.length - 1
      for (let i = 0; i < chunks.length; i += 1) {
        cursor += chunks[i].length / totalChars
        if (progress <= cursor) {
          idx = i
          break
        }
      }
      if (idx !== lastIdx) {
        lastIdx = idx
      }
      callbacks.onCaption(chunks[idx], progress)
      if (progress >= 1 && finishOnEnd) {
        stop(true)
      }
    }

    update()
    captionTimer = window.setInterval(update, 120)
  }

  const play = (script: string, locale: Locale, audioUrl: string | undefined, callbacks: VoiceCallbacks) => {
    stop(false)
    playing = true
    activeCallbacks = callbacks
    const chunks = splitIntoChunks(script)

    // 1. Real audio clip takes priority when provided in CMS
    if (audioUrl) {
      const audio = new Audio(audioUrl)
      audioEl = audio
      audio.onloadedmetadata = () => {
        if (audioEl !== audio) return
        const durationMs = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration * 1000 : script.length * 68
        startTimedCaptions(chunks, durationMs, callbacks, false)
      }
      audio.onended = () => {
        if (audioEl !== audio) return
        callbacks.onCaption(chunks[chunks.length - 1], 1)
        stop(true)
      }
      audio.onerror = () => {
        if (audioEl !== audio) return
        audioEl = null
        // Fall through to Web Speech / captions
        playSpeechOrCaptions(script, chunks, locale, callbacks)
      }
      audio.play().catch(() => {
        if (audioEl !== audio) return
        audioEl = null
        playSpeechOrCaptions(script, chunks, locale, callbacks)
      })
      return
    }

    playSpeechOrCaptions(script, chunks, locale, callbacks)
  }

  const playSpeechOrCaptions = (
    script: string,
    chunks: string[],
    locale: Locale,
    callbacks: VoiceCallbacks
  ) => {
    const estimatedMs = Math.max(4500, Math.min(32000, script.length * 66))

    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      callbacks.onFallbackMode?.()
      startTimedCaptions(chunks, estimatedMs, callbacks, true)
      return
    }

    try {
      const utter = new SpeechSynthesisUtterance(script)
      utter.lang = locale === 'pt' ? 'pt-PT' : locale === 'es' ? 'es-ES' : 'en-GB'
      utter.rate = 0.96
      utter.pitch = 1
      const voice = pickBestVoice(locale)
      if (voice) utter.voice = voice

      let speechStarted = false
      utter.onstart = () => {
        speechStarted = true
      }
      utter.onboundary = (ev) => {
        if (!playing || typeof ev.charIndex !== 'number') return
        const progress = Math.min(1, ev.charIndex / Math.max(1, script.length))
        const totalChars = chunks.reduce((acc, c) => acc + c.length, 0) || 1
        let cursor = 0
        let chosen = chunks[0]
        for (const chunk of chunks) {
          cursor += chunk.length / totalChars
          if (progress <= cursor) {
            chosen = chunk
            break
          }
          chosen = chunk
        }
        callbacks.onCaption(chosen, progress)
      }
      utter.onend = () => {
        if (!playing) return
        callbacks.onCaption(chunks[chunks.length - 1], 1)
        stop(true)
      }
      utter.onerror = () => {
        if (!playing) return
        if (!speechStarted) {
          callbacks.onFallbackMode?.()
          startTimedCaptions(chunks, estimatedMs, callbacks, true)
        } else {
          stop(false)
        }
      }

      startTimedCaptions(chunks, estimatedMs, callbacks, false)
      window.speechSynthesis.speak(utter)

      // Safety fallback if engine silently ignores speak()
      window.setTimeout(() => {
        if (playing && !speechStarted && !audioEl) {
          callbacks.onFallbackMode?.()
          startTimedCaptions(chunks, estimatedMs, callbacks, true)
        }
      }, 900)
    } catch {
      callbacks.onFallbackMode?.()
      startTimedCaptions(chunks, estimatedMs, callbacks, true)
    }
  }

  return {
    play,
    stop: () => stop(false),
    isPlaying: () => playing,
  }
}
