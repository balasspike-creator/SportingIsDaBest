/**
 * Multi-layer luminous Sporting CP AR pedestal + subtle vertical holographic beam
 * and rising emerald/gold particles built directly with window.THREE.
 */

export interface PedestalController {
  attach: (rootObj: any, three: any) => void
  triggerEntrance: () => void
  setVoiceActive: (active: boolean) => void
  setAccentColor: (hex: string) => void
  tick: (dtSec: number, elapsedSec: number) => {
    entranceScale: number
    entranceLiftY: number
    entranceOpacity: number
  }
  dispose: () => void
}

function createMedallionTexture(three: any): any {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const cx = size / 2
  const cy = size / 2

  ctx.clearRect(0, 0, size, size)

  // Deep radial Sporting stone/glass medallion
  const bg = ctx.createRadialGradient(cx, cy, 18, cx, cy, 240)
  bg.addColorStop(0, 'rgba(0, 168, 89, 0.34)')
  bg.addColorStop(0.55, 'rgba(6, 44, 28, 0.88)')
  bg.addColorStop(0.92, 'rgba(3, 18, 12, 0.96)')
  bg.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = bg
  ctx.beginPath()
  ctx.arc(cx, cy, 244, 0, Math.PI * 2)
  ctx.fill()

  // Concentric engraved rings
  const rings = [
    { r: 224, color: 'rgba(74, 222, 128, 0.85)', w: 4 },
    { r: 196, color: 'rgba(230, 194, 90, 0.72)', w: 2.5 },
    { r: 152, color: 'rgba(74, 222, 128, 0.38)', w: 2 },
    { r: 96, color: 'rgba(255, 255, 255, 0.22)', w: 1.5 },
  ]
  for (const ring of rings) {
    ctx.strokeStyle = ring.color
    ctx.lineWidth = ring.w
    ctx.beginPath()
    ctx.arc(cx, cy, ring.r, 0, Math.PI * 2)
    ctx.stroke()
  }

  // Compass / stadium tick marks
  for (let i = 0; i < 48; i += 1) {
    const angle = (i / 48) * Math.PI * 2
    const major = i % 6 === 0
    const inner = major ? 168 : 179
    const outer = major ? 190 : 188
    ctx.strokeStyle = major ? 'rgba(230, 194, 90, 0.92)' : 'rgba(74, 222, 128, 0.45)'
    ctx.lineWidth = major ? 3.5 : 1.5
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner)
    ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer)
    ctx.stroke()
  }

  // Subtle horizontal Sporting stripes hint across center
  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, 88, 0, Math.PI * 2)
  ctx.clip()
  ctx.fillStyle = 'rgba(255,255,255,0.08)'
  for (let y = cy - 72; y < cy + 80; y += 28) {
    ctx.fillRect(cx - 90, y, 180, 10)
  }
  ctx.restore()

  const tex = new three.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function createDashedRingTexture(three: any): any {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const cx = size / 2
  const cy = size / 2

  ctx.clearRect(0, 0, size, size)
  const segments = 12
  for (let i = 0; i < segments; i += 1) {
    const start = (i / segments) * Math.PI * 2 + 0.09
    const end = ((i + 1) / segments) * Math.PI * 2 - 0.14
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(230, 194, 90, 0.85)' : 'rgba(74, 222, 128, 0.72)'
    ctx.lineWidth = i % 3 === 0 ? 7 : 4.5
    ctx.beginPath()
    ctx.arc(cx, cy, 232, start, end)
    ctx.stroke()
  }

  const tex = new three.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function createGlowDiscTexture(three: any): any {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(74, 222, 128, 0.52)')
  g.addColorStop(0.45, 'rgba(0, 168, 89, 0.25)')
  g.addColorStop(0.75, 'rgba(0, 168, 89, 0.07)')
  g.addColorStop(1, 'rgba(0, 168, 89, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const tex = new three.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function createBeamTexture(three: any): any {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const g = ctx.createLinearGradient(0, 256, 0, 0)
  g.addColorStop(0, 'rgba(74, 222, 128, 0.36)')
  g.addColorStop(0.35, 'rgba(0, 168, 89, 0.14)')
  g.addColorStop(0.8, 'rgba(230, 194, 90, 0.04)')
  g.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 256)
  const tex = new three.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

function easeOutBack(t: number): number {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}

export function createPedestalController(): PedestalController {
  let group: any = null
  let medallionMesh: any = null
  let dashedRingMesh: any = null
  let pulseRingMesh: any = null
  let haloDiscMesh: any = null
  let beamMesh: any = null
  let particlePoints: any = null
  let particlePositions: Float32Array | null = null
  let particleSpeeds: Float32Array | null = null
  let disposables: Array<{ dispose: () => void }> = []
  let voiceActive = false
  let entranceT = 1
  let parentObj: any = null
  let threeRef: any = null
  let accentHex = '#00A859'
  let targetColor: any = null
  let currentColor: any = null

  const applyColorNow = () => {
    if (!threeRef || !currentColor) return
    if (pulseRingMesh?.material) pulseRingMesh.material.color.copy(currentColor)
    if (haloDiscMesh?.material) haloDiscMesh.material.color.copy(currentColor)
    if (beamMesh?.material) beamMesh.material.color.copy(currentColor)
    if (particlePoints?.material) {
      particlePoints.material.color.copy(currentColor).lerp(new threeRef.Color('#ffffff'), 0.35)
    }
  }

  const dispose = () => {
    if (group && parentObj) {
      parentObj.remove(group)
    }
    for (const item of disposables) {
      try {
        item.dispose()
      } catch {
        // ignore disposal errors
      }
    }
    disposables = []
    group = null
    medallionMesh = null
    dashedRingMesh = null
    pulseRingMesh = null
    haloDiscMesh = null
    beamMesh = null
    particlePoints = null
    particlePositions = null
    particleSpeeds = null
    parentObj = null
  }

  const attach = (rootObj: any, three: any) => {
    if (!rootObj || !three) return
    if (parentObj === rootObj && group) return
    dispose()
    parentObj = rootObj
    threeRef = three

    group = new three.Group()
    group.name = 'sporting-ar-pedestal'

    // 1. Engraved dark-emerald medallion plate
    const medGeo = new three.PlaneGeometry(1.18, 1.18)
    const medTex = createMedallionTexture(three)
    const medMat = new three.MeshBasicMaterial({
      map: medTex,
      transparent: true,
      depthWrite: false,
      side: three.DoubleSide,
    })
    medallionMesh = new three.Mesh(medGeo, medMat)
    medallionMesh.rotation.x = -Math.PI / 2
    medallionMesh.position.y = 0.018
    medallionMesh.renderOrder = 2
    group.add(medallionMesh)
    disposables.push(medGeo, medTex, medMat)

    // 2. Soft floor glow halo
    const haloGeo = new three.PlaneGeometry(1.82, 1.82)
    const haloTex = createGlowDiscTexture(three)
    const haloMat = new three.MeshBasicMaterial({
      map: haloTex,
      transparent: true,
      blending: three.AdditiveBlending,
      depthWrite: false,
      opacity: 0.72,
      side: three.DoubleSide,
    })
    haloDiscMesh = new three.Mesh(haloGeo, haloMat)
    haloDiscMesh.rotation.x = -Math.PI / 2
    haloDiscMesh.position.y = 0.012
    haloDiscMesh.renderOrder = 1
    group.add(haloDiscMesh)
    disposables.push(haloGeo, haloTex, haloMat)

    // 3. Rotating dashed emerald & gold ring
    const dashGeo = new three.PlaneGeometry(1.36, 1.36)
    const dashTex = createDashedRingTexture(three)
    const dashMat = new three.MeshBasicMaterial({
      map: dashTex,
      transparent: true,
      blending: three.AdditiveBlending,
      depthWrite: false,
      opacity: 0.9,
      side: three.DoubleSide,
    })
    dashedRingMesh = new three.Mesh(dashGeo, dashMat)
    dashedRingMesh.rotation.x = -Math.PI / 2
    dashedRingMesh.position.y = 0.024
    dashedRingMesh.renderOrder = 3
    group.add(dashedRingMesh)
    disposables.push(dashGeo, dashTex, dashMat)

    // 4. Expanding pulsing energy ring
    const pulseGeo = new three.RingGeometry(0.49, 0.54, 64)
    const pulseMat = new three.MeshBasicMaterial({
      color: new three.Color(accentHex),
      transparent: true,
      opacity: 0.7,
      blending: three.AdditiveBlending,
      depthWrite: false,
      side: three.DoubleSide,
    })
    pulseRingMesh = new three.Mesh(pulseGeo, pulseMat)
    pulseRingMesh.rotation.x = -Math.PI / 2
    pulseRingMesh.position.y = 0.028
    pulseRingMesh.renderOrder = 3
    group.add(pulseRingMesh)
    disposables.push(pulseGeo, pulseMat)

    // 5. Subtle vertical hologram spotlight beam
    const beamGeo = new three.CylinderGeometry(0.44, 0.58, 1.55, 32, 1, true)
    const beamTex = createBeamTexture(three)
    const beamMat = new three.MeshBasicMaterial({
      map: beamTex,
      color: new three.Color(accentHex),
      transparent: true,
      opacity: 0.24,
      blending: three.AdditiveBlending,
      depthWrite: false,
      side: three.DoubleSide,
    })
    beamMesh = new three.Mesh(beamGeo, beamMat)
    beamMesh.position.y = 0.79
    beamMesh.renderOrder = 0
    group.add(beamMesh)
    disposables.push(beamGeo, beamTex, beamMat)

    // 6. Floating emerald/gold light motes
    const count = 36
    particlePositions = new Float32Array(count * 3)
    particleSpeeds = new Float32Array(count)
    for (let i = 0; i < count; i += 1) {
      const r = 0.22 + Math.random() * 0.42
      const a = Math.random() * Math.PI * 2
      particlePositions[i * 3] = Math.cos(a) * r
      particlePositions[i * 3 + 1] = Math.random() * 1.65
      particlePositions[i * 3 + 2] = Math.sin(a) * r
      particleSpeeds[i] = 0.16 + Math.random() * 0.28
    }
    const pGeo = new three.BufferGeometry()
    pGeo.setAttribute('position', new three.BufferAttribute(particlePositions, 3))
    const pMat = new three.PointsMaterial({
      color: 0x7ef7b4,
      size: 0.032,
      transparent: true,
      opacity: 0.78,
      blending: three.AdditiveBlending,
      depthWrite: false,
    })
    particlePoints = new three.Points(pGeo, pMat)
    group.add(particlePoints)
    disposables.push(pGeo, pMat)

    targetColor = new three.Color(accentHex)
    currentColor = new three.Color(accentHex)
    applyColorNow()
    rootObj.add(group)
  }

  const triggerEntrance = () => {
    entranceT = 0
  }

  const setVoiceActive = (active: boolean) => {
    voiceActive = active
  }

  const setAccentColor = (hex: string) => {
    accentHex = hex || '#00A859'
    if (threeRef) {
      targetColor = new threeRef.Color(accentHex)
      if (!currentColor) currentColor = new threeRef.Color(accentHex)
    }
  }

  const tick = (dtSec: number, elapsedSec: number) => {
    const dt = Math.min(0.08, Math.max(0.001, dtSec))
    if (entranceT < 1) {
      entranceT = Math.min(1, entranceT + dt / 0.85)
    }
    if (currentColor && targetColor) {
      const k = Math.min(1, dt * 8.5)
      currentColor.lerp(targetColor, k)
      applyColorNow()
    }

    const eased = easeOutCubic(entranceT)
    const back = easeOutBack(entranceT)

    if (group) {
      const baseScale = Math.max(0.05, back)
      group.scale.set(baseScale, Math.max(0.05, eased), baseScale)
    }

    if (dashedRingMesh) {
      const rotSpeed = voiceActive ? 0.85 : 0.28
      dashedRingMesh.rotation.z += dt * rotSpeed
    }

    if (pulseRingMesh) {
      const freq = voiceActive ? 2.8 : 0.75
      const wave = (elapsedSec * freq) % 1
      const s = 1 + wave * (voiceActive ? 0.62 : 0.42)
      pulseRingMesh.scale.set(s, s, 1)
      pulseRingMesh.material.opacity = (1 - wave) * (voiceActive ? 0.85 : 0.55) * eased
    }

    if (haloDiscMesh) {
      const breathe = 0.62 + Math.sin(elapsedSec * (voiceActive ? 5.2 : 1.9)) * 0.14
      haloDiscMesh.material.opacity = breathe * eased
    }

    if (beamMesh) {
      const beamBase = voiceActive ? 0.36 : 0.2
      beamMesh.material.opacity = (beamBase + Math.sin(elapsedSec * 3.1) * 0.06) * eased
      beamMesh.scale.y = Math.max(0.1, eased)
    }

    if (particlePoints && particlePositions && particleSpeeds) {
      const mult = voiceActive ? 1.9 : 1
      for (let i = 0; i < particleSpeeds.length; i += 1) {
        const yIdx = i * 3 + 1
        particlePositions[yIdx] += particleSpeeds[i] * dt * mult
        if (particlePositions[yIdx] > 1.72) {
          particlePositions[yIdx] = 0.04
        }
      }
      particlePoints.geometry.attributes.position.needsUpdate = true
      particlePoints.material.opacity = (voiceActive ? 0.95 : 0.68) * eased
    }

    return {
      entranceScale: Math.max(0.05, eased),
      entranceLiftY: (1 - eased) * -0.45,
      entranceOpacity: eased,
    }
  }

  return {
    attach,
    triggerEntrance,
    setVoiceActive,
    setAccentColor,
    tick,
    dispose,
  }
}
