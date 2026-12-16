import type { PhysicalComparison } from '../data/trivia'

export interface ScaleTapeController {
  show: (rootObj: any, three: any, comparison: PhysicalComparison) => void
  hide: () => void
  isVisible: () => boolean
  tick: (elapsedSec: number) => void
  dispose: () => void
}

function makeMarkerSprite(three: any, text: string, highlight: boolean): any {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 96
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, 256, 96)

  ctx.fillStyle = highlight ? 'rgba(230, 194, 90, 0.96)' : 'rgba(5, 24, 16, 0.9)'
  ctx.strokeStyle = highlight ? '#041910' : '#4ade80'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.roundRect(12, 16, 232, 64, 32)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = highlight ? '#041910' : '#ffffff'
  ctx.font = '800 32px system-ui, -apple-system, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 128, 49)

  const tex = new three.CanvasTexture(canvas)
  tex.needsUpdate = true
  const mat = new three.SpriteMaterial({ map: tex, transparent: true, depthTest: false })
  const sprite = new three.Sprite(mat)
  sprite.scale.set(0.95, 0.36, 1)
  return { sprite, tex, mat }
}

/**
 * Renders a luminous 3D metric distance tape on the ground in AR extending from
 * the legend's pedestal out to the real-world distance (e.g. 15.01m for Patrícia Mamona!).
 */
export function createScaleTapeController(): ScaleTapeController {
  let group: any = null
  let parentObj: any = null
  let pulseStripMat: any = null
  let disposables: Array<{ dispose: () => void }> = []
  let visible = false

  const dispose = () => {
    if (group && parentObj) {
      parentObj.remove(group)
    }
    disposables.forEach((d) => {
      try { d.dispose() } catch { /* ignore */ }
    })
    disposables = []
    group = null
    pulseStripMat = null
    parentObj = null
    visible = false
  }

  const show = (rootObj: any, three: any, comparison: PhysicalComparison) => {
    dispose()
    if (!rootObj || !three) return
    parentObj = rootObj

    group = new three.Group()
    group.name = 'sporting-scale-tape'

    // Extend along +Z toward the viewer? Extend sideways along +X so it's dramatic from the side!
    const len = comparison.meters
    const stripGeo = new three.PlaneGeometry(len, 0.16)
    const stripMat = new three.MeshBasicMaterial({
      color: 0x4ade80,
      transparent: true,
      opacity: 0.78,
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

    // Gold border rails
    const railGeo = new three.PlaneGeometry(len, 0.025)
    const railMat = new three.MeshBasicMaterial({
      color: 0xe6c25a,
      transparent: true,
      opacity: 0.9,
      side: three.DoubleSide,
    })
    for (const zOff of [-0.095, 0.095]) {
      const rail = new three.Mesh(railGeo, railMat)
      rail.rotation.x = -Math.PI / 2
      rail.position.set(len / 2, 0.034, zOff)
      group.add(rail)
    }
    disposables.push(railGeo, railMat)

    // Distance ticks + floating labels
    for (let i = 0; i < comparison.markers.length; i += 1) {
      const mk = comparison.markers[i]
      const isLast = i === comparison.markers.length - 1
      const tickGeo = new three.CircleGeometry(isLast ? 0.22 : 0.12, 24)
      const tickMat = new three.MeshBasicMaterial({
        color: isLast ? 0xe6c25a : 0x4ade80,
        transparent: true,
        opacity: 0.95,
        side: three.DoubleSide,
      })
      const tick = new three.Mesh(tickGeo, tickMat)
      tick.rotation.x = -Math.PI / 2
      tick.position.set(mk.m, 0.038, 0)
      group.add(tick)
      disposables.push(tickGeo, tickMat)

      const { sprite, tex, mat } = makeMarkerSprite(three, mk.label, isLast)
      sprite.position.set(mk.m, isLast ? 0.56 : 0.36, 0)
      group.add(sprite)
      disposables.push(tex, mat)
    }

    rootObj.add(group)
    visible = true
  }

  const tick = (elapsedSec: number) => {
    if (!visible || !pulseStripMat) return
    pulseStripMat.opacity = 0.58 + Math.sin(elapsedSec * 4.2) * 0.2
  }

  return {
    show,
    hide: dispose,
    isVisible: () => visible,
    tick,
    dispose,
  }
}
