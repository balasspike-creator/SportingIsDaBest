import type { PhysicalComparison } from '../data/trivia'
import type { Locale } from '../types'
import { pickText } from '../core/i18n'

export type ScaleTapeDirection = 'side' | 'forward'

export interface ScaleTapeController {
  show: (rootObj: any, three: any, comparison: PhysicalComparison, locale: Locale, direction?: ScaleTapeDirection) => void
  hide: () => void
  isVisible: () => boolean
  getDirection: () => ScaleTapeDirection
  tick: (elapsedSec: number) => void
  dispose: () => void
}

function makeMarkerSprite(three: any, text: string, highlight: boolean): { sprite: any; tex: any; mat: any } {
  const canvas = document.createElement('canvas')
  canvas.width = 280
  canvas.height = 96
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, 280, 96)

  ctx.fillStyle = highlight ? 'rgba(230, 194, 90, 0.96)' : 'rgba(5, 24, 16, 0.92)'
  ctx.strokeStyle = highlight ? '#041910' : '#4ade80'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.roundRect(10, 16, 260, 64, 32)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = highlight ? '#041910' : '#ffffff'
  ctx.font = '800 30px system-ui, -apple-system, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 140, 49)

  const tex = new three.CanvasTexture(canvas)
  tex.needsUpdate = true
  const mat = new three.SpriteMaterial({ map: tex, transparent: true, depthTest: false })
  const sprite = new three.Sprite(mat)
  sprite.scale.set(1.02, 0.35, 1)
  return { sprite, tex, mat }
}

function makeFinishFlagSprite(three: any, text: string): { sprite: any; tex: any; mat: any } {
  const canvas = document.createElement('canvas')
  canvas.width = 384
  canvas.height = 128
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, 384, 128)

  // Pennant flag shape
  ctx.fillStyle = '#00A859'
  ctx.strokeStyle = '#E6C25A'
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.moveTo(16, 18)
  ctx.lineTo(366, 18)
  ctx.lineTo(334, 62)
  ctx.lineTo(366, 106)
  ctx.lineTo(16, 106)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = '#ffffff'
  ctx.font = '800 26px system-ui, -apple-system, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text.slice(0, 22), 182, 62)

  const tex = new three.CanvasTexture(canvas)
  tex.needsUpdate = true
  const mat = new three.SpriteMaterial({ map: tex, transparent: true, depthTest: false })
  const sprite = new three.Sprite(mat)
  sprite.scale.set(1.42, 0.48, 1)
  return { sprite, tex, mat }
}

/**
 * Orientable, animated 3D metric tape extending along +X ('side') or -Z ('forward'),
 * with a traveling emerald light pulse and floating localized finish flag.
 */
export function createScaleTapeController(): ScaleTapeController {
  let group: any = null
  let parentObj: any = null
  let pulseStripMat: any = null
  let runnerWave: any = null
  let finishFlag: any = null
  let totalMeters = 10
  let currentDir: ScaleTapeDirection = 'side'
  let disposables: Array<{ dispose: () => void }> = []
  let visible = false

  const dispose = () => {
    if (group && parentObj) parentObj.remove(group)
    disposables.forEach((d) => {
      try { d.dispose() } catch { /* ignore */ }
    })
    disposables = []
    group = null
    pulseStripMat = null
    runnerWave = null
    finishFlag = null
    parentObj = null
    visible = false
  }

  const show = (
    rootObj: any,
    three: any,
    comparison: PhysicalComparison,
    locale: Locale,
    direction: ScaleTapeDirection = 'side'
  ) => {
    dispose()
    if (!rootObj || !three) return
    parentObj = rootObj
    currentDir = direction
    totalMeters = comparison.meters

    group = new three.Group()
    group.name = 'sporting-scale-tape'
    if (direction === 'forward') {
      group.rotation.y = Math.PI / 2 // maps local +X to -Z (straight down walkway)
    }

    const len = comparison.meters
    const stripGeo = new three.PlaneGeometry(len, 0.18)
    const stripMat = new three.MeshBasicMaterial({
      color: 0x00a859,
      transparent: true,
      opacity: 0.65,
      blending: three.AdditiveBlending,
      depthWrite: false,
      side: three.DoubleSide,
    })
    const strip = new three.Mesh(stripGeo, stripMat)
    strip.rotation.x = -Math.PI / 2
    strip.position.set(len / 2, 0.032, 0)
    group.add(strip)
    pulseStripMat = stripMat
    disposables.push(stripGeo, stripMat)

    // Traveling light-pulse wave gliding from 0m to end marker
    const waveGeo = new three.PlaneGeometry(Math.min(1.8, len * 0.22), 0.28)
    const waveMat = new three.MeshBasicMaterial({
      color: 0x86efac,
      transparent: true,
      opacity: 0.92,
      blending: three.AdditiveBlending,
      depthWrite: false,
      side: three.DoubleSide,
    })
    runnerWave = new three.Mesh(waveGeo, waveMat)
    runnerWave.rotation.x = -Math.PI / 2
    runnerWave.position.set(0.9, 0.04, 0)
    group.add(runnerWave)
    disposables.push(waveGeo, waveMat)

    // Gold border rails
    const railGeo = new three.PlaneGeometry(len, 0.028)
    const railMat = new three.MeshBasicMaterial({
      color: 0xe6c25a,
      transparent: true,
      opacity: 0.92,
      side: three.DoubleSide,
    })
    for (const zOff of [-0.105, 0.105]) {
      const rail = new three.Mesh(railGeo, railMat)
      rail.rotation.x = -Math.PI / 2
      rail.position.set(len / 2, 0.034, zOff)
      group.add(rail)
    }
    disposables.push(railGeo, railMat)

    // 1-metre subtle cross ticks for physical realism
    const meterTickGeo = new three.PlaneGeometry(0.03, 0.24)
    const meterTickMat = new three.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.38,
      side: three.DoubleSide,
    })
    disposables.push(meterTickGeo, meterTickMat)
    for (let m = 1; m < Math.floor(len); m += 1) {
      const mt = new three.Mesh(meterTickGeo, meterTickMat)
      mt.rotation.x = -Math.PI / 2
      mt.position.set(m, 0.036, 0)
      group.add(mt)
    }

    // Key comparison markers + localized badges
    for (let i = 0; i < comparison.markers.length; i += 1) {
      const mk = comparison.markers[i]
      const isLast = i === comparison.markers.length - 1
      const tickGeo = new three.CircleGeometry(isLast ? 0.24 : 0.13, 24)
      const tickMat = new three.MeshBasicMaterial({
        color: isLast ? 0xe6c25a : 0x4ade80,
        transparent: true,
        opacity: 0.96,
        side: three.DoubleSide,
      })
      const tick = new three.Mesh(tickGeo, tickMat)
      tick.rotation.x = -Math.PI / 2
      tick.position.set(mk.m, 0.042, 0)
      group.add(tick)
      disposables.push(tickGeo, tickMat)

      const { sprite, tex, mat } = makeMarkerSprite(three, pickText(mk.label, locale), isLast)
      sprite.position.set(mk.m, isLast ? 0.42 : 0.32, 0)
      group.add(sprite)
      disposables.push(tex, mat)
    }

    // Vertical golden flagpole + floating localized finish flag
    const poleGeo = new three.CylinderGeometry(0.02, 0.025, 1.38, 12)
    const poleMat = new three.MeshBasicMaterial({ color: 0xe6c25a })
    const pole = new three.Mesh(poleGeo, poleMat)
    pole.position.set(len, 0.72, 0)
    group.add(pole)
    disposables.push(poleGeo, poleMat)

    const { sprite: flagSprite, tex: fTex, mat: fMat } = makeFinishFlagSprite(three, pickText(comparison.endFlag, locale))
    flagSprite.position.set(len + 0.56, 1.24, 0)
    group.add(flagSprite)
    finishFlag = flagSprite
    disposables.push(fTex, fMat)

    rootObj.add(group)
    visible = true
  }

  const tick = (elapsedSec: number) => {
    if (!visible) return
    if (pulseStripMat) {
      pulseStripMat.opacity = 0.48 + Math.sin(elapsedSec * 4.0) * 0.16
    }
    if (runnerWave) {
      const cycle = (elapsedSec * 0.48) % 1
      runnerWave.position.x = cycle * totalMeters
      runnerWave.material.opacity = Math.sin(cycle * Math.PI) * 0.92
    }
    if (finishFlag) {
      finishFlag.position.y = 1.24 + Math.sin(elapsedSec * 3.0) * 0.045
    }
  }

  return {
    show,
    hide: dispose,
    isVisible: () => visible,
    getDirection: () => currentDir,
    tick,
    dispose,
  }
}
