/**
 * Authoritative architectural layout for the V10 continuous open-plan building.
 *
 * Coordinate system:
 *   +Y = up, floor slab top y = 0
 *   +Z = south / front / approach side
 *   -Z = north / back
 *   -X = west, +X = east
 *
 * This file is the single source of truth for rooms, doorways, exhibits,
 * waypoints, helpers, and layout validation. Geometry, navigation, story and
 * every validator import from here so they cannot drift apart.
 */

export const ARCH_CONSTANTS = {
  wallHeight: 3.6,
  wallThickness: 0.28,
  cutawayHeight: 0.44,
  parapetHeight: 0.88,
  doorHeight: 2.68,
  doorMinWidth: 1.8,
  floorThickness: 0.24,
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

export interface ArchRoomDef {
  id: string
  /** Human-readable room name used by narration and panels. */
  name: string
  shortLabel: string
  chapterIndex: number
  bounds: ArchBounds
  accent: string
  /** Accent hex used for signage and lighting. */
  accentHex: string
  /** Floor tile colour. */
  floorColor: number
  /** Floor inlay colour. */
  floorInlayColor: number
  /** Fill-light colour. */
  lightColor: number
  /** Fill-light intensity. */
  lightIntensity: number
  /** Jay's resting anchor inside the room (where chapter progress stops). */
  anchor: { x: number; z: number }
  /** Optional idle yaw override (radians) for desktop/mobile. */
  idleYawDesktop?: number
  idleYawMobile?: number
  /** Extra camera offset for this room. */
  cameraOffset: { x: number; y: number; z: number }
  /** Additional look offset for Jay. */
  lookOffset: { x: number; y: number; z: number }
  /** Whether overhead structural beams are drawn. */
  hasBeams: boolean
  /** Narration line shown when the room is reached. */
  entryLine: string
  /** Visitor prompt for the room. */
  prompt: string
  /** Per-side wall mode overrides; absent means full-height walls. */
  wallModes?: Partial<Record<'north' | 'south' | 'east' | 'west', 'full' | 'partial' | 'parapet' | 'cutaway' | 'open'>>
  /** Windows in this room (empty when the layout declares none). */
  windows?: unknown[]
}

export interface ArchDoorwayDef {
    /** Narration/chapter id shown while passing through. */
  chapterId?: string
  /** Dialogue line for the transition. */
  prompt: string
  /** Line describing what the doorway leads to. */
  throughLine: string
  id: string
  from: string
  to: string
  /**
   * Wall axis the doorway passes THROUGH. 'x' means the wall lies at a constant
   * x, so the opening spans z and x = coord. 'z' is the mirror image.
   */
  axis: 'x' | 'z'
  /** Coordinate of the shared wall plane. */
  coord: number
  /** Center position along the perpendicular tangent axis. */
  center: number
  /** Clear opening width in metres. */
  width: number
  /** Precomputed world centre; kept in sync with coord/center by validation. */
  x: number
  z: number
}

export interface ArchExhibitDef {
  /** Short label shown on the lectern screen. */
  label: string
  /** Short prompt shown when the visitor points at the exhibit. */
  prompt: string
  /** One-line description. */
  explainLine: string
  /** Chapter id the exhibit belongs to. */
  chapterId?: string
  /** Accent hex for the lectern ring. */
  accentHex?: string
  /** Yaw of the lectern. */
  yaw?: number
  id: string
  roomId: string
  projectId: string
  x: number
  z: number
}

export interface ArchWaypoint {
  x: number
  z: number
  chapterIndex?: number
  doorwayId?: string
}

export interface ValidationIssue {
  code: string
  message: string
}

export const ARCH_ROOMS: ArchRoomDef[] = [
  {
    id: 'entrance',
    shortLabel: '01 · Entrance',
    chapterIndex: 0,
    bounds: { minX: -7.2, maxX: 2.8, minZ: -1.2, maxZ: 6.2 },
    accent: '#a96a3f',
    anchor: { x: -2.2, z: 3.4 },
    name: 'Entrance',
    accentHex: '#a96a3f',
    floorColor: 0xebe4d6,
    floorInlayColor: 0xcbc0aa,
    lightColor: 0xffe6bf,
    lightIntensity: 0.9,
    hasBeams: true,
    entryLine: 'Welcome to the studio. I am Jay, your guide.',
    prompt: 'Use the arrow keys or scroll to walk through the building.',
    cameraOffset: { x: -3.2, y: 2.7, z: 2.3 },
    lookOffset: { x: 0.35, y: 0.34, z: -1.93 },
    wallModes: { north: 'full', west: 'partial', south: 'open', east: 'full' },
  },
  {
    id: 'studio',
    shortLabel: '02 · Studio',
    chapterIndex: 1,
    bounds: { minX: -7.2, maxX: 2.8, minZ: -6.2, maxZ: -1.2 },
    accent: '#6f7d6c',
    anchor: { x: -4.0, z: -3.6 },
    name: 'Studio',
    accentHex: '#6f7d6c',
    floorColor: 0xece6d8,
    floorInlayColor: 0xc2b8a2,
    lightColor: 0xe8f0e2,
    lightIntensity: 0.8,
    hasBeams: true,
    entryLine: 'This is the personal studio: about, education and technical focus.',
    prompt: 'Scroll ahead to move into the experience area.',
    cameraOffset: { x: 3.6, y: 2.6, z: 2.0 },
    lookOffset: { x: -1.81, y: 0.45, z: 0.55 },
    wallModes: { north: 'full', south: 'cutaway', east: 'partial', west: 'full' },
  },
  {
    id: 'experience',
    shortLabel: '03 · Experience',
    chapterIndex: 2,
    bounds: { minX: 2.8, maxX: 12.8, minZ: -6.2, maxZ: -1.2 },
    accent: '#b88346',
    anchor: { x: 7.8, z: -3.6 },
    name: 'Experience',
    accentHex: '#b88346',
    floorColor: 0xe9e2d4,
    floorInlayColor: 0xc9bda6,
    lightColor: 0xffe9cf,
    lightIntensity: 0.85,
    hasBeams: true,
    entryLine: 'The experience room collects professional contributions.',
    prompt: 'Continue to the workshop for selected projects.',
    cameraOffset: { x: 3.8, y: 2.8, z: 2.0 },
    lookOffset: { x: -1.59, y: 0.5, z: 0.7 },
    wallModes: { north: 'full', west: 'partial', south: 'full', east: 'full' },
  },
  {
    id: 'workshop',
    shortLabel: '04 · Workshop',
    chapterIndex: 3,
    bounds: { minX: 2.8, maxX: 12.8, minZ: -10.2, maxZ: -6.2 },
    accent: '#a96a3f',
    anchor: { x: 5.2, z: -7.8 },
    name: 'Workshop',
    accentHex: '#a96a3f',
    floorColor: 0xe7dfd0,
    floorInlayColor: 0xc6b89f,
    lightColor: 0xffe3c2,
    lightIntensity: 0.8,
    hasBeams: true,
    entryLine: 'The workshop holds the selected engineering projects.',
    prompt: 'Next is the engineering lab.',
    cameraOffset: { x: 4.2, y: 3.0, z: 1.1 },
    lookOffset: { x: -1.26, y: 0.5, z: 1.08 },
    wallModes: { north: 'full', south: 'cutaway', west: 'full', east: 'full' },
  },
  {
    id: 'lab',
    shortLabel: '05 · Lab',
    chapterIndex: 4,
    bounds: { minX: 12.8, maxX: 22.8, minZ: -10.2, maxZ: -6.2 },
    accent: '#5e7a72',
    anchor: { x: 17.3, z: -7.8 },
    name: 'Lab',
    accentHex: '#5e7a72',
    floorColor: 0xe6e9e2,
    floorInlayColor: 0xb9c4b8,
    lightColor: 0xdceae2,
    lightIntensity: 0.9,
    hasBeams: true,
    entryLine: 'The lab covers technical skills and applied AI.',
    prompt: 'Finish the journey in the courtyard.',
    cameraOffset: { x: 3.6, y: 2.8, z: 1.1 },
    lookOffset: { x: -1.81, y: 0.22, z: 0.87 },
    wallModes: { north: 'full', east: 'partial', west: 'full', south: 'full' },
  },
  {
    id: 'courtyard',
    shortLabel: '06 · Courtyard',
    chapterIndex: 5,
    bounds: { minX: 12.8, maxX: 22.8, minZ: -6.2, maxZ: 2.8 },
    accent: '#6f7d6c',
    anchor: { x: 17.3, z: -2.4 },
    name: 'Courtyard',
    accentHex: '#6f7d6c',
    floorColor: 0xe8e4d6,
    floorInlayColor: 0xc9c2ae,
    lightColor: 0xeef0e0,
    lightIntensity: 0.7,
    hasBeams: false,
    entryLine: 'The courtyard is the closing space: contact and next steps.',
    prompt: 'Thank you for walking through with me.',
    cameraOffset: { x: 3.8, y: 2.9, z: 2.4 },
    lookOffset: { x: -1.46, y: 0.58, z: 0.69 },
    wallModes: { north: 'full', west: 'parapet', east: 'parapet', south: 'open' },
  },
]

/**
 * The five real room connections.
 *
 * Doorway coordinate rules:
 *   - axis 'z': wall lies at constant z, so x = center, z = coord.
 *   - axis 'x': wall lies at constant x, so x = coord, z = center.
 *
 * Every doorway is centred on the shared span of the two rooms it connects.
 */
export const ARCH_DOORWAYS: ArchDoorwayDef[] = [
  {
    id: 'door-entrance-to-studio',
    from: 'entrance',
    to: 'studio',
    chapterId: '01',
    prompt: 'Welcome. Let us walk from the entrance into the studio.',
    throughLine: 'A short passage into the personal studio.',
    axis: 'z',
    coord: -1.2,
    center: 0.2,
    width: 2.4,
    x: 0.2,
    z: -1.2,
  },
  {
    id: 'door-studio-to-experience',
    from: 'studio',
    to: 'experience',
    chapterId: '02',
    prompt: 'Across the hall into the experience room.',
    throughLine: 'The corridor opens into the experience area.',
    axis: 'x',
    coord: 2.8,
    center: -3.8,
    width: 2.4,
    x: 2.8,
    z: -3.8,
  },
  {
    id: 'door-experience-to-workshop',
    from: 'experience',
    to: 'workshop',
    chapterId: '03',
    prompt: 'Down the next wall into the workshop.',
    throughLine: 'A passage to the project workshop.',
    axis: 'z',
    coord: -6.2,
    center: 7.8,
    width: 2.4,
    x: 7.8,
    z: -6.2,
  },
  {
    id: 'door-workshop-to-lab',
    from: 'workshop',
    to: 'lab',
    chapterId: '04',
    prompt: 'Through the workshop into the lab.',
    throughLine: 'The lab door opens onto the engineering space.',
    axis: 'x',
    coord: 12.8,
    center: -7.8,
    width: 2.4,
    x: 12.8,
    z: -7.8,
  },
  {
    id: 'door-lab-to-courtyard',
    from: 'lab',
    to: 'courtyard',
    chapterId: '05',
    prompt: 'Out of the lab into the courtyard.',
    throughLine: 'The last door leads to the open courtyard.',
    axis: 'z',
    coord: -6.2,
    center: 17.3,
    width: 2.8,
    x: 17.3,
    z: -6.2,
  },
]

export const ARCH_EXHIBITS: ArchExhibitDef[] = [
  {
    id: 'ex-machine-sensor-api',
    roomId: 'experience',
    projectId: 'machine-sensor-api',
    x: 9.0,
    z: -3.6,
        label: 'Machine Sensor API',
    prompt: 'Machine Sensor API',
    explainLine: 'Ingests and normalises machine telemetry into queryable APIs.',
    chapterId: '02',
    accentHex: '#b88346',
    yaw: 0,
  },
  {
    id: 'ex-plantview',
    roomId: 'workshop',
    projectId: 'plantview',
    x: 5.2,
    z: -7.8,
        label: 'PlantView — Line Speed 30',
    prompt: 'PlantView — Line Speed 30',
    explainLine: 'Real-time line speed and quality monitoring for a production line.',
    chapterId: '03',
    accentHex: '#a96a3f',
    yaw: 0,
  },
  {
    id: 'ex-doc-rag-bot',
    roomId: 'workshop',
    projectId: 'doc-rag-bot',
    x: 9.0,
    z: -8.4,
        label: 'Document RAG Chatbot',
    prompt: 'Document RAG Chatbot',
    explainLine: 'Local document ingestion with retrieval-augmented Q&A.',
    chapterId: '03',
    accentHex: '#5e7a72',
    yaw: 0,
  },
]

/**
 * Walking path: each room anchor, then a straight run to the next room's doorway
 * midpoint, then across and on to the next anchor. Doorway crossings are dead
 * straight so Jay never clips a jamb or wall.
 */
export const ARCH_WAYPOINTS: ArchWaypoint[] = [
  // Room 01 — Entrance
  { x: -2.2, z: 3.4, chapterIndex: 0 },
  { x: 0.2, z: -1.2, doorwayId: 'door-entrance-to-studio' },
  { x: 0.2, z: -3.6 },
  // Room 02 — Studio
  { x: -4.0, z: -3.6, chapterIndex: 1 },
  { x: 2.8, z: -3.8, doorwayId: 'door-studio-to-experience' },
  { x: 7.8, z: -3.8 },
  // Room 03 — Experience
  { x: 7.8, z: -3.6, chapterIndex: 2 },
  { x: 7.8, z: -6.2, doorwayId: 'door-experience-to-workshop' },
  { x: 5.2, z: -7.8 },
  // Room 04 — Workshop
  { x: 5.2, z: -7.8, chapterIndex: 3 },
  { x: 12.8, z: -7.8, doorwayId: 'door-workshop-to-lab' },
  { x: 17.3, z: -7.8 },
  // Room 05 — Lab
  { x: 17.3, z: -7.8, chapterIndex: 4 },
  { x: 17.3, z: -6.2, doorwayId: 'door-lab-to-courtyard' },
  { x: 17.3, z: -2.4 },
  // Room 06 — Courtyard
  { x: 17.3, z: -2.4, chapterIndex: 5 },
]

/**
 * Room containing a world position, or the nearest room centre when the point
 * is in a doorway or outside every footprint.
 */
export function getRoomAt(x: number, z: number): ArchRoomDef {
  const hit = ARCH_ROOMS.find(
    (room) =>
      x >= room.bounds.minX &&
      x <= room.bounds.maxX &&
      z >= room.bounds.minZ &&
      z <= room.bounds.maxZ,
  )
  if (hit) return hit
  let best = ARCH_ROOMS[0]!
  let bestDist = Infinity
  for (const room of ARCH_ROOMS) {
    const cx = (room.bounds.minX + room.bounds.maxX) / 2
    const cz = (room.bounds.minZ + room.bounds.maxZ) / 2
    const distance = Math.hypot(x - cx, z - cz)
    if (distance < bestDist) {
      bestDist = distance
      best = room
    }
  }
  return best
}

export function getRoomById(id: string): ArchRoomDef | undefined {
  return ARCH_ROOMS.find((room) => room.id === id)
}

export function getDoorwayById(id: string): ArchDoorwayDef | undefined {
  return ARCH_DOORWAYS.find((door) => door.id === id)
}

/** World centre of a doorway (handles both wall orientations). */
export function getDoorCenter(door: ArchDoorwayDef): { x: number; z: number } {
  if (door.axis === 'z') return { x: door.center, z: door.coord }
  return { x: door.coord, z: door.center }
}

/**
 * Shared wall span along the wall TANGENT.
 *
 * The shared wall is a plane; the opening runs along the other axis. An 'x' wall
 * (constant x) has its opening along z, and a 'z' wall (constant z) has its
 * opening along x. The returned span is the overlap of the two rooms on that
 * tangent axis, which is where the doorway opening must sit.
 */
export function getSharedWallSpan(
  axis: ArchAxis,
  wallCoord: number,
  roomA: ArchRoomDef,
  roomB: ArchRoomDef,
): { start: number; end: number } {
  const spanOf = (room: ArchRoomDef): readonly [number, number] =>
    axis === 'x' ? [room.bounds.minZ, room.bounds.maxZ] : [room.bounds.minX, room.bounds.maxX]
  const [aMin, aMax] = spanOf(roomA)
  const [bMin, bMax] = spanOf(roomB)
  return { start: Math.max(aMin, bMin), end: Math.min(aMax, bMax) }
}

/** True when the segment crosses the wall plane of `door` through its opening. */
export function crossesDoorway(a: ArchWaypoint, b: ArchWaypoint, door: ArchDoorwayDef): boolean {
  const along = door.axis === 'x' ? 'z' : 'x'
  const normal = door.axis === 'x' ? 'x' : 'z'
  // The segment must cross the wall plane (travel along the normal).
  if (Math.abs(a[normal] - b[normal]) > 0.01) return false
  const shared = getSharedWallSpan(door.axis, door.coord, getRoomById(door.from)!, getRoomById(door.to)!)
  if (door.coord < shared.start - 0.01 || door.coord > shared.end + 0.01) return false
  // It must stay inside the shared wall span and pass through the opening.
  if (Math.min(a[along], b[along]) > shared.start + 0.01 || Math.max(a[along], b[along]) < shared.end - 0.01) return false
  const center = getDoorCenter(door)
  const half = door.width / 2
  return Math.min(a[along], b[along]) <= center[along] + half + 0.01 && Math.max(a[along], b[along]) >= center[along] - half - 0.01
}

/**
 * Validation core. Accepts data so negative tests can feed it mutations while
 * `validateLayout()` keeps using the authoritative constants.
 */
export function validateLayoutData(
  rooms: ArchRoomDef[] = ARCH_ROOMS,
  doors: ArchDoorwayDef[] = ARCH_DOORWAYS,
  exhibits: ArchExhibitDef[] = ARCH_EXHIBITS,
  waypoints: ArchWaypoint[] = ARCH_WAYPOINTS,
): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  const eps = 0.01
  const tol = 0.05

  // 1. Six rooms, unique ids, chapter order matching the six-chapter journey.
  const expectedRoomIds = ['entrance', 'studio', 'experience', 'workshop', 'lab', 'courtyard']
  const roomIds = rooms.map((room) => room.id)
  if (roomIds.length !== expectedRoomIds.length) {
    issues.push({ code: 'ROOM_COUNT', message: `Expected ${expectedRoomIds.length} rooms, found ${roomIds.length}` })
  }
  expectedRoomIds.forEach((id, index) => {
    const room = rooms.find((entry) => entry.id === id)
    if (!room) {
      issues.push({ code: 'MISSING_ROOM', message: `Expected room ${id} is missing` })
      return
    }
    if (room.chapterIndex !== index) {
      issues.push({ code: 'ROOM_ORDER', message: `Room ${id} has chapterIndex ${room.chapterIndex}, expected ${index}` })
    }
  })
  for (let i = 0; i < roomIds.length; i++) {
    for (let j = i + 1; j < roomIds.length; j++) {
      if (roomIds[i] === roomIds[j]) issues.push({ code: 'DUPLICATE_ROOM', message: `Duplicate room id ${roomIds[i]}` })
    }
  }

  // 2. Five room connections. Doorways are looked up by id first so a mutated
  //    from/to still reports its real problem instead of reading as "missing".
  const expectedConnections: Array<[string, string]> = [
    ['entrance', 'studio'],
    ['studio', 'experience'],
    ['experience', 'workshop'],
    ['workshop', 'lab'],
    ['lab', 'courtyard'],
  ]
  expectedConnections.forEach(([from, to]) => {
    const prefix = `door-${from}-to-${to}`
    const door = doors.find((item) => item.id === prefix) ?? doors.find((item) => item.from === from && item.to === to)
    if (!door) {
      issues.push({ code: 'MISSING_DOORWAY', message: `Missing doorway ${prefix} (${from} -> ${to})` })
      return
    }
    if (door.id !== prefix) {
      issues.push({ code: 'DOORWAY_ID', message: `Doorway ${door.id} connects ${from} -> ${to} but should be named ${prefix}` })
    }
    if (door.from === door.to) {
      issues.push({ code: 'SELF_CONNECTION', message: `Door ${door.id} connects ${door.from} to itself` })
    }

    const fromRoom = rooms.find((entry) => entry.id === door.from)
    const toRoom = rooms.find((entry) => entry.id === door.to)
    if (!fromRoom || !toRoom) {
      issues.push({ code: 'MISSING_ROOM', message: `Door ${door.id} references an unknown room` })
      return
    }

    // 5. Doorway orientation and wall coordinate.
    const touches = (room: ArchRoomDef) =>
      door.axis === 'x'
        ? Math.abs(room.bounds.maxX - door.coord) < eps || Math.abs(room.bounds.minX - door.coord) < eps
        : Math.abs(room.bounds.maxZ - door.coord) < eps || Math.abs(room.bounds.minZ - door.coord) < eps
    if (!touches(fromRoom) || !touches(toRoom)) {
      issues.push({ code: 'WALL_MISMATCH', message: `Door ${door.id} at ${door.axis}=${door.coord} is not a shared wall between ${door.from} and ${door.to}` })
      return
    }

    // 6/7/8. Shared-wall consistency, centre position, and opening extent.
    const shared = getSharedWallSpan(door.axis, door.coord, fromRoom, toRoom)
    const half = door.width / 2
    const center = getDoorCenter(door)
    if (door.width < ARCH_CONSTANTS.doorMinWidth) {
      issues.push({ code: 'DOOR_TOO_NARROW', message: `Door ${door.id} width ${door.width}m is below the ${ARCH_CONSTANTS.doorMinWidth}m minimum` })
    }
    // The opening lies along the wall TANGENT, not on the wall coordinate.
    const tangent: 'x' | 'z' = door.axis === 'x' ? 'z' : 'x'
    if (center[tangent] - half < shared.start - eps || center[tangent] + half > shared.end + eps) {
      issues.push({
        code: 'DOOR_OUT_OF_BOUNDS',
        message: `Door ${door.id} ${tangent}=[${center[tangent] - half}, ${center[tangent] + half}] outside shared span [${shared.start}, ${shared.end}]`,
      })
    }
    const expectedX = door.axis === 'x' ? door.coord : door.center
    const expectedZ = door.axis === 'z' ? door.coord : door.center
    if (Math.abs(expectedX - door.x) > tol || Math.abs(expectedZ - door.z) > tol) {
      issues.push({ code: 'DOOR_CENTER_MISMATCH', message: `Door ${door.id} x/z (${door.x}, ${door.z}) disagrees with (${expectedX}, ${expectedZ})` })
    }

    // 9/10. Exactly one waypoint sits on the doorway centre and is tagged with it.
    const nearWaypoints = waypoints.filter((wp) => Math.hypot(wp.x - center.x, wp.z - center.z) <= tol)
    if (nearWaypoints.length !== 1 || nearWaypoints[0]!.doorwayId !== door.id) {
      issues.push({
        code: 'PATH_MISSES_DOOR',
        message: `Door ${door.id} expects one waypoint at its centre (${center.x}, ${center.z}) tagged ${door.id}, found ${nearWaypoints.length}`,
      })
    }
  })

  // 4/10. Every doorway tag resolves, and every chapter anchor matches its room.
  for (const wp of waypoints) {
    if (wp.doorwayId && !getDoorwayById(wp.doorwayId)) {
      issues.push({ code: 'UNKNOWN_DOORWAY_REF', message: `Waypoint (${wp.x}, ${wp.z}) references missing doorway ${wp.doorwayId}` })
    }
    if (typeof wp.chapterIndex === 'number') {
      const room = rooms[wp.chapterIndex]
      if (!room) {
        issues.push({ code: 'UNKNOWN_CHAPTER', message: `Waypoint (${wp.x}, ${wp.z}) references unknown chapter ${wp.chapterIndex}` })
      } else if (Math.hypot(room.anchor.x - wp.x, room.anchor.z - wp.z) > tol) {
        issues.push({ code: 'CHANNEL_ANCHOR_MISMATCH', message: `Waypoint ${wp.chapterIndex} (${wp.x}, ${wp.z}) is not the ${room.id} anchor (${room.anchor.x}, ${room.anchor.z})` })
      }
    }
  }

  // 11. Room bounds are finite, non-degenerate rectangles.
  for (const room of rooms) {
    if (!Number.isFinite(room.bounds.minX + room.bounds.maxX + room.bounds.minZ + room.bounds.maxZ)) {
      issues.push({ code: 'INVALID_ROOM_BOUNDS', message: `Room ${room.id} bounds are not finite` })
    } else if (!(room.bounds.minX < room.bounds.maxX && room.bounds.minZ < room.bounds.maxZ)) {
      issues.push({ code: 'INVALID_ROOM_BOUNDS', message: `Room ${room.id} has inverted or degenerate bounds` })
    }
  }

  // 12. Path continuity: each segment is either fully inside one room or crosses
  //     a shared wall plane through a doorway opening.
  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i]!
    const b = waypoints[i + 1]!
    const segMinX = Math.min(a.x, b.x)
    const segMaxX = Math.max(a.x, b.x)
    const segMinZ = Math.min(a.z, b.z)
    const segMaxZ = Math.max(a.z, b.z)

    const insideRoom = rooms.some(
      (room) =>
        segMinX >= room.bounds.minX - eps &&
        segMaxX <= room.bounds.maxX + eps &&
        segMinZ >= room.bounds.minZ - eps &&
        segMaxZ <= room.bounds.maxZ + eps,
    )
    if (insideRoom) continue

    const crossed = doors.some((door) => crossesDoorway(a, b, door))
    if (!crossed) {
      issues.push({ code: 'PATH_CROSSES_WALL', message: `Path segment ${i} (${a.x}, ${a.z}) -> (${b.x}, ${b.z}) crosses a wall without passing through a doorway` })
    }
  }

  // 13. Exhibits are inside their room, clear of the 0.3m wall margin.
  for (const exhibit of exhibits) {
    const room = rooms.find((entry) => entry.id === exhibit.roomId)
    if (!room) {
      issues.push({ code: 'MISSING_ROOM', message: `Exhibit ${exhibit.id} references unknown room ${exhibit.roomId}` })
      continue
    }
    if (exhibit.x <= room.bounds.minX + 0.3 || exhibit.x >= room.bounds.maxX - 0.3 || exhibit.z <= room.bounds.minZ + 0.3 || exhibit.z >= room.bounds.maxZ - 0.3) {
      issues.push({ code: 'EXHIBIT_OUT_OF_ROOM', message: `Exhibit ${exhibit.id} is too close to or outside the wall of ${room.id}` })
    }
  }

  // 14/15/16. Uniqueness, counts, and the corrected workshop-to-lab entry.
  if (doors.length !== 5) {
    issues.push({ code: 'DOORWAY_COUNT', message: `Expected 5 room connections, found ${doors.length}` })
  }
  if (exhibits.length !== 3) {
    issues.push({ code: 'EXHIBIT_COUNT', message: `Expected 3 exhibits, found ${exhibits.length}` })
  }
  for (const door of doors) {
    if (doors.filter((entry) => entry.id === door.id).length > 1) {
      issues.push({ code: 'DUPLICATE_DOORWAY', message: `Duplicate doorway id ${door.id}` })
    }
  }
  for (const exhibit of exhibits) {
    if (exhibits.filter((entry) => entry.id === exhibit.id).length > 1) {
      issues.push({ code: 'DUPLICATE_EXHIBIT', message: `Duplicate exhibit id ${exhibit.id}` })
    }
  }
  const workshopToLab = doors.find((door) => door.id === 'door-workshop-to-lab')
  if (!workshopToLab) {
    issues.push({ code: 'MISSING_WORKSHOP_TO_LAB', message: 'Migration snapshot requires door-workshop-to-lab' })
  } else if (workshopToLab.axis !== 'x' || workshopToLab.coord !== 12.8 || workshopToLab.center !== -7.8 || workshopToLab.width !== 2.4) {
    issues.push({
      code: 'WORKSHOP_TO_LAB_DRIFT',
      message: 'door-workshop-to-lab no longer matches the corrected 12.8 / -7.8 / 2.4 migration entry',
    })
  }

  return issues
}

/**
 * Development guard: returns the same issues as validateLayout() so callers can
 * surface architectural drift in a readable way.
 */
export function validateBuildingLayout(): ValidationIssue[] {
  return validateLayout()
}

export function validateLayout(): ValidationIssue[] {
  return validateLayoutData()
}
