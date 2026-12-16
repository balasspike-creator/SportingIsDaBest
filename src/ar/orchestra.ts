/**
 * Cinco Violinos 3D experience:
 * 1) Full 5/5 Orchestra celebration: double counter-rotating harmonic golden rings,
 *    sparkle halo particles, and 5 orbiting Violin nodes with era labels.
 * 2) Optional GPS compass arrow on the ground pointing toward the next undiscovered Violin.
 */

export interface OrchestraController {
  start: (rootObj: any, three: any) => void
  stop: () => void
  showCompass: (rootObj: any, three: any, bearingRad: number, nextLabel: string) => void
  hideCompass: () => void
  isActive: () => boolean
  tick: (dtSec: number, elapsedSec: number) => void
  dispose: () => void
}

const VIOLIN_META = [
  { name: 'Peyroteo', years: '1937–49' },
  { name: 'Travassos', years: '1946–59' },
  { name: 'Albano', years: '1943–57' },
  { name: 'J. Correia', years: '1943–53' },
  { name: 'Vasques', years: '1946–59' },
]

function createOrbBadge(three: any, name: string, years: string): { sprite: any; tex: any; mat: any } {
  const canvas = document.createElement('canvas')
  canvas.width = 280
  canvas.height = 112
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = 'rgba(5, 24, 16, 0.94)'
  ctx.strokeStyle = '#E6C25A'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.roundRect(10, 10, 260, 92, 34)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = '#f9e8a2'
  ctx.font = '800 28px system-ui, -apple-system, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(`♪ ${name}`, 140, 44)

  ctx.fillStyle = '#86efac'
  ctx.font = '700 20px system-ui, -apple-system, sans-serif'
  ctx.fillText(years, 140, 78)

  const tex = new three.CanvasTexture(canvas)
  tex.needsUpdate = true
  const mat = new three.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })
  const sprite = new three.Sprite(mat)
  sprite.scale.set(0.74, 0.3, 1)
  return { sprite, tex, mat }
}

function createCompassBadge(three: any, label: string): { sprite: any; tex: any; mat: any } {
  const canvas = document.createElement('canvas')
  canvas.width = 384
  canvas.height = 88
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = 'rgba(18, 14, 7, 0.92)'
  ctx.strokeStyle = '#E6C25A'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.roundRect(8, 10, 368, 68, 34)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = '#f9e8a2'
  ctx.font = '800 24px system-ui, -apple-system, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(`🧭 ${label.slice(0, 24)}`, 192, 45)

  const tex = new three.CanvasTexture(canvas)
  tex.needsUpdate = true
  const mat = new three.SpriteMaterial({ map: tex, transparent: true, depthTest: false })
  const sprite = new three.Sprite(mat)
  sprite.scale.set(1.05, 0.24, 1)
  return { sprite, tex, mat }
}

function createDashedGoldRingTex(three: any): any {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const cx = size / 2
  const cy = size / 2
  const segs = 10
  for (let i = 0; i < segs; i += 1) {
    const s = (i / segs) * Math.PI * 2 + 0.08
    const e = ((i + 1) / segs) * Math.PI * 2 - 0.14
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(230, 194, 90, 0.95)' : 'rgba(74, 222, 128, 0.72)'
    ctx.lineWidth = i % 2 === 0 ? 10 : 5
    ctx.beginPath()
    ctx.arc(cx, cy, 228, s, e)
    ctx.stroke()
  }
  const tex = new three.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

export function createOrchestraController(): OrchestraController {
  let group: any = null
  let parentObj: any = null
  let nodes: any[] = []
  let ringInner: any = null
  let ringOuter: any = null
  let sparkles: any = null
  let sparklePositions: Float32Array | null = null
  let disposables: Array<{ dispose: () => void }> = []

  let compassGroup: any = null
  let compassParent: any = null
  let compassDisposables: Array<{ dispose: () => void }> = []
  let compassTargetBearing = 0
  let compassCurrentBearing = 0

  let active = false
  let angle = 0

  const stop = () => {
    if (group && parentObj) parentObj.remove(group)
    disposables.forEach((d) => {
      try { d.dispose() } catch { /* ignore */ }
    })
    disposables = []
    nodes = []
    ringInner = null
    ringOuter = null
    sparkles = null
    sparklePositions = null
    group = null
    parentObj = null
    active = false
  }

  const hideCompass = () => {
    if (compassGroup && compassParent) compassParent.remove(compassGroup)
    compassDisposables.forEach((d) => {
      try { d.dispose() } catch { /* ignore */ }
    })
    compassDisposables = []
    compassGroup = null
    compassParent = null
  }

  const start = (rootObj: any, three: any) => {
    stop()
    if (!rootObj || !three) return
    parentObj = rootObj

    group = new three.Group()
    group.name = 'sporting-cinco-violinos-orchestra'

    // Inner solid golden ring
    const ringGeo = new three.RingGeometry(0.92, 0.99, 64)
    const ringMat = new three.MeshBasicMaterial({
      color: 0xe6c25a,
      transparent: true,
      opacity: 0.9,
      blending: three.AdditiveBlending,
      depthWrite: false,
      side: three.DoubleSide,
    })
    ringInner = new three.Mesh(ringGeo, ringMat)
    ringInner.rotation.x = -Math.PI / 2
    ringInner.position.y = 0.04
    group.add(ringInner)
    disposables.push(ringGeo, ringMat)

    // Outer dashed emerald/gold harmonic ring
    const outerGeo = new three.PlaneGeometry(2.65, 2.65)
    const outerTex = createDashedGoldRingTex(three)
    const outerMat = new three.MeshBasicMaterial({
      map: outerTex,
      transparent: true,
      opacity: 0.85,
      blending: three.AdditiveBlending,
      depthWrite: false,
      side: three.DoubleSide,
    })
    ringOuter = new three.Mesh(outerGeo, outerMat)
    ringOuter.rotation.x = -Math.PI / 2
    ringOuter.position.y = 0.036
    group.add(ringOuter)
    disposables.push(outerGeo, outerTex, outerMat)

    // Orbiting golden sparkle dust
    const sparkCount = 28
    sparklePositions = new Float32Array(sparkCount * 3)
    for (let i = 0; i < sparkCount; i += 1) {
      const a = (i / sparkCount) * Math.PI * 2
      const r = 0.72 + Math.random() * 0.62
      sparklePositions[i * 3] = Math.cos(a) * r
      sparklePositions[i * 3 + 1] = 0.15 + Math.random() * 1.45
      sparklePositions[i * 3 + 2] = Math.sin(a) * r
    }
    const sGeo = new three.BufferGeometry()
    sGeo.setAttribute('position', new three.BufferAttribute(sparklePositions, 3))
    const sMat = new three.PointsMaterial({
      color: 0xf9e8a2,
      size: 0.048,
      transparent: true,
      opacity: 0.9,
      blending: three.AdditiveBlending,
      depthWrite: false,
    })
    sparkles = new three.Points(sGeo, sMat)
    group.add(sparkles)
    disposables.push(sGeo, sMat)

    // 5 orbiting Violin nodes
    const orbGeo = new three.SphereGeometry(0.07, 18, 18)
    const orbMat = new three.MeshBasicMaterial({
      color: 0xe6c25a,
      transparent: true,
      opacity: 0.96,
    })
    const haloGeo = new three.SphereGeometry(0.11, 14, 14)
    const haloMat = new three.MeshBasicMaterial({
      color: 0x4ade80,
      transparent: true,
      opacity: 0.28,
      blending: three.AdditiveBlending,
      depthWrite: false,
    })
    disposables.push(orbGeo, orbMat, haloGeo, haloMat)

    VIOLIN_META.forEach((meta) => {
      const node = new three.Group()
      node.add(new three.Mesh(orbGeo, orbMat))
      node.add(new three.Mesh(haloGeo, haloMat))
      const { sprite, tex, mat } = createOrbBadge(three, meta.name, meta.years)
      sprite.position.y = 0.26
      node.add(sprite)
      disposables.push(tex, mat)
      group.add(node)
      nodes.push(node)
    })

    rootObj.add(group)
    active = true
    angle = 0
  }

  const showCompass = (rootObj: any, three: any, bearingRad: number, nextLabel: string) => {
    hideCompass()
    if (!rootObj || !three) return
    compassParent = rootObj
    compassTargetBearing = bearingRad
    compassCurrentBearing = bearingRad

    compassGroup = new three.Group()
    compassGroup.name = 'sporting-violin-compass'

    // Glowing golden arrow on the ground pointing along -Z locally, rotated around Y by bearing
    const arrowShape = new three.Shape()
    arrowShape.moveTo(0, 1.32)
    arrowShape.lineTo(0.24, 0.92)
    arrowShape.lineTo(0.08, 0.96)
    arrowShape.lineTo(0.08, 0.62)
    arrowShape.lineTo(-0.08, 0.62)
    arrowShape.lineTo(-0.08, 0.96)
    arrowShape.lineTo(-0.24, 0.92)
    arrowShape.closePath()

    const arrowGeo = new three.ShapeGeometry(arrowShape)
    const arrowMat = new three.MeshBasicMaterial({
      color: 0xe6c25a,
      transparent: true,
      opacity: 0.92,
      blending: three.AdditiveBlending,
      depthWrite: false,
      side: three.DoubleSide,
    })
    const arrowMesh = new three.Mesh(arrowGeo, arrowMat)
    arrowMesh.rotation.x = -Math.PI / 2
    arrowMesh.position.y = 0.045
    compassGroup.add(arrowMesh)
    compassDisposables.push(arrowGeo, arrowMat)

    const { sprite, tex, mat } = createCompassBadge(three, nextLabel)
    sprite.position.set(0, 0.28, -1.35)
    compassGroup.add(sprite)
    compassDisposables.push(tex, mat)

    compassGroup.rotation.y = -bearingRad
    rootObj.add(compassGroup)
  }

  const tick = (dtSec: number, elapsedSec: number) => {
    if (active && nodes.length) {
      angle += dtSec * 0.68
      const r = 1.08
      nodes.forEach((node, i) => {
        const a = angle + (i / nodes.length) * Math.PI * 2
        node.position.set(
          Math.cos(a) * r,
          0.54 + Math.sin(elapsedSec * 2.5 + i * 1.25) * 0.16,
          Math.sin(a) * r
        )
      })
      if (ringInner) {
        const s = 1 + Math.sin(elapsedSec * 3.1) * 0.06
        ringInner.scale.set(s, s, 1)
      }
      if (ringOuter) {
        ringOuter.rotation.z -= dtSec * 0.42
      }
      if (sparkles) {
        sparkles.rotation.y += dtSec * 0.35
      }
    }

    if (compassGroup) {
      let diff = compassTargetBearing - compassCurrentBearing
      while (diff > Math.PI) diff -= Math.PI * 2
      while (diff < -Math.PI) diff += Math.PI * 2
      compassCurrentBearing += diff * Math.min(1, dtSec * 4)
      compassGroup.rotation.y = -compassCurrentBearing
      compassGroup.position.y = Math.sin(elapsedSec * 3.2) * 0.025
    }
  }

  const dispose = () => {
    stop()
    hideCompass()
  }

  return {
    start,
    stop,
    showCompass,
    hideCompass,
    isActive: () => active,
    tick,
    dispose,
  }
}
