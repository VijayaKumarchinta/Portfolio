import * as THREE from 'three'
import {
  ARCH_CONSTANTS,
  ARCH_DOORWAYS,
  ARCH_EXHIBITS,
  ARCH_ROOMS,
  ARCH_WAYPOINTS,
  getRoomById,
    type ArchAxis,
  type ArchRoomDef,
  type ArchWallSide,
} from '~/data/v10-layout'
import type { JayStationKind } from '~/data/jayStory'

/**
 * Portfolio V10 — Open-Plan Architectural 3D Building.
 *
 * Replaces the previous station/S-curve/server-silhouette world with a single
 * connected building built directly from ARCH_ROOMS, ARCH_DOORWAYS, and
 * ARCH_EXHIBITS. Every doorway is a genuine cutout opening in real wall
 * geometry with jambs, header trim, and inlaid floor thresholds so visitors see
 * straight through into adjacent rooms.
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
  slice?: {
    rooms: Array<{ id: string; name: string; chapterId?: string }>
    exhibits: Array<{ id: string; roomId: string; x: number; z: number; label: string; chapterId?: string }>
  }
}

export interface RoomMarkerHandle {
  doorId: string
  toRoomId: string
  group: THREE.Group
  ring: THREE.Mesh
  ringMat: THREE.MeshBasicMaterial
}

export interface ExhibitStandHandle {
  exhibitId: string
  group: THREE.Group
  base: THREE.Mesh
  screen: THREE.Mesh
  ringMat: THREE.MeshBasicMaterial
  label: string
}

export interface JayWorld {
  group: THREE.Group
  roomMarkers: RoomMarkerHandle[]
  exhibitStands: ExhibitStandHandle[]
  update(dt: number, elapsed: number, activeChapter: number): void
  setActiveChapter(index: number): void
  dispose(): void
}

interface WallOpening {
  center: number
  width: number
  height: number
  bottomY: number
  kind: 'door' | 'window'
  mullions?: number
  accentHex?: string
}

interface SignSpec {
  eyebrow: string
  title: string
  lines: string[]
  tags?: string[]
  accent: string
  dark?: boolean
  width?: number
  height?: number
}

function makeBoardTexture(spec: SignSpec): THREE.CanvasTexture {
  const width = spec.width ?? 512
  const height = spec.height ?? 320
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return new THREE.CanvasTexture(canvas)

  const dark = spec.dark === true
  ctx.fillStyle = dark ? '#201c18' : '#f4eee2'
  ctx.fillRect(0, 0, width, height)

  // Subtle architectural grid
  ctx.strokeStyle = dark ? 'rgba(235, 224, 206, 0.08)' : 'rgba(42, 37, 32, 0.06)'
  ctx.lineWidth = 1
  for (let x = 32; x < width; x += 32) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, height)
    ctx.stroke()
  }
  for (let y = 32; y < height; y += 32) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(width, y)
    ctx.stroke()
  }

  // Border & top accent bar
  ctx.fillStyle = spec.accent
  ctx.fillRect(0, 0, width, 8)
  ctx.strokeStyle = dark ? 'rgba(235, 224, 206, 0.22)' : 'rgba(42, 37, 32, 0.16)'
  ctx.lineWidth = 2
  ctx.strokeRect(1, 1, width - 2, height - 2)

  // Eyebrow
  ctx.fillStyle = spec.accent
  ctx.font = '600 18px "JetBrains Mono", Consolas, monospace'
  ctx.fillText(spec.eyebrow.toUpperCase(), 28, 44)

  // Title
  ctx.fillStyle = dark ? '#f3ede2' : '#2a2520'
  ctx.font = '600 32px "Fraunces", Georgia, serif'
  ctx.fillText(spec.title, 28, 86, width - 56)

  // Body lines
  ctx.fillStyle = dark ? '#d5cbb9' : '#524a42'
  ctx.font = '500 18px "Manrope", "Segoe UI", sans-serif'
  spec.lines.forEach((line, i) => {
    ctx.fillText(line, 28, 128 + i * 30, width - 56)
  })

  // Accent diagram bar (schematic, calm)
  if (spec.tags && spec.tags.length > 0) {
    let tx = 28
    const ty = height - 62
    ctx.font = '500 15px "JetBrains Mono", Consolas, monospace'
    for (const tag of spec.tags) {
      const tw = ctx.measureText(tag).width + 20
      if (tx + tw > width - 24) break
      ctx.fillStyle = dark ? 'rgba(233, 226, 212, 0.08)' : 'rgba(42, 37, 32, 0.06)'
      ctx.fillRect(tx, ty, tw, 30)
      ctx.strokeStyle = spec.accent
      ctx.lineWidth = 1.2
      ctx.strokeRect(tx, ty, tw, 30)
      ctx.fillStyle = dark ? '#ece3d3' : '#2a2520'
      ctx.fillText(tag, tx + 10, ty + 20)
      tx += tw + 8
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

function makeRoomPlaqueTexture(text: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 72
  const ctx = canvas.getContext('2d')
  if (!ctx) return new THREE.CanvasTexture(canvas)

  ctx.fillStyle = '#2a2520'
  ctx.fillRect(0, 0, 256, 72)
  ctx.fillStyle = accent
  ctx.fillRect(0, 0, 10, 72)
  ctx.fillStyle = '#f2ebdc'
  ctx.font = '600 20px "JetBrains Mono", Consolas, monospace'
  ctx.fillText(text, 24, 44, 216)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function makeFloorTileTexture(baseHex: number, groutHex: number, scale = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (!ctx) return new THREE.CanvasTexture(canvas)

  const base = new THREE.Color(baseHex)
  const grout = new THREE.Color(groutHex)
  ctx.fillStyle = `#${base.getHexString()}`
  ctx.fillRect(0, 0, 256, 256)

  // Subtle architectural stone variation per tile
  const step = 128
  for (let gx = 0; gx < 2; gx++) {
    for (let gy = 0; gy < 2; gy++) {
      const shade = ((gx + gy * 2) % 3 - 1) * 0.02
      const c = base.clone().offsetHSL(0, 0, shade)
      ctx.fillStyle = `#${c.getHexString()}`
      ctx.fillRect(gx * step + 2, gy * step + 2, step - 4, step - 4)
    }
  }

  ctx.strokeStyle = `#${grout.getHexString()}`
  ctx.globalAlpha = 0.28
  ctx.lineWidth = 2
  for (let i = 0; i <= 256; i += step) {
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i, 256)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0, i)
    ctx.lineTo(256, i)
    ctx.stroke()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(scale, scale)
  texture.needsUpdate = true
  return texture
}

export function createJayWorld(options: JayWorldOptions): JayWorld {
  const { lowDetail } = options
  const castShadows = !lowDetail
  const group = new THREE.Group()
  group.name = 'PortfolioArchitecturalBuilding'

  const disposables: Array<{ dispose: () => void }> = []
  const textures: THREE.Texture[] = []
  const roomLights: Array<{ light: THREE.PointLight; baseIntensity: number; chapterIndex: number }> = []
  const roomMarkers: RoomMarkerHandle[] = []
  const exhibitStands: ExhibitStandHandle[] = []

  function track<T extends { dispose: () => void }>(item: T): T {
    disposables.push(item)
    return item
  }

  function trackTex<T extends THREE.Texture>(tex: T): T {
    textures.push(tex)
    return tex
  }

  function boxMesh(
    w: number,
    h: number,
    d: number,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    shadows = castShadows,
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), material)
    mesh.position.set(x, y, z)
    mesh.castShadow = shadows
    mesh.receiveShadow = shadows
    return mesh
  }

  // -------------------------------------------------------------------------
  // Shared Porcelain & Mineral architectural materials
  // -------------------------------------------------------------------------
  const matWall = track(new THREE.MeshStandardMaterial({ color: 0xebe4d6, roughness: 0.9, metalness: 0.02 }))
  const matWallInner = track(new THREE.MeshStandardMaterial({ color: 0xf0e9dc, roughness: 0.88, metalness: 0.02 }))
  const matTrim = track(new THREE.MeshStandardMaterial({ color: 0xcbc0aa, roughness: 0.78, metalness: 0.06 }))
  const matWood = track(new THREE.MeshStandardMaterial({ color: 0x7a5b3e, roughness: 0.68, metalness: 0.06 }))
  const matWoodDark = track(new THREE.MeshStandardMaterial({ color: 0x523c28, roughness: 0.72, metalness: 0.08 }))
  const matSteel = track(new THREE.MeshStandardMaterial({ color: 0x45413b, roughness: 0.42, metalness: 0.55 }))
  const matMineral = track(new THREE.MeshStandardMaterial({ color: 0x6f7d6c, roughness: 0.75, metalness: 0.06 }))
  const matTerracotta = track(new THREE.MeshStandardMaterial({ color: 0xa96a3f, roughness: 0.72, metalness: 0.06 }))
  const matFoliage = track(new THREE.MeshStandardMaterial({ color: 0x6d7d63, roughness: 0.92, metalness: 0.0 }))
  const matFoliageLight = track(new THREE.MeshStandardMaterial({ color: 0x86947a, roughness: 0.9, metalness: 0.0 }))
  const matSite = track(new THREE.MeshStandardMaterial({ color: 0xd8ceba, roughness: 0.95, metalness: 0.0 }))
  const matPlinth = track(new THREE.MeshStandardMaterial({ color: 0xbfb49f, roughness: 0.88, metalness: 0.02 }))
  const matGlass = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xdbe6e4,
      transparent: true,
      opacity: 0.28,
      roughness: 0.12,
      metalness: 0.05,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  )
  const matWater = track(
    new THREE.MeshStandardMaterial({
      color: 0x88a19d,
      roughness: 0.18,
      metalness: 0.28,
      transparent: true,
      opacity: 0.82,
    }),
  )
  const matBrass = track(new THREE.MeshStandardMaterial({ color: 0xb68b52, roughness: 0.4, metalness: 0.65 }))
  const matPaper = track(new THREE.MeshStandardMaterial({ color: 0xf4eee2, roughness: 0.9, metalness: 0.0 }))

  // Exterior ground terrace extending smoothly into the warm fog
  const ground = new THREE.Mesh(track(new THREE.PlaneGeometry(180, 140)), matSite)
  ground.rotation.x = -Math.PI / 2
  ground.position.set(10, -ARCH_CONSTANTS.floorThickness - 0.01, 0)
  ground.receiveShadow = castShadows
  group.add(ground)

  // -------------------------------------------------------------------------
  // Real wall-with-openings builder (genuine 3D doorway & window cutouts!)
  // -------------------------------------------------------------------------
  function buildWallWithOpenings(
    axis: ArchAxis,
    wallCoord: number,
    spanStart: number,
    spanEnd: number,
    wallHeight: number,
    thickness: number,
    material: THREE.Material,
    openings: WallOpening[],
  ): THREE.Group {
    const wallGroup = new THREE.Group()
    const sorted = [...openings]
      .filter((op) => op.center + op.width * 0.5 > spanStart + 0.01 && op.center - op.width * 0.5 < spanEnd - 0.01)
      .sort((a, b) => a.center - b.center)

    const addSeg = (s0: number, s1: number, y0: number, y1: number) => {
      const length = s1 - s0
      const h = y1 - y0
      if (length <= 0.02 || h <= 0.02) return
      const midS = (s0 + s1) * 0.5
      const midY = (y0 + y1) * 0.5
      const mesh =
        axis === 'x'
          ? boxMesh(thickness, h, length, material, wallCoord, midY, midS)
          : boxMesh(length, h, thickness, material, midS, midY, wallCoord)
      wallGroup.add(mesh)
    }

    let cursor = spanStart
    for (const op of sorted) {
      const oStart = Math.max(spanStart, op.center - op.width * 0.5)
      const oEnd = Math.min(spanEnd, op.center + op.width * 0.5)
      const oBottom = Math.max(0, op.bottomY)
      const oTop = Math.min(wallHeight, op.bottomY + op.height)

      // Solid pier before opening
      addSeg(cursor, oStart, 0, wallHeight)
      // Solid sill below opening (for windows)
      if (oBottom > 0.02) addSeg(oStart, oEnd, 0, oBottom)
      // Solid lintel header above opening
      if (wallHeight - oTop > 0.02) addSeg(oStart, oEnd, oTop, wallHeight)

      // Architectural frame trim
      if (op.kind === 'door') {
        const jambT = 0.09
        const jambDepth = thickness + 0.09
        if (axis === 'x') {
          wallGroup.add(boxMesh(jambDepth, oTop, jambT, matWoodDark, wallCoord, oTop * 0.5, oStart + jambT * 0.5))
          wallGroup.add(boxMesh(jambDepth, oTop, jambT, matWoodDark, wallCoord, oTop * 0.5, oEnd - jambT * 0.5))
          wallGroup.add(boxMesh(jambDepth + 0.04, 0.12, op.width + 0.08, matWoodDark, wallCoord, oTop + 0.06, op.center))
          // Subtle inlaid brass/stone threshold strip on the floor
          wallGroup.add(boxMesh(thickness + 0.24, 0.018, op.width, matBrass, wallCoord, 0.009, op.center, false))
        } else {
          wallGroup.add(boxMesh(jambT, oTop, jambDepth, matWoodDark, oStart + jambT * 0.5, oTop * 0.5, wallCoord))
          wallGroup.add(boxMesh(jambT, oTop, jambDepth, matWoodDark, oEnd - jambT * 0.5, oTop * 0.5, wallCoord))
          wallGroup.add(boxMesh(op.width + 0.08, 0.12, jambDepth + 0.04, matWoodDark, op.center, oTop + 0.06, wallCoord))
          wallGroup.add(boxMesh(op.width, 0.018, thickness + 0.24, matBrass, op.center, 0.009, wallCoord, false))
        }
      } else {
        // Window frame, sill, mullions & subtle glass pane
        const sillDepth = thickness + 0.14
        const mullions = op.mullions ?? 1
        if (axis === 'x') {
          wallGroup.add(boxMesh(sillDepth, 0.08, op.width + 0.14, matTrim, wallCoord, oBottom + 0.02, op.center))
          wallGroup.add(boxMesh(thickness + 0.05, 0.07, op.width + 0.06, matWoodDark, wallCoord, oTop - 0.02, op.center))
          wallGroup.add(boxMesh(thickness + 0.04, op.height, 0.06, matWoodDark, wallCoord, oBottom + op.height * 0.5, oStart + 0.03))
          wallGroup.add(boxMesh(thickness + 0.04, op.height, 0.06, matWoodDark, wallCoord, oBottom + op.height * 0.5, oEnd - 0.03))
          for (let m = 1; m < mullions; m++) {
            const pos = oStart + (op.width * m) / mullions
            wallGroup.add(boxMesh(0.05, op.height, 0.045, matWoodDark, wallCoord, oBottom + op.height * 0.5, pos, false))
          }
          wallGroup.add(boxMesh(0.03, op.height - 0.08, op.width - 0.08, matGlass, wallCoord, oBottom + op.height * 0.5, op.center, false))
        } else {
          wallGroup.add(boxMesh(op.width + 0.14, 0.08, sillDepth, matTrim, op.center, oBottom + 0.02, wallCoord))
          wallGroup.add(boxMesh(op.width + 0.06, 0.07, thickness + 0.05, matWoodDark, op.center, oTop - 0.02, wallCoord))
          wallGroup.add(boxMesh(0.06, op.height, thickness + 0.04, matWoodDark, oStart + 0.03, oBottom + op.height * 0.5, wallCoord))
          wallGroup.add(boxMesh(0.06, op.height, thickness + 0.04, matWoodDark, oEnd - 0.03, oBottom + op.height * 0.5, wallCoord))
          for (let m = 1; m < mullions; m++) {
            const pos = oStart + (op.width * m) / mullions
            wallGroup.add(boxMesh(0.045, op.height, 0.05, matWoodDark, pos, oBottom + op.height * 0.5, wallCoord, false))
          }
          wallGroup.add(boxMesh(op.width - 0.08, op.height - 0.08, 0.03, matGlass, op.center, oBottom + op.height * 0.5, wallCoord, false))
        }
      }

      cursor = oEnd
    }

    // Solid pier after last opening
    addSeg(cursor, spanEnd, 0, wallHeight)

    // Architectural top coping cap
    const capH = 0.09
    if (axis === 'x') {
      wallGroup.add(boxMesh(thickness + 0.08, capH, spanEnd - spanStart, matTrim, wallCoord, wallHeight + capH * 0.5, (spanStart + spanEnd) * 0.5))
    } else {
      wallGroup.add(boxMesh(spanEnd - spanStart, capH, thickness + 0.08, matTrim, (spanStart + spanEnd) * 0.5, wallHeight + capH * 0.5, wallCoord))
    }

    return wallGroup
  }

  // -------------------------------------------------------------------------
  // Floor slabs, foundations, structural beams, and interior walls
  // -------------------------------------------------------------------------
  const builtSharedWalls = new Set<string>()

  function buildWallSegmentDeduplicated(
    room: ArchRoomDef,
    side: ArchWallSide,
    axis: ArchAxis,
    wallCoord: number,
    spanStart: number,
    spanEnd: number,
  ) {
    // Each room can declare a wall mode: full walls, low cutaway/parapet walls,
    // partial walls, or no wall (open). Absent means full height.
    const mode = room.wallModes?.[side] ?? 'full'
    if (mode === 'open') return

    // Gather all doorways that sit on this exact wall plane within [spanStart, spanEnd]
    // (ArchDoorwayDef uses `axis`/`coord`, not wallAxis/wallCoord).
    const doors = ARCH_DOORWAYS.filter(
      (door) =>
        door.axis === axis &&
        Math.abs(door.coord - wallCoord) < 0.05 &&
        door.center > spanStart &&
        door.center < spanEnd,
    )

    // Shared interior walls are built ONCE spanning the full combined wall with all cutouts
    if (doors.length > 0) {
      const key = `${axis}:${wallCoord.toFixed(2)}`
      if (builtSharedWalls.has(key)) return
      builtSharedWalls.add(key)

      let minSpan = spanStart
      let maxSpan = spanEnd
      for (const door of doors) {
        const a = getRoomById(door.from)
        const b = getRoomById(door.to)
        if (a) {
          minSpan = Math.min(minSpan, axis === 'x' ? a.bounds.minZ : a.bounds.minX)
          maxSpan = Math.max(maxSpan, axis === 'x' ? a.bounds.maxZ : a.bounds.maxX)
        }
        if (b) {
          minSpan = Math.min(minSpan, axis === 'x' ? b.bounds.minZ : b.bounds.minX)
          maxSpan = Math.max(maxSpan, axis === 'x' ? b.bounds.maxZ : b.bounds.maxX)
        }
      }

      const openings: WallOpening[] = doors.map((door) => ({
        center: door.center,
        width: door.width,
        height: ARCH_CONSTANTS.doorHeight,
        bottomY: 0,
        kind: 'door',
        // Use the destination room's accent via its id (room models have chapterIndex,
        // not chapterId). Fall back to a neutral hex when the room is missing.
        accentHex: getRoomById(door.to)?.accentHex ?? '#a96a3f',
      }))

      // Clamp the shared wall to the exact rooms that touch it so doorways never float in space.
      // we clamp shared wall to the exact rooms that touch it so doorways never float in space.
      const touchingRooms = ARCH_ROOMS.filter((r) =>
        axis === 'x'
          ? Math.abs(r.bounds.minX - wallCoord) < 0.05 || Math.abs(r.bounds.maxX - wallCoord) < 0.05
          : Math.abs(r.bounds.minZ - wallCoord) < 0.05 || Math.abs(r.bounds.maxZ - wallCoord) < 0.05,
      )
      minSpan = Math.min(...touchingRooms.map((r) => (axis === 'x' ? r.bounds.minZ : r.bounds.minX)))
      maxSpan = Math.max(...touchingRooms.map((r) => (axis === 'x' ? r.bounds.maxZ : r.bounds.maxX)))

      group.add(
        buildWallWithOpenings(
          axis,
          wallCoord,
          minSpan,
          maxSpan,
          ARCH_CONSTANTS.wallHeight,
          ARCH_CONSTANTS.wallThickness,
          matWallInner,
          openings,
        ),
      )
      return
    }

    // Check if another room already owns this exact edge with a door
    const hasDoorOnPlane = ARCH_DOORWAYS.some(
      (door) =>
        door.axis === axis &&
        Math.abs(door.coord - wallCoord) < 0.05 &&
        ((axis === 'x' &&
          Math.max(spanStart, door.center - door.width) < Math.min(spanEnd, door.center + door.width)) ||
          (axis === 'z' &&
            Math.max(spanStart, door.center - door.width) < Math.min(spanEnd, door.center + door.width))),
    )
    if (hasDoorOnPlane) return

    const height =
      mode === 'cutaway'
        ? ARCH_CONSTANTS.cutawayHeight
        : mode === 'parapet'
          ? ARCH_CONSTANTS.parapetHeight
          : mode === 'partial'
            ? 2.25
            : ARCH_CONSTANTS.wallHeight

    // `ArchRoomDef` carries no window list, so there are no window openings.
    const windowOpenings: WallOpening[] = []
    group.add(
      buildWallWithOpenings(axis, wallCoord, spanStart, spanEnd, height, ARCH_CONSTANTS.wallThickness, matWall, windowOpenings),
    )
  }

  for (const room of ARCH_ROOMS) {
    const w = room.bounds.maxX - room.bounds.minX
    const d = room.bounds.maxZ - room.bounds.minZ
    const cx = (room.bounds.minX + room.bounds.maxX) * 0.5
    const cz = (room.bounds.minZ + room.bounds.maxZ) * 0.5

    // Floor slab with subtle architectural stone tile texture
    const tileTex = trackTex(makeFloorTileTexture(room.floorColor, room.floorInlayColor, Math.max(2, Math.round(w / 2.2))))
    const floorMat = track(
      new THREE.MeshStandardMaterial({
        map: tileTex,
        roughness: 0.86,
        metalness: 0.03,
      }),
    )
    group.add(boxMesh(w, ARCH_CONSTANTS.floorThickness, d, floorMat, cx, -ARCH_CONSTANTS.floorThickness * 0.5, cz, false))

    // Receive shadows on a thin top slab plane for crisp architectural shadows
    const floorReceiver = new THREE.Mesh(track(new THREE.PlaneGeometry(w, d)), floorMat)
    floorReceiver.rotation.x = -Math.PI / 2
    floorReceiver.position.set(cx, 0.001, cz)
    floorReceiver.receiveShadow = castShadows
    group.add(floorReceiver)

    // Subtle inlaid plinth step border under exterior rooms
    const plinth = boxMesh(w + 0.36, 0.14, d + 0.36, matPlinth, cx, -ARCH_CONSTANTS.floorThickness + 0.06, cz, false)
    group.add(plinth)

    // Inlaid perimeter accent line on floor
    const inset = 0.55
    const accentMat = track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(room.accentHex),
        roughness: 0.6,
        metalness: 0.12,
        transparent: true,
        opacity: 0.32,
      }),
    )
    group.add(boxMesh(w - inset * 2, 0.008, 0.06, accentMat, cx, 0.004, room.bounds.minZ + inset, false))
    group.add(boxMesh(w - inset * 2, 0.008, 0.06, accentMat, cx, 0.004, room.bounds.maxZ - inset, false))

    // Build all four walls with real cutouts
    buildWallSegmentDeduplicated(room, 'north', 'z', room.bounds.minZ, room.bounds.minX, room.bounds.maxX)
    buildWallSegmentDeduplicated(room, 'south', 'z', room.bounds.maxZ, room.bounds.minX, room.bounds.maxX)
    buildWallSegmentDeduplicated(room, 'west', 'x', room.bounds.minX, room.bounds.minZ, room.bounds.maxZ)
    buildWallSegmentDeduplicated(room, 'east', 'x', room.bounds.maxX, room.bounds.minZ, room.bounds.maxZ)

    // Overhead structural timber/steel beams (never opaque roofs — preserves cutaway sightlines!)
    if (room.hasBeams && !lowDetail) {
      const beamCount = 3
      for (let b = 0; b < beamCount; b++) {
        const bx = room.bounds.minX + (w * (b + 1)) / (beamCount + 1)
        group.add(boxMesh(0.14, 0.18, d - 0.3, matWood, bx, ARCH_CONSTANTS.wallHeight - 0.02, cz, castShadows))
      }
    }

    // Room-local architectural fill light (subtle warm/cool zone contrast)
    const pt = new THREE.PointLight(room.lightColor, room.lightIntensity, 16, 1.8)
    pt.position.set(cx, 3.1, cz)
    group.add(pt)
    roomLights.push({ light: pt, baseIntensity: room.lightIntensity, chapterIndex: room.chapterIndex })
  }

  // -------------------------------------------------------------------------
  // Floor inlaid guiding runner along the real doorway path (subtle brass strip)
  // -------------------------------------------------------------------------
  const runnerMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xa96a3f,
      roughness: 0.55,
      metalness: 0.3,
      transparent: true,
      opacity: 0.42,
    }),
  )
  for (let i = 0; i < ARCH_WAYPOINTS.length - 1; i++) {
    const a = ARCH_WAYPOINTS[i]!
    const b = ARCH_WAYPOINTS[i + 1]!
    const dx = b.x - a.x
    const dz = b.z - a.z
    const len = Math.hypot(dx, dz)
    if (len < 0.05) continue
    const strip = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.012, len)), runnerMat)
    strip.position.set((a.x + b.x) * 0.5, 0.008, (a.z + b.z) * 0.5)
    strip.rotation.y = Math.atan2(dx, dz)
    strip.receiveShadow = false
    group.add(strip)
  }

  // -------------------------------------------------------------------------
  // Helper: architectural planter + stylized olive shrub/tree
  // -------------------------------------------------------------------------
  function addPlanter(x: number, z: number, tall = false) {
    const pGroup = new THREE.Group()
    pGroup.position.set(x, 0, z)
    pGroup.add(boxMesh(tall ? 1.1 : 0.72, tall ? 0.56 : 0.48, tall ? 1.1 : 0.72, matTrim, 0, tall ? 0.28 : 0.24, 0))
    const soil = boxMesh(tall ? 0.94 : 0.56, 0.06, tall ? 0.94 : 0.56, matWoodDark, 0, tall ? 0.55 : 0.47, 0, false)
    pGroup.add(soil)
    if (tall) {
      const trunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.065, 0.095, 1.55, 8)), matWood)
      trunk.position.y = 1.25
      trunk.castShadow = castShadows
      pGroup.add(trunk)
      const crownA = new THREE.Mesh(track(new THREE.IcosahedronGeometry(0.68, 1)), matFoliage)
      crownA.position.set(0, 2.25, 0)
      crownA.scale.set(1.15, 0.78, 1.05)
      crownA.castShadow = castShadows
      pGroup.add(crownA)
      const crownB = new THREE.Mesh(track(new THREE.IcosahedronGeometry(0.46, 1)), matFoliageLight)
      crownB.position.set(0.38, 2.52, -0.18)
      crownB.scale.set(1, 0.72, 1)
      pGroup.add(crownB)
    } else {
      const bush = new THREE.Mesh(track(new THREE.IcosahedronGeometry(0.36, 1)), matFoliage)
      bush.position.set(0, 0.78, 0)
      bush.scale.set(1.05, 0.92, 1.05)
      bush.castShadow = castShadows
      pGroup.add(bush)
    }
    group.add(pGroup)
  }

  function addWallBoard(spec: SignSpec, x: number, y: number, z: number, rotY: number, w = 2.6, h = 1.62) {
    const tex = trackTex(makeBoardTexture(spec))
    const boardMat = track(new THREE.MeshBasicMaterial({ map: tex }))
    const frame = boxMesh(w + 0.14, h + 0.14, 0.08, matWoodDark, x, y, z)
    frame.rotation.y = rotY
    group.add(frame)
    const face = new THREE.Mesh(track(new THREE.PlaneGeometry(w, h)), boardMat)
    face.position.set(x + Math.sin(rotY) * 0.048, y, z + Math.cos(rotY) * 0.048)
    face.rotation.y = rotY
    group.add(face)
  }

  // -------------------------------------------------------------------------
  // Space 1 — Introduction Room furniture & entrance colonnade
  // -------------------------------------------------------------------------
  // Welcoming entrance colonnade pillars flanking open south edge
  for (const px of [-6.4, 0.8]) {
    group.add(boxMesh(0.42, ARCH_CONSTANTS.wallHeight, 0.42, matTrim, px, ARCH_CONSTANTS.wallHeight * 0.5, 6.0))
  }
  group.add(boxMesh(7.0, 0.24, 0.48, matTrim, -2.7, ARCH_CONSTANTS.wallHeight - 0.06, 6.0))
  // Architectural nameboard on north wall left of doorway
  addWallBoard(
    {
      eyebrow: '01 · INTRODUCTION',
      title: 'Chinta Vijaya Kumar',
      lines: ['Backend & Data Engineer', 'Python · SQL · PostgreSQL · Flask · Vue 3'],
      tags: ['IIoT', 'APIs', 'Data Pipelines'],
      accent: '#a96a3f',
    },
    -5.5,
    1.95,
    -1.01,
    0,
    2.45,
    1.45,
  )
  // Minimal stone bench & planter
  group.add(boxMesh(2.0, 0.12, 0.58, matWood, -5.9, 0.46, 0.4))
  group.add(boxMesh(0.14, 0.42, 0.48, matSteel, -6.65, 0.21, 0.4))
  group.add(boxMesh(0.14, 0.42, 0.48, matSteel, -5.15, 0.21, 0.4))
  addPlanter(-6.4, 5.2, false)

  // -------------------------------------------------------------------------
  // Space 2 — Personal Studio furniture
  // -------------------------------------------------------------------------
  // Work desk along north wall (east side of room)
  group.add(boxMesh(2.1, 0.09, 0.82, matWood, 0.25, 0.78, -5.62))
  group.add(boxMesh(0.1, 0.74, 0.7, matSteel, -0.75, 0.37, -5.62))
  group.add(boxMesh(0.1, 0.74, 0.7, matSteel, 1.25, 0.37, -5.62))
  // Laptop silhouette on desk
  group.add(boxMesh(0.54, 0.03, 0.36, matSteel, 0.2, 0.84, -5.58, false))
  const laptopScreen = boxMesh(0.54, 0.34, 0.025, matSteel, 0.2, 1.0, -5.74, false)
  laptopScreen.rotation.x = -0.2
  group.add(laptopScreen)
  // Bookshelf unit along north wall (west end of room)
  group.add(boxMesh(1.9, 2.25, 0.44, matWoodDark, -6.2, 1.125, -5.84))
  for (let s = 0; s < 4; s++) {
    const sy = 0.48 + s * 0.48
    group.add(boxMesh(1.76, 0.05, 0.4, matWood, -6.2, sy, -5.82, false))
    const colors = [matTerracotta, matMineral, matPaper, matTrim]
    for (let k = 0; k < 5; k++) {
      const h = 0.26 + ((s + k) % 3) * 0.045
      group.add(boxMesh(0.085, h, 0.26, colors[(s + k) % colors.length]!, -6.85 + k * 0.32, sy + 0.025 + h * 0.5, -5.8, false))
    }
  }
  addWallBoard(
    {
      eyebrow: '02 · PERSONAL STUDIO',
      title: 'Background & Focus',
      lines: ['B.Tech Data Science · KL University (8.8 CGPA)', 'Backend systems, ingestion & reliable data'],
      tags: ['Backend', 'Data Eng', 'AI / RAG'],
      accent: '#6f7d6c',
    },
    0.25,
    2.05,
    -6.01,
    0,
    2.25,
    1.36,
  )
  // Woven mineral rug in the studio floor area
  group.add(boxMesh(3.8, 0.012, 2.6, matTrim, -3.6, 0.006, -3.5, false))
  addPlanter(-6.4, -1.85, false)

  // -------------------------------------------------------------------------
  // Space 3 — Experience Control Room furniture
  // -------------------------------------------------------------------------
  // Technical monitoring console along north wall (left of doorway)
  group.add(boxMesh(3.1, 0.09, 0.88, matSteel, 4.6, 0.84, -5.62))
  group.add(boxMesh(0.16, 0.8, 0.74, matWoodDark, 3.2, 0.4, -5.62))
  group.add(boxMesh(0.16, 0.8, 0.74, matWoodDark, 6.0, 0.4, -5.62))
  // Elevated monitoring screen array on north wall (right of doorway)
  addWallBoard(
    {
      eyebrow: '03 · CONTROL ROOM',
      title: 'Triniti · Backend & IIoT',
      lines: ['55,918+ sensor readings across 12 machines', 'SHA-256 import ledger · 53 pytest tests'],
      tags: ['Flask', 'PostgreSQL', 'MQTT'],
      accent: '#b88346',
      dark: true,
    },
    10.9,
    2.1,
    -6.01,
    0,
    2.8,
    1.58,
  )
  // Secondary experience display board on the east wall
  addWallBoard(
    {
      eyebrow: 'EXPERIENCE · 2024',
      title: 'BeanInfosystems',
      lines: ['Full-Stack & SQL intern modules', 'Query optimization & QA reporting'],
      tags: ['Java', 'JS', 'SQL'],
      accent: '#6f7d6c',
      dark: true,
    },
    12.61,
    1.8,
    -3.6,
    -Math.PI / 2,
    2.0,
    1.22,
  )
  // Structural steel column marking the industrial feel
  group.add(boxMesh(0.28, ARCH_CONSTANTS.wallHeight, 0.28, matSteel, 12.2, ARCH_CONSTANTS.wallHeight * 0.5, -5.6))

  // -------------------------------------------------------------------------
  // Space 4 — Project Workshop furniture & exhibit boards
  // -------------------------------------------------------------------------
  // Oak-and-steel project workbench along north wall
  group.add(boxMesh(2.8, 0.1, 1.1, matWood, 6.2, 0.84, -9.51))
  group.add(boxMesh(0.1, 0.8, 0.92, matSteel, 4.95, 0.4, -9.51))
  group.add(boxMesh(0.1, 0.8, 0.92, matSteel, 7.45, 0.4, -9.51))
  // Partial-height open divider partition along south wall
  group.add(boxMesh(2.2, 1.38, 0.2, matTrim, 10.9, 0.69, -6.45))
  // Large project gallery wall boards along north wall
  addWallBoard(
    {
      eyebrow: 'FEATURED · 01',
      title: 'PlantView — Line 30',
      lines: ['Excel → Parquet → MQTT → Flask/Socket.IO', 'PostgreSQL alarms + Vue 3 live KPIs'],
      tags: ['MQTT', 'Socket.IO', 'Vue 3'],
      accent: '#a96a3f',
    },
    5.3,
    2.1,
    -10.01,
    0,
    2.55,
    1.52,
  )
  addWallBoard(
    {
      eyebrow: 'FEATURED · 04',
      title: 'Document RAG Chatbot',
      lines: ['PDF / Excel / CSV local ingestion & chunking', 'pgvector search + Ollama citations & pandas'],
      tags: ['pgvector', 'Ollama', 'LlamaIndex'],
      accent: '#5e7a72',
    },
    10.6,
    2.1,
    -10.01,
    0,
    2.55,
    1.52,
  )
  addPlanter(3.4, -6.9, false)

  // -------------------------------------------------------------------------
  // Space 5 — Engineering Laboratory furniture
  // -------------------------------------------------------------------------
  // Modular lab bench along north wall
  group.add(boxMesh(2.6, 0.1, 1.15, matPaper, 17.3, 0.88, -9.49))
  group.add(boxMesh(2.3, 0.78, 0.95, matMineral, 17.3, 0.39, -9.49))
  addWallBoard(
    {
      eyebrow: '05 · ENGINEERING LAB',
      title: 'Architecture Principles',
      lines: ['Idempotent ingestion · Layered Flask APIs', 'Database-enforced roles · Evidence-based AI'],
      tags: ['AWS CCP', 'PostgreSQL', 'pytest'],
      accent: '#5e7a72',
    },
    14.6,
    2.05,
    -10.01,
    0,
    2.5,
    1.48,
  )
  addWallBoard(
    {
      eyebrow: 'STACK & DEPTH',
      title: 'Systems Toolkit',
      lines: ['Python · SQL · PostgreSQL · pgvector', 'Vue 3 · Cloudflare Workers · GitHub Actions'],
      tags: ['REST', 'WebSockets', 'Parquet'],
      accent: '#a96a3f',
    },
    20.1,
    2.05,
    -10.01,
    0,
    2.3,
    1.4,
  )
  addPlanter(22.2, -6.8, false)

  // -------------------------------------------------------------------------
  // Space 6 — Open Courtyard features
  // -------------------------------------------------------------------------
  // Calm reflecting water basin
  group.add(boxMesh(4.0, 0.28, 2.2, matTrim, 15.4, 0.14, -0.6))
  group.add(boxMesh(3.64, 0.08, 1.84, matWater, 15.4, 0.25, -0.6, false))
  // Architectural courtyard bench beside the west parapet
  group.add(boxMesh(2.6, 0.14, 0.62, matWood, 14.4, 0.48, -4.4))
  group.add(boxMesh(0.24, 0.42, 0.56, matTrim, 13.3, 0.21, -4.4))
  group.add(boxMesh(0.24, 0.42, 0.56, matTrim, 15.5, 0.21, -4.4))
  // Sculpted courtyard olive trees framing the open horizon (clear of lab->courtyard sightline)
  addPlanter(13.7, 2.0, true)
  addPlanter(21.9, 2.0, true)
  addPlanter(21.9, -4.9, true)
  // Farewell architectural plaque on north wall beside portal
  addWallBoard(
    {
      eyebrow: '06 · OPEN COURTYARD',
      title: "Let's Build Together",
      lines: ['Open to Backend, Data Engineering &', 'Full-Stack roles where reliability matters.'],
      tags: ['Email', 'LinkedIn', 'GitHub'],
      accent: '#6f7d6c',
    },
    20.8,
    1.9,
    -6.01,
    0,
    2.35,
    1.4,
  )

  // -------------------------------------------------------------------------
  // Interactive Doorway Floor Threshold Markers + Wall Plaques
  // -------------------------------------------------------------------------
  for (const door of ARCH_DOORWAYS) {
    const destRoom = getRoomById(door.to)
    const accent = new THREE.Color(destRoom?.accentHex ?? '#a96a3f')

    const ringMat = track(
      new THREE.MeshBasicMaterial({
        color: accent,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    )
    const ring = new THREE.Mesh(track(new THREE.RingGeometry(0.55, 0.72, 32)), ringMat)
    ring.rotation.x = -Math.PI / 2
    ring.position.y = 0.02

    const markerGroup = new THREE.Group()
    markerGroup.name = `room-marker-${door.to}`
    markerGroup.position.set(door.x, 0, door.z)
    markerGroup.add(ring)

    // Clickable invisible floor pad spanning the whole doorway opening
    const hitPad = new THREE.Mesh(
      track(new THREE.PlaneGeometry(door.axis === 'x' ? 1.4 : door.width, door.axis === 'x' ? door.width : 1.4)),
      track(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })),
    )
    hitPad.rotation.x = -Math.PI / 2
    hitPad.position.y = 0.03
    markerGroup.add(hitPad)

    group.add(markerGroup)
    roomMarkers.push({ doorId: door.id, toRoomId: door.to, group: markerGroup, ring, ringMat })

    // Next-room wall sign mounted beside the doorway jamb
    if (destRoom) {
      const plaqueTex = trackTex(makeRoomPlaqueTexture(destRoom.shortLabel, destRoom.accentHex))
      const plaqueMat = track(new THREE.MeshBasicMaterial({ map: plaqueTex }))
      const plaque = new THREE.Mesh(track(new THREE.PlaneGeometry(1.15, 0.34)), plaqueMat)
      // The doorway type exposes axis/coord/center/width/x/z only. Derive the
      // plaque position from those: mount it on the destination-room side,
      // offset along the wall tangent and outward from the wall plane.
      if (door.axis === 'x') {
        // Wall runs along z at x = coord; plaque sits just past the east/west jamb.
        plaque.position.set(door.coord - 0.5, 2.08, door.center + door.width / 2 + 0.72)
        plaque.rotation.y = Math.PI / 2
      } else {
        // Wall runs along x at z = coord; plaque sits just past the south/north jamb.
        plaque.position.set(door.center + door.width / 2 + 0.72, 2.08, door.coord - 0.5)
        plaque.rotation.y = 0
      }
      group.add(plaque)
    }
  }

  // -------------------------------------------------------------------------
  // Interactive Exhibit Pedestals (visible architectural lecterns!)
  // -------------------------------------------------------------------------
  for (const exhibit of ARCH_EXHIBITS) {
    const accent = new THREE.Color(exhibit.accentHex ?? '#b88346')
    const standGroup = new THREE.Group()
    standGroup.name = `exhibit-stand-${exhibit.id}`
    standGroup.position.set(exhibit.x, 0, exhibit.z)
    standGroup.rotation.y = exhibit.yaw ?? 0

    const base = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 1.02, 0.52)), matSteel)
    base.position.y = 0.51
    base.castShadow = castShadows
    base.receiveShadow = castShadows
    standGroup.add(base)

    // Brass collar base trim
    const collar = new THREE.Mesh(track(new THREE.BoxGeometry(1.06, 0.08, 0.62)), matBrass)
    collar.position.y = 0.04
    standGroup.add(collar)

    // Crisp visible exhibit screen on top lectern
    const screenTex = trackTex(
      makeBoardTexture({
        eyebrow: 'CLICK TO INSPECT',
        title: exhibit.label,
        lines: [exhibit.label, 'Architecture & walkthrough'],
        accent: exhibit.accentHex ?? '#b88346',
        dark: true,
        width: 384,
        height: 240,
      }),
    )
    const screenMat = track(new THREE.MeshBasicMaterial({ map: screenTex }))
    const screenBacking = new THREE.Mesh(track(new THREE.BoxGeometry(1.02, 0.64, 0.06)), matWoodDark)
    screenBacking.position.set(0, 1.18, 0.06)
    screenBacking.rotation.x = -0.52
    standGroup.add(screenBacking)

    const screen = new THREE.Mesh(track(new THREE.PlaneGeometry(0.94, 0.56)), screenMat)
    screen.position.set(0, 1.2, 0.095)
    screen.rotation.x = -0.52
    standGroup.add(screen)

    // Floor interaction ring
    const ringMat = track(
      new THREE.MeshBasicMaterial({
        color: accent,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    )
    const ring = new THREE.Mesh(track(new THREE.RingGeometry(0.68, 0.78, 32)), ringMat)
    ring.rotation.x = -Math.PI / 2
    ring.position.y = 0.02
    standGroup.add(ring)

    group.add(standGroup)
    exhibitStands.push({ exhibitId: exhibit.id, group: standGroup, base, screen, ringMat, label: exhibit.label })
  }

  // -------------------------------------------------------------------------
  // Active chapter lighting emphasis & subtle calm animations
  // -------------------------------------------------------------------------
  let active = -1

  function setActiveChapter(index: number) {
    active = Math.max(0, Math.min(ARCH_ROOMS.length - 1, index))
    for (const item of roomLights) {
      item.light.intensity = item.chapterIndex === active ? item.baseIntensity * 1.38 : item.baseIntensity * 0.85
    }
    const activeRoom = ARCH_ROOMS[active]
    for (const marker of roomMarkers) {
      const door = ARCH_DOORWAYS.find((d) => d.id === marker.doorId)
      const isNext = door?.from === activeRoom?.id
      marker.ringMat.opacity = isNext ? 0.72 : 0.24
    }
    for (const stand of exhibitStands) {
      const ex = ARCH_EXHIBITS.find((e) => e.id === stand.exhibitId)
      stand.ringMat.opacity = ex?.roomId === activeRoom?.id ? 0.72 : 0.26
    }
  }

  setActiveChapter(0)

  function update(_dt: number, elapsed: number, activeChapterIndex: number) {
    if (activeChapterIndex !== active) setActiveChapter(activeChapterIndex)
    const pulse = 1 + Math.sin(elapsed * 2.2) * 0.045
    const activeRoom = ARCH_ROOMS[active]
    for (const marker of roomMarkers) {
      const door = ARCH_DOORWAYS.find((d) => d.id === marker.doorId)
      marker.ring.scale.setScalar(door?.from === activeRoom?.id ? pulse : 1)
    }
  }

  function dispose() {
    for (const tex of textures) tex.dispose()
    textures.length = 0
    const seen = new Set<unknown>()
    for (const item of disposables) {
      if (seen.has(item)) continue
      seen.add(item)
      try {
        item.dispose()
      } catch {
        // Ignore already-disposed shared objects.
      }
    }
    disposables.length = 0
    roomMarkers.length = 0
    exhibitStands.length = 0
    roomLights.length = 0
    group.removeFromParent()
    group.clear()
  }

  return { group, roomMarkers, exhibitStands, update, setActiveChapter, dispose }
}
