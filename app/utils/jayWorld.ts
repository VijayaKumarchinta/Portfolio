import * as THREE from 'three'
import { jayChapters } from '~/data/jayStory'
import type { JayStationKind } from '~/data/jayStory'

/**
 * Builds the persistent 3D journey environment around Jay.
 *
 * One world holds the floor, perspective grid, the walking path, six chapter
 * stations, background server silhouettes, data-flow packets, a small particle
 * field, and restrained lighting in warm basalt, copper, and verdigris tones. Each chapter has its own landmark
 * and holographic panel so the journey reads as one continuous space.
 */
export interface JayWorldStation {
  x: number
  z: number
}

export interface JayWorldPanel {
  number: string
  title: string
  tags: string[]
  accent: string
  kind: JayStationKind
}

export interface JayWorldOptions {
  stations: JayWorldStation[]
  panels: JayWorldPanel[]
  lowDetail: boolean
  /** Slice metadata used to place room markers and exhibit stands in the world. */
  slice?: {
    rooms: Array<{ id: string; name: string; chapterId?: string }>
    exhibits: Array<{ id: string; roomId: string; x: number; z: number; label: string; chapterId?: string }>
  }
}

export interface JayWorld {
  group: THREE.Group
  update(dt: number, elapsed: number, activeChapter: number): void
  setActiveChapter(index: number): void
  roomMarkers: Array<{ group: THREE.Group; ring: THREE.Mesh; ringMat: THREE.MeshBasicMaterial }>
  exhibitStands: Array<{ group: THREE.Group; base: THREE.Mesh; screen: THREE.Mesh; label: string }>
  dispose(): void
}

interface StationHandle {
  ringOuter: THREE.MeshBasicMaterial
  ringInner: THREE.MeshBasicMaterial
  gate: THREE.MeshBasicMaterial
  beam: THREE.MeshBasicMaterial
  icon: THREE.Object3D
  ringMesh: THREE.Mesh
  gateMesh: THREE.Mesh
}

interface Packet {
  mesh: THREE.Mesh
  offset: number
  speed: number
}

function hexToRgba(hex: string, alpha: number): string {
  const value = hex.replace('#', '')
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value
  const int = Number.parseInt(full, 16)
  const r = (int >> 16) & 255
  const g = (int >> 8) & 255
  const b = int & 255
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function wrapTitle(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = candidate
    }
  }
  if (line) lines.push(line)
  return lines.slice(0, 2)
}

function makePanelTexture(panel: JayWorldPanel, seed: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 320
  const ctx = canvas.getContext('2d')
  if (!ctx) return new THREE.CanvasTexture(canvas)

  // Panel body
  ctx.clearRect(0, 0, 512, 320)
  ctx.fillStyle = 'rgba(22, 18, 14, 0.92)'
  ctx.fillRect(0, 0, 512, 320)

  // Blueprint micro-grid
  ctx.strokeStyle = 'rgba(236, 224, 204, 0.07)'
  ctx.lineWidth = 1
  for (let x = 32; x < 512; x += 32) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, 320)
    ctx.stroke()
  }
  for (let y = 32; y < 320; y += 32) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(512, y)
    ctx.stroke()
  }

  // Border and corner ticks
  ctx.strokeStyle = hexToRgba(panel.accent, 0.85)
  ctx.lineWidth = 3
  ctx.strokeRect(5, 5, 502, 310)
  ctx.fillStyle = panel.accent
  ctx.fillRect(5, 5, 34, 5)
  ctx.fillRect(5, 5, 5, 34)
  ctx.fillRect(473, 310, 34, 5)
  ctx.fillRect(502, 281, 5, 34)

  // Header
  ctx.fillStyle = panel.accent
  ctx.font = '600 22px "JetBrains Mono", Consolas, monospace'
  ctx.fillText(`CHAPTER ${panel.number}`, 34, 55)
  ctx.fillStyle = 'rgba(244, 236, 222, 0.94)'
  ctx.font = '600 36px "Fraunces", Georgia, serif'
  const lines = wrapTitle(ctx, panel.title, 440)
  lines.forEach((line, i) => ctx.fillText(line, 34, 104 + i * 42))

  // Tags
  let tagX = 34
  const tagY = lines.length > 1 ? 184 : 142
  ctx.font = '500 16px "JetBrains Mono", Consolas, monospace'
  for (const tag of panel.tags) {
    const width = ctx.measureText(tag).width + 22
    if (tagX + width > 478) break
    ctx.fillStyle = hexToRgba(panel.accent, 0.14)
    ctx.fillRect(tagX, tagY, width, 28)
    ctx.strokeStyle = hexToRgba(panel.accent, 0.45)
    ctx.lineWidth = 1
    ctx.strokeRect(tagX + 0.5, tagY + 0.5, width - 1, 27)
    ctx.fillStyle = 'rgba(236, 226, 210, 0.9)'
    ctx.fillText(tag, tagX + 11, tagY + 19)
    tagX += width + 8
  }

  // Schematic chart
  const chartTop = 236
  const chartBottom = 292
  ctx.strokeStyle = 'rgba(236, 224, 204, 0.14)'
  ctx.lineWidth = 1
  for (let i = 0; i <= 3; i++) {
    const y = chartTop + ((chartBottom - chartTop) / 3) * i
    ctx.beginPath()
    ctx.moveTo(34, y)
    ctx.lineTo(478, y)
    ctx.stroke()
  }
  ctx.strokeStyle = panel.accent
  ctx.lineWidth = 2.5
  ctx.beginPath()
  for (let i = 0; i <= 10; i++) {
    const x = 40 + (i / 10) * 430
    const wave = Math.sin(i * 0.9 + seed) * 0.5 + Math.sin(i * 2.1 + seed * 0.7) * 0.25
    const y = chartBottom - (chartBottom - chartTop) * (0.42 + wave * 0.32)
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 2
  texture.needsUpdate = true
  return texture
}

function createIcon(kind: JayStationKind, color: number): THREE.Object3D {
  const group = new THREE.Group()
  const glow = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 1.5,
    metalness: 0.3,
    roughness: 0.35,
  })
  const glass = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
    side: THREE.DoubleSide,
  })

  switch (kind) {
    case 'beacon': {
      group.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), glow))
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.015, 6, 40), glass)
      halo.rotation.x = Math.PI / 2
      group.add(halo)
      break
    }
    case 'stack': {
      for (let i = 0; i < 3; i++) {
        const slab = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.07, 0.38), glow)
        slab.position.y = (i - 1) * 0.19
        slab.rotation.y = (i - 1) * 0.28
        group.add(slab)
      }
      break
    }
    case 'panels': {
      const left = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.56), glass)
      left.position.set(-0.26, 0, 0)
      left.rotation.y = 0.42
      group.add(left)
      const right = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.56), glass)
      right.position.set(0.26, 0, 0)
      right.rotation.y = -0.42
      group.add(right)
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), glow)
      group.add(core)
      break
    }
    case 'network': {
      group.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 0), glow))
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2
        const node = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), glow)
        node.position.set(Math.cos(angle) * 0.5, Math.sin(angle * 1.3) * 0.22, Math.sin(angle) * 0.34)
        group.add(node)
      }
      break
    }
    case 'archive': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.12, 16), glass)
      base.position.y = -0.28
      group.add(base)
      const tabletA = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.42, 0.06), glow)
      tabletA.position.set(-0.13, 0.02, 0)
      tabletA.rotation.z = 0.12
      group.add(tabletA)
      const tabletB = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.36, 0.06), glass)
      tabletB.position.set(0.16, -0.03, 0)
      tabletB.rotation.z = -0.18
      group.add(tabletB)
      break
    }
    default: {
      group.add(new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.055, 8, 32), glow))
      const core = new THREE.Mesh(new THREE.CircleGeometry(0.3, 28), glass)
      group.add(core)
      break
    }
  }

  return group
}

export function createJayWorld(options: JayWorldOptions): JayWorld {
  const { stations, panels, lowDetail } = options
  const group = new THREE.Group()
  group.name = 'JayJourneyWorld'
  const disposables: Array<{ dispose: () => void }> = []
  const textures: THREE.Texture[] = []

  function track<T extends { dispose: () => void }>(item: T): T {
    disposables.push(item)
    return item
  }

  // -------------------------------------------------------------------------
  // Floor, perspective grid, and the glowing journey path
  // -------------------------------------------------------------------------
  const floorGeo = track(new THREE.PlaneGeometry(260, 150))
  const floorMat = track(
    new THREE.MeshStandardMaterial({ color: 0x15120f, metalness: 0.35, roughness: 0.82 }),
  )
  const floor = new THREE.Mesh(floorGeo, floorMat)
  floor.rotation.x = -Math.PI / 2
  floor.position.set(0, 0, -22)
  group.add(floor)

  const grid = new THREE.GridHelper(260, lowDetail ? 52 : 104, 0x5c4a39, 0x2a231c)
  const gridMaterial = grid.material as THREE.LineBasicMaterial
  gridMaterial.transparent = true
  gridMaterial.opacity = lowDetail ? 0.4 : 0.5
  gridMaterial.depthWrite = false
  grid.position.set(0, 0.012, -22)
  group.add(grid)
  track(grid.geometry)
  track(gridMaterial)

  const curvePoints = stations.map((station) => new THREE.Vector3(station.x, 0.1, station.z))
  const curve = new THREE.CatmullRomCurve3(curvePoints, false, 'catmullrom', 0.4)
  const pathGeo = track(new THREE.TubeGeometry(curve, lowDetail ? 70 : 140, 0.04, 6, false))
  const pathMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xd79262,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    }),
  )
  group.add(new THREE.Mesh(pathGeo, pathMat))

  // -------------------------------------------------------------------------
  // Chapter stations
  // -------------------------------------------------------------------------
  const handles: StationHandle[] = []
  const platformGeo = track(new THREE.CylinderGeometry(2.0, 2.2, 0.09, lowDetail ? 26 : 44))
  const platformMat = track(
    new THREE.MeshStandardMaterial({ color: 0x221d17, metalness: 0.8, roughness: 0.36 }),
  )
  const ringOuterGeo = track(new THREE.TorusGeometry(1.72, 0.04, 6, lowDetail ? 36 : 64))
  const ringInnerGeo = track(new THREE.TorusGeometry(1.26, 0.02, 6, lowDetail ? 28 : 48))
  const gateGeo = track(new THREE.TorusGeometry(2.0, 0.05, 8, lowDetail ? 36 : 64))
  const pillarGeo = track(new THREE.BoxGeometry(0.14, 4.1, 0.14))
  const stripGeo = track(new THREE.BoxGeometry(0.045, 3.4, 0.05))
  const beamGeo = track(new THREE.CylinderGeometry(0.02, 0.07, 6.2, 6, 1, true))
  const pillarMat = track(
    new THREE.MeshStandardMaterial({ color: 0x2a241d, metalness: 0.72, roughness: 0.42 }),
  )
  const panelGeo = track(new THREE.PlaneGeometry(1.92, 1.2))

  stations.forEach((station, index) => {
    const panel = panels[index]
    const accentColor = new THREE.Color(panel?.accent ?? '#d79262')
    const stationGroup = new THREE.Group()
    stationGroup.position.set(station.x, 0, station.z)
    group.add(stationGroup)

    // Platform
    const platform = new THREE.Mesh(platformGeo, platformMat)
    platform.position.y = 0.045
    stationGroup.add(platform)

    // Rings
    const ringOuterMat = track(
      new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.28, depthWrite: false }),
    )
    const ringOuter = new THREE.Mesh(ringOuterGeo, ringOuterMat)
    ringOuter.rotation.x = -Math.PI / 2
    ringOuter.position.y = 0.1
    stationGroup.add(ringOuter)

    const ringInnerMat = track(
      new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.18, depthWrite: false }),
    )
    const ringInner = new THREE.Mesh(ringInnerGeo, ringInnerMat)
    ringInner.rotation.x = -Math.PI / 2
    ringInner.position.y = 0.1
    stationGroup.add(ringInner)

    // Gateway arch behind the station
    const gateMat = track(
      new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.34, depthWrite: false }),
    )
    const gate = new THREE.Mesh(gateGeo, gateMat)
    gate.position.set(0, 2.12, -2.05)
    stationGroup.add(gate)

    for (const side of [-1, 1]) {
      const pillar = new THREE.Mesh(pillarGeo, pillarMat)
      pillar.position.set(side * 2.0, 2.05, -2.05)
      stationGroup.add(pillar)
      const stripMat = track(
        new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.6 }),
      )
      const strip = new THREE.Mesh(stripGeo, stripMat)
      strip.position.set(side * 1.9, 2.05, -1.92)
      stationGroup.add(strip)
    }

    // Floating chapter landmark
    const icon = createIcon(panel?.kind ?? 'beacon', accentColor.getHex())
    icon.position.set(0, 3.2, -1.75)
    stationGroup.add(icon)
    icon.traverse((child) => {
      const mesh = child as THREE.Mesh
      if (mesh.isMesh) {
        track(mesh.geometry)
        const material = mesh.material as THREE.Material
        track(material)
      }
    })

    // Vertical beacon beam
    const beamMat = track(
      new THREE.MeshBasicMaterial({
        color: accentColor,
        transparent: true,
        opacity: 0.1,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    )
    const beam = new THREE.Mesh(beamGeo, beamMat)
    beam.position.set(0, 3.3, -2.05)
    stationGroup.add(beam)

    // Holographic chapter panel beside the path
    if (panel) {
      const texture = makePanelTexture(panel, index + 1)
      textures.push(texture)
      const panelMat = track(
        new THREE.MeshBasicMaterial({
          map: texture,
          transparent: true,
          opacity: 0.94,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      )
      const panelMesh = new THREE.Mesh(panelGeo, panelMat)
      const sideSign = index % 2 === 0 ? 1 : -1
      panelMesh.position.set(sideSign * 3.4, 2.05, -2.7)
      panelMesh.rotation.y = sideSign * -0.28
      stationGroup.add(panelMesh)
      if (!lowDetail) {
        const second = new THREE.Mesh(panelGeo, panelMat)
        second.position.set(sideSign * 3.9, 2.05, -3.6)
        second.rotation.y = sideSign * -0.42
        second.scale.setScalar(0.82)
        stationGroup.add(second)
      }
      // Faint frame around the main panel
      const frameMat = track(
        new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.4, depthWrite: false }),
      )
      const frameGeo = track(new THREE.EdgesGeometry(panelGeo))
      const frame = new THREE.LineSegments(frameGeo, frameMat)
      frame.position.copy(panelMesh.position)
      frame.rotation.copy(panelMesh.rotation)
      frame.scale.setScalar(1.03)
      stationGroup.add(frame)
    }

    handles.push({
      ringOuter: ringOuterMat,
      ringInner: ringInnerMat,
      gate: gateMat,
      beam: beamMat,
      icon,
      ringMesh: ringOuter,
      gateMesh: gate,
    })
  })

  // -------------------------------------------------------------------------
  // Room markers and exhibit stands from the slice metadata
  // -------------------------------------------------------------------------
  const roomMarkers: Array<{ group: THREE.Group; ring: THREE.Mesh; ringMat: THREE.MeshBasicMaterial }> = []
  const exhibitStands: Array<{ group: THREE.Group; base: THREE.Mesh; screen: THREE.Mesh; label: string }> = []

  if (options.slice) {
    for (const room of options.slice.rooms) {
      const chapterIndex = room.chapterId ? jayChapters.findIndex((item) => item.id === room.chapterId) : -1
      const accent = new THREE.Color(jayChapters[Math.min(jayChapters.length - 1, Math.max(0, chapterIndex))]?.accent ?? '#d79262')
      const ringMat = track(
        new THREE.MeshBasicMaterial({
          color: accent.getHex(),
          transparent: true,
          opacity: 0.18,
          depthWrite: false,
        }),
      )
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.03, 6, lowDetail ? 32 : 48), ringMat)
      ring.rotation.x = -Math.PI / 2
      ring.position.y = 0.12
      const group = new THREE.Group()
      group.name = `room-marker-${room.id}`
      group.add(ring)
      group.position.set(0, 0, 0)
      // Room marker placement is resolved by the scene per doorway/room context;
      // here we keep a reusable marker and decide world placement in the scene builder.
      roomMarkers.push({ group, ring, ringMat })
    }

    for (const exhibit of options.slice.exhibits) {
      const chapterIndex = exhibit.chapterId ? jayChapters.findIndex((item) => item.id === exhibit.chapterId) : -1
      const accent = new THREE.Color(jayChapters[Math.min(jayChapters.length - 1, Math.max(0, chapterIndex))]?.accent ?? '#c47c5a')
      const baseMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x2a241d,
          metalness: 0.6,
          roughness: 0.45,
        }),
      )
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.08, 16), baseMat)
      base.position.y = 0.04
      const screenMat = track(
        new THREE.MeshBasicMaterial({
          color: accent.getHex(),
          transparent: true,
          opacity: 0.0,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      )
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.4), screenMat)
      screen.position.y = 0.45
      const group = new THREE.Group()
      group.name = `exhibit-stand-${exhibit.id}`
      group.add(base)
      group.add(screen)
      exhibitStands.push({ group, base, screen, label: exhibit.label })
    }
  }

  // -------------------------------------------------------------------------
  // Background server silhouettes and technical pylons
  // -------------------------------------------------------------------------
  const rackCount = lowDetail ? 7 : 15
  const rackGeo = track(new THREE.BoxGeometry(1.5, 1, 1.1))
  const rackMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1c1814, metalness: 0.5, roughness: 0.7 }),
  )
  const dotGeo = track(new THREE.BoxGeometry(0.09, 0.09, 0.04))
  const dotMats = [
    track(new THREE.MeshBasicMaterial({ color: 0x86b0a8, transparent: true, opacity: 0.8 })),
    track(new THREE.MeshBasicMaterial({ color: 0xd79262, transparent: true, opacity: 0.75 })),
  ]
  for (let i = 0; i < rackCount; i++) {
    const x = -26 + i * (52 / rackCount)
    const height = 3.2 + ((i * 7) % 5) * 0.7
    const rack = new THREE.Mesh(rackGeo, rackMat)
    rack.scale.set(0.85, height, 0.9)
    rack.position.set(x, height / 2, -10.5 - (i % 3) * 1.4)
    group.add(rack)
    const topY = height - 0.55
    for (let d = 0; d < 2; d++) {
      const dot = new THREE.Mesh(dotGeo, dotMats[(i + d) % 2])
      dot.position.set(x - 0.28 + d * 0.56, topY - d * 0.34, rack.position.z + 0.51)
      group.add(dot)
    }
  }

  // -------------------------------------------------------------------------
  // Data-flow packets along the path
  // -------------------------------------------------------------------------
  const packetGeo = track(new THREE.OctahedronGeometry(0.085, 0))
  const packetMats = [
    track(new THREE.MeshBasicMaterial({ color: 0xd79262, transparent: true, opacity: 0.9 })),
    track(new THREE.MeshBasicMaterial({ color: 0x86b0a8, transparent: true, opacity: 0.85 })),
  ]
  const packets: Packet[] = []
  const packetCount = lowDetail ? 4 : 8
  for (let i = 0; i < packetCount; i++) {
    const mesh = new THREE.Mesh(packetGeo, packetMats[i % 2])
    group.add(mesh)
    packets.push({ mesh, offset: i / packetCount, speed: 0.018 + (i % 3) * 0.006 })
  }

  // -------------------------------------------------------------------------
  // Restrained floating particles
  // -------------------------------------------------------------------------
  const particleCount = lowDetail ? 28 : 72
  const particlePositions = new Float32Array(particleCount * 3)
  let seed = 1337
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
  for (let i = 0; i < particleCount; i++) {
    particlePositions[i * 3] = -24 + random() * 48
    particlePositions[i * 3 + 1] = 0.6 + random() * 7
    particlePositions[i * 3 + 2] = -10 + random() * 13
  }
  const particleGeo = track(new THREE.BufferGeometry())
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3))
  const particleMat = track(
    new THREE.PointsMaterial({
      color: 0xf0d9b8,
      size: 0.055,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  )
  const particles = new THREE.Points(particleGeo, particleMat)
  group.add(particles)

  // -------------------------------------------------------------------------
  // Active chapter state and update loop
  // -------------------------------------------------------------------------
  let active = 0

  function setActiveChapter(index: number) {
    active = Math.min(handles.length - 1, Math.max(0, index))
    handles.forEach((handle, i) => {
      const isActive = i === active
      handle.ringOuter.opacity = isActive ? 0.95 : 0.24
      handle.ringInner.opacity = isActive ? 0.45 : 0.14
      handle.gate.opacity = isActive ? 0.72 : 0.3
      handle.beam.opacity = isActive ? 0.36 : 0.09
    })
  }

  setActiveChapter(0)

  function update(_dt: number, elapsed: number, activeChapterIndex: number) {
    if (activeChapterIndex !== active) setActiveChapter(activeChapterIndex)

    // Landmarks rotate and bob slowly
    handles.forEach((handle, i) => {
      handle.icon.rotation.y = elapsed * (i % 2 === 0 ? 0.55 : -0.45) + i
      handle.icon.position.y = 3.2 + Math.sin(elapsed * 1.2 + i) * 0.08
    })

    const activeHandle = handles[active]
    if (activeHandle) {
      const pulse = 1 + Math.sin(elapsed * 2.2) * 0.025
      activeHandle.ringMesh.scale.setScalar(Math.min(1, Math.max(0.9, pulse)))
    }

    // Data packets travel forward along the journey path
    for (const packet of packets) {
      const t = (packet.offset + elapsed * packet.speed) % 1
      const point = curve.getPointAt(t)
      packet.mesh.position.set(point.x, 0.4 + Math.sin(elapsed * 2 + packet.offset * 12) * 0.06, point.z)
      packet.mesh.rotation.y = elapsed * 1.6 + packet.offset * 6
    }

    particles.position.y = Math.sin(elapsed * 0.25) * 0.25
  }

  function dispose() {
    for (const texture of textures) texture.dispose()
    textures.length = 0
    const seen = new Set<unknown>()
    for (const item of disposables) {
      if (seen.has(item)) continue
      seen.add(item)
      try {
        item.dispose()
      } catch {
        // Some shared helpers are already disposed; ignore.
      }
    }
    disposables.length = 0
    roomMarkers.forEach((marker) => {
      marker.group.removeFromParent()
      marker.group.clear()
    })
    exhibitStands.forEach((stand) => {
      stand.group.removeFromParent()
      stand.group.clear()
    })
    roomMarkers.length = 0
    exhibitStands.length = 0
    group.removeFromParent()
    group.clear()
  }

  return { group, update, setActiveChapter, roomMarkers, exhibitStands, dispose }
}
