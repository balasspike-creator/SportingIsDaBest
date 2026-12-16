/**
 * Special 3D celebration activated when all 5 of the "Cinco Violinos" are reunited:
 * 5 golden/emerald violin-crest orbs & glowing harmonic rings orbit the monument in unison.
 */

export interface OrchestraController {
  start: (rootObj: any, three: any) => void
  stop: () => void
  isActive: () => boolean
  tick: (dtSec: number, elapsedSec: number) => void
  dispose: () => void
}

const LABELS = ['Peyroteo', 'Travassos', 'Albano', 'J. Correia', 'Vasques']

function createOrbBadge(three: any, name: string): { sprite: any; tex: any; mat: any } {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 96
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = 'rgba(5, 24, 16, 0.92)'
  ctx.strokeStyle = '#E6C25A'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.roundRect(10, 14, 236, 68, 34)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = '#f9e8a2'
  ctx.font = '800 28px system-ui, -apple-system, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(`♪ ${name}`, 128, 49)

  const tex = new three.CanvasTexture(canvas)
  tex.needsUpdate = true
  const mat = new three.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })
  const sprite = new three.Sprite(mat)
  sprite.scale.set(0.68, 0.25, 1)
  return { sprite, tex, mat }
}

export function createOrchestraController(): OrchestraController {
  let group: any = null
  let parentObj: any = null
  let nodes: any[] = []
  let ringMesh: any = null
  let disposables: Array<{ dispose: () => void }> = []
  let active = false
  let angle = 0

  const dispose = () => {
    if (group && parentObj) {
      parentObj.remove(group)
    }
    disposables.forEach((d) => {
      try { d.dispose() } catch { /* ignore */ }
    })
    disposables = []
    nodes = []
    ringMesh = null
    group = null
    parentObj = null
    active = false
  }

  const start = (rootObj: any, three: any) => {
    dispose()
    if (!rootObj || !three) return
    parentObj = rootObj

    group = new three.Group()
    group.name = 'sporting-cinco-violinos-orchestra'

    // Harmonic golden ground ring
    const ringGeo = new three.RingGeometry(0.92, 0.99, 64)
    const ringMat = new three.MeshBasicMaterial({
      color: 0xe6c25a,
      transparent: true,
      opacity: 0.85,
      blending: three.AdditiveBlending,
      depthWrite: false,
      side: three.DoubleSide,
    })
    ringMesh = new three.Mesh(ringGeo, ringMat)
    ringMesh.rotation.x = -Math.PI / 2
    ringMesh.position.y = 0.04
    group.add(ringMesh)
    disposables.push(ringGeo, ringMat)

    // 5 orbiting Violin nodes
    const orbGeo = new three.SphereGeometry(0.065, 16, 16)
    const orbMat = new three.MeshBasicMaterial({
      color: 0xe6c25a,
      transparent: true,
      opacity: 0.95,
    })
    disposables.push(orbGeo, orbMat)

    LABELS.forEach((label) => {
      const node = new three.Group()
      const orb = new three.Mesh(orbGeo, orbMat)
      node.add(orb)
      const { sprite, tex, mat } = createOrbBadge(three, label)
      sprite.position.y = 0.22
      node.add(sprite)
      disposables.push(tex, mat)
      group.add(node)
      nodes.push(node)
    })

    rootObj.add(group)
    active = true
    angle = 0
  }

  const tick = (dtSec: number, elapsedSec: number) => {
    if (!active || !nodes.length) return
    angle += dtSec * 0.65
    const r = 1.05
    nodes.forEach((node, i) => {
      const a = angle + (i / nodes.length) * Math.PI * 2
      node.position.set(
        Math.cos(a) * r,
        0.52 + Math.sin(elapsedSec * 2.4 + i * 1.1) * 0.14,
        Math.sin(a) * r
      )
    })
    if (ringMesh) {
      const s = 1 + Math.sin(elapsedSec * 3) * 0.05
      ringMesh.scale.set(s, s, 1)
    }
  }

  return {
    start,
    stop: dispose,
    isActive: () => active,
    tick,
    dispose,
  }
}
