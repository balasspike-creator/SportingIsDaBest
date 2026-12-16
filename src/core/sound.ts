const MUTE_KEY = 'sporting_ar_muted_v1'

let audioCtx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (isSoundMuted()) return null
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctx) return null
    try {
      audioCtx = new Ctx()
    } catch {
      return null
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

export function isSoundMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    return false
  }
}

export function setSoundMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0')
  } catch {
    // ignore storage errors
  }
}

export function toggleSoundMuted(): boolean {
  const next = !isSoundMuted()
  setSoundMuted(next)
  return next
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startAt: number,
  duration: number,
  gainPeak: number,
  type: OscillatorType = 'triangle'
): void {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, startAt)
  gain.gain.setValueAtTime(0.0001, startAt)
  gain.gain.exponentialRampToValueAtTime(gainPeak, startAt + Math.min(0.04, duration * 0.25))
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(startAt)
  osc.stop(startAt + duration + 0.02)
}

export function playDiscoveryChime(): void {
  const ctx = getCtx()
  if (!ctx) return
  const t = ctx.currentTime
  playTone(ctx, 523.25, t, 0.35, 0.08, 'triangle')
  playTone(ctx, 659.25, t + 0.09, 0.38, 0.08, 'triangle')
  playTone(ctx, 783.99, t + 0.18, 0.45, 0.09, 'triangle')
  playTone(ctx, 1046.5, t + 0.28, 0.65, 0.07, 'sine')
}

export function playQuizSuccess(): void {
  const ctx = getCtx()
  if (!ctx) return
  const t = ctx.currentTime
  playTone(ctx, 587.33, t, 0.28, 0.08, 'triangle')
  playTone(ctx, 880, t + 0.1, 0.52, 0.09, 'triangle')
}

export function playQuizWrong(): void {
  const ctx = getCtx()
  if (!ctx) return
  const t = ctx.currentTime
  playTone(ctx, 220, t, 0.18, 0.06, 'sine')
  playTone(ctx, 185, t + 0.11, 0.25, 0.05, 'sine')
}

export function playStartGun(): void {
  const ctx = getCtx()
  if (!ctx) return
  const t = ctx.currentTime
  const len = Math.floor(ctx.sampleRate * 0.16)
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i += 1) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.025))
  }
  const src = ctx.createBufferSource()
  src.buffer = buf
  const filter = ctx.createBiquadFilter()
  filter.type = 'highpass'
  filter.frequency.value = 600
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.18, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16)
  src.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  src.start(t)
}

export function playGoalCheer(): void {
  const ctx = getCtx()
  if (!ctx) return
  const t = ctx.currentTime
  // Subtle referee whistle chirp
  playTone(ctx, 2750, t, 0.14, 0.04, 'sine')
  playTone(ctx, 2680, t + 0.02, 0.12, 0.03, 'sine')
  // Soft filtered stadium crowd swell
  const len = Math.floor(ctx.sampleRate * 1.4)
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i += 1) {
    data[i] = Math.random() * 2 - 1
  }
  const src = ctx.createBufferSource()
  src.buffer = buf
  const bp = ctx.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.setValueAtTime(680, t)
  bp.frequency.exponentialRampToValueAtTime(1150, t + 0.5)
  bp.Q.value = 0.7
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(0.11, t + 0.25)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.38)
  src.connect(bp)
  bp.connect(gain)
  gain.connect(ctx.destination)
  src.start(t)
}

/**
 * Warm bowed string-inspired chord played when reuniting all 5 of the Cinco Violinos!
 */
export function playViolinChord(): void {
  const ctx = getCtx()
  if (!ctx) return
  const t = ctx.currentTime
  const notes = [293.66, 440, 587.33, 739.99, 880] // D major warm orchestral resonance
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.setValueAtTime(950, t)
  lp.frequency.exponentialRampToValueAtTime(2200, t + 0.8)
  lp.connect(ctx.destination)

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(freq, t + idx * 0.14)
    osc.detune.setValueAtTime((idx - 2) * 5, t + idx * 0.14)
    gain.gain.setValueAtTime(0.0001, t + idx * 0.14)
    gain.gain.exponentialRampToValueAtTime(0.032, t + idx * 0.14 + 0.35)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + idx * 0.14 + 2.4)
    osc.connect(gain)
    gain.connect(lp)
    osc.start(t + idx * 0.14)
    osc.stop(t + idx * 0.14 + 2.5)
  })
}

export function playTap(): void {
  const ctx = getCtx()
  if (!ctx) return
  playTone(ctx, 620, ctx.currentTime, 0.045, 0.025, 'sine')
}
