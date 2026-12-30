/**
 * Single authoritative architectural layout for the Portfolio V9 open-plan building.
 *
 * Coordinate system:
 *   +Y = up (floor slab top is y = 0.0)
 *   +Z = south / front (toward visitor camera)
 *   -Z = north / back
 *   -X = west, +X = east
 *
 * Every room box, shared wall, real doorway cutout, window opening, exhibit stand,
 * character waypoint, camera composition, and lighting zone reads from this file
 * so geometry, navigation, and framing can never drift apart.
 */

export const ARCH_CONSTANTS = {
  wallHeight: 3.6,
  wallThickness: 0.28,
  /** Cutaway height for front/viewer-facing walls so camera sightlines stay open. */
  cutawayHeight: 0.44,
  /** Courtyard low parapet height. */
  parapetHeight: 0.88,
  doorHeight: 2.68,
  doorMinWidth: 1.8,
  floorThickness: 0.24,
  /** Jay's grounded feet sit right on top of the floor slab (y = 0). */
  groundY: 0,
} as const

export type ArchWallSide = 'north' | 'south' | 'east' | 'west'
export type ArchAxis = 'x' | 'z'

export interface ArchBounds {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

export interface ArchWindowSpec {
  id: string
  /** Fixed world coordinate along the wall normal axis (e.g. z for north/south). */
  side: ArchWallSide
  /** Center position along the wall tangent axis. */
  center: number
  width: number
  height: number
  bottomY: number
  /** Optional subtle interior tint or mullion count. */
  mullions?: number
}

export interface ArchRoomDef {
  id: string
  name: string
  shortLabel: string
  chapterId: string
  chapterIndex: number
  bounds: ArchBounds
  floorColor: number
  floorInlayColor: number
  accentHex: string
  /** Room lighting fill. */
  lightColor: number
  lightIntensity: number
  /** Jay's resting anchor inside the room (where chapter progress stops). */
  anchor: { x: number; z: number }
  /** Where Jay faces while idling in this room (radians, 0 = +Z toward camera). */
  idleYawDesktop: number
  idleYawMobile: number
  /** Room-aware camera offset relative to Jay for clear architectural sightlines. */
  cameraOffset: { x: number; y: number; z: number }
  /** Look-target offset relative to Jay so the next doorway/space stays in frame. */
  lookOffset: { x: number; y: number; z: number }
  /** Whether the room has an overhead roof beam pergola rather than open sky. */
  hasBeams: boolean
  /** Exterior wall treatment per side (shared walls are built from doorway defs). */
  wallModes: Partial<Record<ArchWallSide, 'full' | 'partial' | 'cutaway' | 'parapet' | 'open'>>
  windows: ArchWindowSpec[]
  entryLine: string
  prompt: string
}

export interface ArchDoorwayDef {
  id: string
  from: string
  to: string
  chapterId: string
  /** Wall axis that the doorway passes THROUGH ('x' means wall lies at constant x). */
  wallAxis: ArchAxis
  /** Coordinate of the shared wall plane. */
  wallCoord: number
  /** Center position along the perpendicular tangent axis. */
  center: number
  /** World X/Z center (derived explicitly for clarity & fast access). */
  x: number
  z: number
  /** Clear opening width in metres (must be >= ARCH_CONSTANTS.doorMinWidth). */
  width: number
  /** Clear opening height in metres. */
  height: number
  /** Unit normal pointing from `from` room into `to` room. */
  normalX: number
  normalZ: number
  prompt: string
  throughLine: string
}

export interface ArchExhibitDef {
  id: string
  projectId: 'plantview' | 'machine-sensor-api' | 'doc-rag-bot'
  roomId: string
  chapterId: string
  x: number
  z: number
  /** Facing yaw in radians (0 = +Z). */
  yaw: number
  label: string
  shortLabel: string
  accentHex: string
  prompt: string
  explainLine: string
}

export interface ArchWaypoint {
  x: number
  z: number
  /** Optional chapter anchor index (0..5) pinned exactly to this waypoint. */
  chapterIndex?: number
  /** Optional doorway id when this waypoint sits right at a threshold. */
  doorwayId?: string
}

export interface ArchValidationIssue {
  code: string
  message: string
}

export const ARCH_ROOMS: ArchRoomDef[] = [
  {
    id: 'intro',
    name: 'Introduction Room',
    shortLabel: '01 · Intro',
    chapterId: 'welcome',
    chapterIndex: 0,
    bounds: { minX: -11, maxX: -2, minZ: -1, maxZ: 7 },
    floorColor: 0xe2d9c6,
    floorInlayColor: 0xc9b99e,
    accentHex: '#a96a3f',
    lightColor: 0xffe8cb,
    lightIntensity: 4.5,
    anchor: { x: -6.2, z: 3.1 },
    idleYawDesktop: 0.25,
    idleYawMobile: 0.08,
    cameraOffset: { x: -2.9, y: 2.85, z: 6.4 },
    lookOffset: { x: 1.4, y: 1.1, z: -0.6 },
    hasBeams: true,
    wallModes: { north: 'full', west: 'partial', south: 'open', east: 'full' },
    windows: [
      { id: 'win-intro-n1', side: 'north', center: -6.5, width: 4.4, height: 1.75, bottomY: 1.05, mullions: 2 },
    ],
    entryLine: "Hi, I'm Vijayakumar. Welcome to the studio.",
    prompt: 'Introduction Room — entrance pavilion.',
  },
  {
    id: 'studio',
    name: 'Personal Studio',
    shortLabel: '02 · Studio',
    chapterId: 'personal',
    chapterIndex: 1,
    bounds: { minX: -2, maxX: 7, minZ: -1, maxZ: 7 },
    floorColor: 0xd8ccb5,
    floorInlayColor: 0xbba98d,
    accentHex: '#6f7d6c',
    lightColor: 0xf7e8d2,
    lightIntensity: 4.2,
    anchor: { x: 2.2, z: 3.0 },
    idleYawDesktop: 0.18,
    idleYawMobile: 0.05,
    cameraOffset: { x: -2.6, y: 2.95, z: 6.5 },
    lookOffset: { x: 0.8, y: 1.12, z: -1.4 },
    hasBeams: true,
    wallModes: { north: 'full', south: 'cutaway', east: 'partial', west: 'full' },
    windows: [
      { id: 'win-studio-e1', side: 'east', center: 3.1, width: 3.2, height: 1.65, bottomY: 1.1, mullions: 2 },
    ],
    entryLine: "I'm a Data Science graduate focused on backend systems.",
    prompt: 'Personal Studio — background, focus, and education.',
  },
  {
    id: 'control',
    name: 'Experience Control Room',
    shortLabel: '03 · Control',
    chapterId: 'experience',
    chapterIndex: 2,
    bounds: { minX: 0, maxX: 10, minZ: -9, maxZ: -1 },
    floorColor: 0xc5bfb3,
    floorInlayColor: 0xa69f92,
    accentHex: '#b88346',
    lightColor: 0xe6eef0,
    lightIntensity: 4.6,
    anchor: { x: 5.0, z: -4.8 },
    idleYawDesktop: 0.2,
    idleYawMobile: 0.05,
    cameraOffset: { x: -2.9, y: 3.05, z: 6.3 },
    lookOffset: { x: 1.6, y: 1.12, z: -0.9 },
    hasBeams: true,
    wallModes: { north: 'full', west: 'partial', south: 'full', east: 'full' },
    windows: [
      { id: 'win-control-n1', side: 'north', center: 3.2, width: 3.4, height: 1.4, bottomY: 1.35, mullions: 2 },
    ],
    entryLine: 'I build APIs, data pipelines, and IIoT systems.',
    prompt: 'Experience Control Room — professional engineering work.',
  },
  {
    id: 'workshop',
    name: 'Project Workshop',
    shortLabel: '04 · Workshop',
    chapterId: 'projects',
    chapterIndex: 3,
    bounds: { minX: 10, maxX: 21, minZ: -9, maxZ: 1 },
    floorColor: 0xd0c9bc,
    floorInlayColor: 0xb2a898,
    accentHex: '#a96a3f',
    lightColor: 0xffecd2,
    lightIntensity: 4.8,
    anchor: { x: 15.2, z: -3.5 },
    idleYawDesktop: 0.22,
    idleYawMobile: 0.0,
    cameraOffset: { x: -3.0, y: 3.2, z: 6.9 },
    lookOffset: { x: 1.4, y: 1.15, z: -1.1 },
    hasBeams: true,
    wallModes: { north: 'full', south: 'cutaway', west: 'full', east: 'full' },
    windows: [
      { id: 'win-workshop-n1', side: 'north', center: 15.5, width: 5.0, height: 1.45, bottomY: 1.45, mullions: 3 },
    ],
    entryLine: 'Here are the systems I have built — inspect any exhibit.',
    prompt: 'Project Workshop — featured engineering case studies.',
  },
  {
    id: 'lab',
    name: 'Engineering Laboratory',
    shortLabel: '05 · Lab',
    chapterId: 'engineering',
    chapterIndex: 4,
    bounds: { minX: 21, maxX: 30, minZ: -7, maxZ: 2 },
    floorColor: 0xd7d4ca,
    floorInlayColor: 0xb0b5a8,
    accentHex: '#5e7a72',
    lightColor: 0xeaf0eb,
    lightIntensity: 4.6,
    anchor: { x: 25.5, z: -2.2 },
    idleYawDesktop: 0.05,
    idleYawMobile: 0.0,
    cameraOffset: { x: -2.2, y: 2.95, z: 3.9 },
    lookOffset: { x: 0.6, y: 1.08, z: -0.6 },
    hasBeams: true,
    wallModes: { north: 'full', east: 'partial', west: 'full', south: 'full' },
    windows: [
      { id: 'win-lab-n1', side: 'north', center: 25.5, width: 4.2, height: 1.55, bottomY: 1.2, mullions: 2 },
    ],
    entryLine: 'I connect reliable data, backend, and application layers.',
    prompt: 'Engineering Lab — skills, architecture principles, certifications.',
  },
  {
    id: 'courtyard',
    name: 'Open Courtyard',
    shortLabel: '06 · Courtyard',
    chapterId: 'contact',
    chapterIndex: 5,
    bounds: { minX: 20, maxX: 32, minZ: 2, maxZ: 12 },
    floorColor: 0xe2d8c5,
    floorInlayColor: 0xc2b8a4,
    accentHex: '#6f7d6c',
    lightColor: 0xfff3dc,
    lightIntensity: 5.4,
    anchor: { x: 26.0, z: 6.8 },
    idleYawDesktop: 0.0,
    idleYawMobile: 0.0,
    cameraOffset: { x: -2.8, y: 3.25, z: 7.4 },
    lookOffset: { x: 0.4, y: 1.05, z: -0.9 },
    hasBeams: false,
    wallModes: { north: 'full', west: 'parapet', east: 'parapet', south: 'open' },
    windows: [],
    entryLine: "Thanks for exploring. Let's connect.",
    prompt: 'Open Courtyard — contact and resume.',
  },
]

export const ARCH_DOORWAYS: ArchDoorwayDef[] = [
  {
    id: 'door-intro-to-studio',
    from: 'intro',
    to: 'studio',
    chapterId: 'personal',
    wallAxis: 'x',
    wallCoord: -2,
    center: 3.0,
    x: -2,
    z: 3.0,
    width: 2.4,
    height: ARCH_CONSTANTS.doorHeight,
    normalX: 1,
    normalZ: 0,
    prompt: 'Enter the Personal Studio',
    throughLine: "Let's step into the studio — my background and focus.",
  },
  {
    id: 'door-studio-to-control',
    from: 'studio',
    to: 'control',
    chapterId: 'experience',
    wallAxis: 'z',
    wallCoord: -1,
    center: 3.0,
    x: 3.0,
    z: -1,
    width: 2.4,
    height: ARCH_CONSTANTS.doorHeight,
    normalX: 0,
    normalZ: -1,
    prompt: 'Enter the Experience Control Room',
    throughLine: 'This way to the control room — APIs and IIoT work.',
  },
  {
    id: 'door-control-to-workshop',
    from: 'control',
    to: 'workshop',
    chapterId: 'projects',
    wallAxis: 'x',
    wallCoord: 10,
    center: -5.0,
    x: 10,
    z: -5.0,
    width: 2.4,
    height: ARCH_CONSTANTS.doorHeight,
    normalX: 1,
    normalZ: 0,
    prompt: 'Enter the Project Workshop',
    throughLine: 'Step into the workshop to inspect the projects.',
  },
  {
    id: 'door-workshop-to-lab',
    from: 'workshop',
    to: 'lab',
    chapterId: 'engineering',
    wallAxis: 'x',
    wallCoord: 21,
    center: -2.5,
    x: 21,
    z: -2.5,
    width: 2.4,
    height: ARCH_CONSTANTS.doorHeight,
    normalX: 1,
    normalZ: 0,
    prompt: 'Enter the Engineering Lab',
    throughLine: 'Next is the engineering lab — skills and principles.',
  },
  {
    id: 'door-lab-to-courtyard',
    from: 'lab',
    to: 'courtyard',
    chapterId: 'contact',
    wallAxis: 'z',
    wallCoord: 2,
    center: 25.5,
    x: 25.5,
    z: 2,
    width: 2.8,
    height: ARCH_CONSTANTS.doorHeight + 0.14,
    normalX: 0,
    normalZ: 1,
    prompt: 'Step out to the Courtyard',
    throughLine: "Let's head out to the courtyard to wrap up.",
  },
]

export const ARCH_EXHIBITS: ArchExhibitDef[] = [
  {
    id: 'exhibit-machine-sensor-api',
    projectId: 'machine-sensor-api',
    roomId: 'control',
    chapterId: 'experience',
    x: 6.4,
    z: -7.1,
    yaw: -0.18,
    label: 'Machine Sensor API',
    shortLabel: 'Sensor API',
    accentHex: '#b88346',
    prompt: 'Inspect the Machine Sensor API exhibit',
    explainLine:
      'Layered Flask REST API with a SHA-256 import ledger, 55,918 readings across 12 machines, and 53 pytest tests.',
  },
  {
    id: 'exhibit-plantview',
    projectId: 'plantview',
    roomId: 'workshop',
    chapterId: 'projects',
    x: 13.7,
    z: -6.8,
    yaw: 0.12,
    label: 'PlantView — Line 30',
    shortLabel: 'PlantView',
    accentHex: '#a96a3f',
    prompt: 'Inspect the PlantView exhibit',
    explainLine:
      'Real-time Line 30 telemetry platform: Excel-to-Parquet, MQTT replay, Flask + Socket.IO, PostgreSQL, and Vue 3.',
  },
  {
    id: 'exhibit-doc-rag-bot',
    projectId: 'doc-rag-bot',
    roomId: 'workshop',
    chapterId: 'projects',
    x: 18.0,
    z: -6.4,
    yaw: -0.24,
    label: 'Document RAG Chatbot',
    shortLabel: 'Doc RAG',
    accentHex: '#5e7a72',
    prompt: 'Inspect the Document RAG Chatbot exhibit',
    explainLine:
      'Local PDF/Excel/CSV Q&A with pgvector retrieval, Ollama generation with citations, and deterministic pandas math.',
  },
]

/**
 * Walking waypoints derived from room anchors and straight-on doorway crossings.
 * Each doorway is bracketed by pre-door and post-door approach points perpendicular
 * to the wall so Jay walks cleanly through every opening without clipping a jamb.
 */
export const ARCH_WAYPOINTS: ArchWaypoint[] = [
  // Room 01 — Intro
  { x: -6.2, z: 3.1, chapterIndex: 0 },
  { x: -3.6, z: 3.0 },
  { x: -2.0, z: 3.0, doorwayId: 'door-intro-to-studio' },
  { x: -0.4, z: 3.0 },
  // Room 02 — Studio
  { x: 2.2, z: 3.0, chapterIndex: 1 },
  { x: 3.0, z: 0.6 },
  { x: 3.0, z: -1.0, doorwayId: 'door-studio-to-control' },
  { x: 3.0, z: -2.6 },
  // Room 03 — Control
  { x: 5.0, z: -4.8, chapterIndex: 2 },
  { x: 8.4, z: -5.0 },
  { x: 10.0, z: -5.0, doorwayId: 'door-control-to-workshop' },
  { x: 11.6, z: -5.0 },
  // Room 04 — Workshop
  { x: 15.2, z: -3.5, chapterIndex: 3 },
  { x: 19.4, z: -2.5 },
  { x: 21.0, z: -2.5, doorwayId: 'door-workshop-to-lab' },
  { x: 22.6, z: -2.5 },
  // Room 05 — Lab
  { x: 25.5, z: -2.2, chapterIndex: 4 },
  { x: 25.5, z: 0.4 },
  { x: 25.5, z: 2.0, doorwayId: 'door-lab-to-courtyard' },
  { x: 25.5, z: 3.6 },
  // Room 06 — Courtyard
  { x: 26.0, z: 6.8, chapterIndex: 5 },
]

export function getRoomById(id: string): ArchRoomDef | undefined {
  return ARCH_ROOMS.find((room) => room.id === id)
}

export function getRoomAt(x: number, z: number): ArchRoomDef {
  const hit = ARCH_ROOMS.find(
    (room) =>
      x >= room.bounds.minX &&
      x <= room.bounds.maxX &&
      z >= room.bounds.minZ &&
      z <= room.bounds.maxZ,
  )
  if (hit) return hit
  // Fallback to nearest room center
  let best = ARCH_ROOMS[0]!
  let bestDist = Infinity
  for (const room of ARCH_ROOMS) {
    const cx = (room.bounds.minX + room.bounds.maxX) * 0.5
    const cz = (room.bounds.minZ + room.bounds.maxZ) * 0.5
    const d = Math.hypot(x - cx, z - cz)
    if (d < bestDist) {
      bestDist = d
      best = room
    }
  }
  return best
}

export function getDoorwayById(id: string): ArchDoorwayDef | undefined {
  return ARCH_DOORWAYS.find((door) => door.id === id)
}

/** Validates every room connection, doorway clearance, and waypoint traversal. */
export function validateBuildingLayout(): ArchValidationIssue[] {
  const issues: ArchValidationIssue[] = []
  const eps = 0.01

  for (const door of ARCH_DOORWAYS) {
    const fromRoom = getRoomById(door.from)
    const toRoom = getRoomById(door.to)
    if (!fromRoom) {
      issues.push({ code: 'MISSING_ROOM', message: `Door ${door.id} references unknown room ${door.from}` })
      continue
    }
    if (!toRoom) {
      issues.push({ code: 'MISSING_ROOM', message: `Door ${door.id} references unknown room ${door.to}` })
      continue
    }
    if (door.width < ARCH_CONSTANTS.doorMinWidth) {
      issues.push({ code: 'DOOR_TOO_NARROW', message: `Door ${door.id} width ${door.width}m < ${ARCH_CONSTANTS.doorMinWidth}m` })
    }

    const half = door.width * 0.5
    if (door.wallAxis === 'x') {
      const fromTouches = Math.abs(fromRoom.bounds.maxX - door.wallCoord) < eps || Math.abs(fromRoom.bounds.minX - door.wallCoord) < eps
      const toTouches = Math.abs(toRoom.bounds.maxX - door.wallCoord) < eps || Math.abs(toRoom.bounds.minX - door.wallCoord) < eps
      if (!fromTouches || !toTouches) {
        issues.push({ code: 'WALL_MISMATCH', message: `Door ${door.id} at x=${door.wallCoord} is not shared by ${door.from} and ${door.to}` })
      }
      const overlapMin = Math.max(fromRoom.bounds.minZ, toRoom.bounds.minZ)
      const overlapMax = Math.min(fromRoom.bounds.maxZ, toRoom.bounds.maxZ)
      if (door.center - half < overlapMin - eps || door.center + half > overlapMax + eps) {
        issues.push({ code: 'DOOR_OUT_OF_BOUNDS', message: `Door ${door.id} z=[${door.center - half}, ${door.center + half}] exceeds shared wall [${overlapMin}, ${overlapMax}]` })
      }
    } else {
      const fromTouches = Math.abs(fromRoom.bounds.maxZ - door.wallCoord) < eps || Math.abs(fromRoom.bounds.minZ - door.wallCoord) < eps
      const toTouches = Math.abs(toRoom.bounds.maxZ - door.wallCoord) < eps || Math.abs(toRoom.bounds.minZ - door.wallCoord) < eps
      if (!fromTouches || !toTouches) {
        issues.push({ code: 'WALL_MISMATCH', message: `Door ${door.id} at z=${door.wallCoord} is not shared by ${door.from} and ${door.to}` })
      }
      const overlapMin = Math.max(fromRoom.bounds.minX, toRoom.bounds.minX)
      const overlapMax = Math.min(fromRoom.bounds.maxX, toRoom.bounds.maxX)
      if (door.center - half < overlapMin - eps || door.center + half > overlapMax + eps) {
        issues.push({ code: 'DOOR_OUT_OF_BOUNDS', message: `Door ${door.id} x=[${door.center - half}, ${door.center + half}] exceeds shared wall [${overlapMin}, ${overlapMax}]` })
      }
    }

    const wp = ARCH_WAYPOINTS.find((item) => item.doorwayId === door.id)
    if (!wp || Math.hypot(wp.x - door.x, wp.z - door.z) > 0.05) {
      issues.push({ code: 'PATH_MISSES_DOOR', message: `Waypoint path does not pass through center of door ${door.id}` })
    }
  }

  for (const exhibit of ARCH_EXHIBITS) {
    const room = getRoomById(exhibit.roomId)
    if (!room) {
      issues.push({ code: 'MISSING_ROOM', message: `Exhibit ${exhibit.id} references unknown room ${exhibit.roomId}` })
      continue
    }
    if (
      exhibit.x <= room.bounds.minX + 0.3 ||
      exhibit.x >= room.bounds.maxX - 0.3 ||
      exhibit.z <= room.bounds.minZ + 0.3 ||
      exhibit.z >= room.bounds.maxZ - 0.3
    ) {
      issues.push({ code: 'EXHIBIT_OUT_OF_ROOM', message: `Exhibit ${exhibit.id} is too close to or outside wall of ${room.id}` })
    }
  }

  return issues
}
