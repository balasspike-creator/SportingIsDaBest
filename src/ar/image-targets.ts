import type { ImageTargetEntry, XRImageTargetPose } from '../types'

interface ImageTargetManifest {
  targets: ImageTargetEntry[]
}

export interface ImageTargetBridge {
  ready: Promise<number>
  dispose: () => void
}

/**
 * Integrates real 8th Wall Image Targets (./image-targets/manifest.json + target JSONs)
 * with hybrid SLAM locking so the athlete stays anchored upright even when the fan tilts
 * the phone down to read the card.
 * Silently stays inactive when no target files have been published yet.
 */
export function initImageTargetBridge(
  world: any,
  onTargetFound: (legendId: string, pose: XRImageTargetPose) => void
): ImageTargetBridge {
  let disposed = false
  let targetToLegend = new Map<string, string>()
  let lastSeenAt = new Map<string, number>()
  let configured = false
  const removers: Array<() => void> = []

  const configureXR8 = (targetData: unknown[]) => {
    if (disposed || configured || targetData.length === 0) return
    const xr8 = window.XR8
    if (!xr8?.XrController?.configure) return
    try {
      xr8.XrController.configure({ imageTargetData: targetData })
      configured = true
    } catch {
      // May retry on xrloaded / realityready if XR controller isn't booted yet
    }
  }

  const handleEvent = (ev: any) => {
    if (disposed) return
    const detail = (ev?.data || ev?.detail || ev) as Partial<XRImageTargetPose> | undefined
    if (!detail?.name || !detail.position || !detail.rotation) return
    const legendId = targetToLegend.get(detail.name)
    if (!legendId) return

    const now = Date.now()
    const prev = lastSeenAt.get(detail.name) || 0
    // Deduplicate dual global/camera events & avoid jittering already-locked SLAM anchor
    if (now - prev < 1800) return
    lastSeenAt.set(detail.name, now)

    onTargetFound(legendId, {
      name: detail.name,
      position: detail.position,
      rotation: detail.rotation,
      scale: detail.scale || 1,
      scaledWidth: detail.scaledWidth,
      scaledHeight: detail.scaledHeight,
    })
  }

  const ready = (async (): Promise<number> => {
    try {
      const res = await fetch('./data/image-targets-manifest.json', { cache: 'no-store' })
      if (!res.ok) return 0
      const manifest = (await res.json()) as Partial<ImageTargetManifest>
      if (!Array.isArray(manifest.targets) || manifest.targets.length === 0) {
        return 0
      }

      const loadedData: unknown[] = []
      for (const entry of manifest.targets) {
        if (!entry?.name || !entry?.legendId || !entry?.jsonUrl) continue
        try {
          const targetRes = await fetch(entry.jsonUrl, { cache: 'no-store' })
          if (!targetRes.ok) continue
          const json = await targetRes.json()
          loadedData.push(json)
          targetToLegend.set(entry.name, entry.legendId)
        } catch {
          // Skip missing/unreadable individual target
        }
      }

      if (loadedData.length === 0 || disposed) return 0

      // Configure XR8 now or once loaded
      configureXR8(loadedData)
      const onXrLoaded = () => configureXR8(loadedData)
      window.addEventListener('xrloaded', onXrLoaded)
      removers.push(() => window.removeEventListener('xrloaded', onXrLoaded))

      const foundName = 'reality.imagefound'
      const updatedName = 'reality.imageupdated'
      const readyName = 'realityready'

      const onRealityReady = () => configureXR8(loadedData)

      if (world?.events?.addListener) {
        world.events.addListener(world.events.globalId, foundName, handleEvent)
        world.events.addListener(world.events.globalId, updatedName, handleEvent)
        world.events.addListener(world.events.globalId, readyName, onRealityReady)
        removers.push(() => {
          world.events.removeListener(world.events.globalId, foundName, handleEvent)
          world.events.removeListener(world.events.globalId, updatedName, handleEvent)
          world.events.removeListener(world.events.globalId, readyName, onRealityReady)
        })

        const camEid = world.camera?.getActiveEid?.()
        if (camEid) {
          world.events.addListener(camEid, foundName, handleEvent)
          world.events.addListener(camEid, readyName, onRealityReady)
          removers.push(() => {
            world.events.removeListener(camEid, foundName, handleEvent)
            world.events.removeListener(camEid, readyName, onRealityReady)
          })
        }
      }

      return loadedData.length
    } catch {
      return 0
    }
  })()

  return {
    ready,
    dispose: () => {
      disposed = true
      removers.forEach(fn => fn())
    },
  }
}
