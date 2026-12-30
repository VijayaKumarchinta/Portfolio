/** @internal
 * Portfolio V10 authoritative layout model.
 *
 * Coordinate system:
 *   +Y = up, floor slab top y = 0
 *   +Z = south / front / approach side
 *   -Z = north / back
 *   -X = west, +X = east
 *
 * This file is the single source of truth for rooms, doorways, exhibits,
 * waypoints, helpers, and layout validation.
 */

export const ARCH_ROOMS: Room[] = [
  {
    id: 'entrance',
    shortLabel: '01 · Entrance',
    chapterIndex: 0,
    bounds: { minX: -7.2, maxX: 2.8, minZ: -1.2, maxZ: 6.2 },
    accent: '#a96a3f',
    anchor: { x: -2.2, z: 3.4 },
  },
  {
    id: 'studio',
    shortLabel: '02 · Studio',
    chapterIndex: 1,
    bounds: { minX: -7.2, maxX: 2.8, minZ: -6.2, maxZ: -1.2 },
    accent: '#6f7d6c',
    anchor: { x: -4.0, z: -3.6 },
  },
  {
    id: 'experience',
    shortLabel: '03 · Experience',
    chapterIndex: 2,
    bounds: { minX: 2.8, maxX: 12.8, minZ: -6.2, maxZ: -1.2 },
    accent: '#b88346',
    anchor: { x: 7.8, z: -3.6 },
  },
  {
    id: 'workshop',
    shortLabel: '04 · Workshop',
    chapterIndex: 3,
    bounds: { minX: 2.8, maxX: 12.8, minZ: -10.2, maxZ: -6.2 },
    accent: '#a96a3f',
    anchor: { x: 5.2, z: -7.8 },
  },
  {
    id: 'lab',
    shortLabel: '05 · Lab',
    chapterIndex: 4,
    bounds: { minX: 12.8, maxX: 22.8, minZ: -10.2, maxZ: -6.2 },
    accent: '#5e7a72',
    anchor: { x: 17.3, z: -7.8 },
  },
  {
    id: 'courtyard',
    shortLabel: '06 · Courtyard',
    chapterIndex: 5,
    bounds: { minX: 12.8, maxX: 22.8, minZ: -6.2, maxZ: 2.8 },
    accent: '#6f7d6c',
    anchor: { x: 17.3, z: -2.4 },
  },
]

export const ARCH_DOORWAYS: Doorway[] = [
  {
    id: 'door-entrance-to-studio',
    from: 'entrance',
    to: 'studio',
    axis: 'z',
    coord: -1.2,
    center: 0.2,
    width: 2.4,
  },
  {
    id: 'door-studio-to-experience',
    from: 'studio',
    to: 'experience',
    axis: 'x',
    coord: 2.8,
    center: -3.8,
    width: 2.4,
  },
  {
    id: 'door-experience-to-workshop',
    from: 'experience',
    to: 'workshop',
    axis: 'z',
    coord: -6.2,
    center: 7.8,
    width: 2.4,
  },
  {
    id: 'door-workshop-to-lab',
    from: 'workshop',
    to: 'lab',
    axis: 'x',
    coord: 12.8,
    center: -7.8,
    width: 2.4,
  },
  {
    id: 'door-lab-to-courtyard',
    from: 'lab',
    to: 'courtyard',
    axis: 'z',
    coord: -6.2,
    center: 17.3,
    width: 2.8,
  },
]

export const ARCH_EXHIBITS: Exhibit[] = [
  {
    id: 'ex-machine-sensor-api',
    roomId: 'experience',
    projectId: 'machine-sensor-api',
    x: 9.0,
    z: -3.6,
  },
  {
    id: 'ex-plantview',
    roomId: 'workshop',
    projectId: 'plantview',
    x: 5.2,
    z: -7.8,
  },
  {
    id: 'ex-doc-rag-bot',
    roomId: 'workshop',
    projectId: 'doc-rag-bot',
    x: 9.0,
    z: -8.4,
  },
]

export const ARCH_WAYPOINTS: Waypoint[] = [
  { x: -2.2, z: 3.4, chapterIndex: 0 },
  { x: 0.2, z: -1.2, doorwayId: 'door-entrance-to-studio' },
  { x: -4.0, z: -3.6, chapterIndex: 1 },
  { x: 2.8, z: -3.8, doorwayId: 'door-studio-to-experience' },
  { x: 7.8, z: -3.6, chapterIndex: 2 },
  { x: 7.8, z: -6.2, doorwayId: 'door-experience-to-workshop' },
  { x: 5.2, z: -7.8, chapterIndex: 3 },
  { x: 12.8, z: -7.8, doorwayId: 'door-workshop-to-lab' },
  { x: 17.3, z: -7.8, chapterIndex: 4 },
  { x: 17.3, z: -6.2, doorwayId: 'door-lab-to-courtyard' },
  { x: 17.3, z: -2.4, chapterIndex: 5 },
]

export type Room = {
  id: string
  shortLabel: string
  chapterIndex: number
  bounds: Bounds
  accent: string
  anchor: { x: number; z: number }
}

export type Bounds = { minX: number; maxX: number; minZ: number; maxZ: number }

export type Doorway = {
  id: string
  from: string
  to: string
  axis: 'x' | 'z'
  coord: number
  center: number
  width: number
}

export type Exhibit = {
  id: string
  roomId: string
  projectId: string
  x: number
  z: number
}

export type Waypoint = {
  x: number
  z: number
  chapterIndex?: number
  doorwayId?: string
}

export function getRoomById(id: string): Room | undefined {
  return ARCH_ROOMS.find((room) => room.id === id)
}

export function getDoorwayById(id: string): Doorway | undefined {
  return ARCH_DOORWAYS.find((door) => door.id === id)
}

export function getDoorCenter(door: Doorway): { x: number; z: number } {
  if (door.axis === 'z') {
    return { x: door.center, z: door.coord }
  }
  return { x: door.coord, z: door.center }
}

export function validateLayout(): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  const eps = 0.01

  for (const door of ARCH_DOORWAYS) {
    const fromRoom = getRoomById(door.from)
    const toRoom = getRoomById(door.to)
    if (!fromRoom) {
      issues.push({ code: 'MISSING_ROOM', message: `Door ${door.id} unknown from room ${door.from}` })
      continue
    }
    if (!toRoom) {
      issues.push({ code: 'MISSING_ROOM', message: `Door ${door.id} unknown to room ${door.to}` })
      continue
    }
    if (door.width < 1.8) {
      issues.push({ code: 'DOOR_TOO_NARROW', message: `Door ${door.id} width ${door.width}m < 1.8m` })
    }

    const half = door.width * 0.5
    const doorCenter = getDoorCenter(door)

    if (door.axis === 'z') {
      const fromTouches =
        Math.abs(fromRoom.bounds.maxZ - door.coord) < eps ||
        Math.abs(fromRoom.bounds.minZ - door.coord) < eps
      const toTouches =
        Math.abs(toRoom.bounds.maxZ - door.coord) < eps ||
        Math.abs(toRoom.bounds.minZ - door.coord) < eps
      if (!fromTouches || !toTouches) {
        issues.push({ code: 'WALL_MISMATCH', message: `Door ${door.id} at z=${door.coord} is not shared by ${door.from} and ${door.to}` })
      }
      const sharedMinX = Math.max(fromRoom.bounds.minX, toRoom.bounds.minX)
      const sharedMaxX = Math.min(fromRoom.bounds.maxX, toRoom.bounds.maxX)
      if (sharedMaxX < sharedMinX + eps) {
        issues.push({ code: 'WALL_MISMATCH', message: `Door ${door.id} from/to rooms (${door.from}, ${door.to}) do not share an x-span at shared z wall z=${door.coord}` })
      } else if (doorCenter.x - half < sharedMinX - eps || doorCenter.x + half > sharedMaxX + eps) {
        issues.push({ code: 'DOOR_OUT_OF_BOUNDS', message: `Door ${door.id} x=[${doorCenter.x - half}, ${doorCenter.x + half}] not within shared wall [${sharedMinX}, ${sharedMaxX}]` })
      }
    } else {
      const fromTouches =
        Math.abs(fromRoom.bounds.maxX - door.coord) < eps ||
        Math.abs(fromRoom.bounds.minX - door.coord) < eps
      const toTouches =
        Math.abs(toRoom.bounds.maxX - door.coord) < eps ||
        Math.abs(toRoom.bounds.minX - door.coord) < eps
      if (!fromTouches || !toTouches) {
        issues.push({ code: 'WALL_MISMATCH', message: `Door ${door.id} at x=${door.coord} is not shared by ${door.from} and ${door.to}` })
      }
      const sharedMinZ = Math.max(fromRoom.bounds.minZ, toRoom.bounds.minZ)
      const sharedMaxZ = Math.min(fromRoom.bounds.maxZ, toRoom.bounds.maxZ)
      if (sharedMaxZ < sharedMinZ + eps) {
        issues.push({ code: 'WALL_MISMATCH', message: `Door ${door.id} from/to rooms (${door.from}, ${door.to}) do not share a z-span at shared x wall x=${door.coord}` })
      } else if (doorCenter.z - half < sharedMinZ - eps || doorCenter.z + half > sharedMaxZ + eps) {
        issues.push({ code: 'DOOR_OUT_OF_BOUNDS', message: `Door ${door.id} z=[${doorCenter.z - half}, ${doorCenter.z + half}] not within shared wall [${sharedMinZ}, ${sharedMaxZ}]` })
      }
    }

    const wp = ARCH_WAYPOINTS.find((item) => item.doorwayId === door.id)
    if (!wp || Math.hypot(wp.x - doorCenter.x, wp.z - doorCenter.z) > 0.05) {
      issues.push({ code: 'PATH_MISSES_DOOR', message: `Waypoint path does not pass through center of door ${door.id}` })
    }
  }

  for (const exhibit of ARCH_EXHIBITS) {
    const room = getRoomById(exhibit.roomId)
    if (!room) {
      issues.push({ code: 'MISSING_ROOM', message: `Exhibit ${exhibit.id} unknown room ${exhibit.roomId}` })
      continue
    }
    if (
      exhibit.x <= room.bounds.minX + 0.3 ||
      exhibit.x >= room.bounds.maxX - 0.3 ||
      exhibit.z <= room.bounds.minZ + 0.3 ||
      exhibit.z >= room.bounds.maxZ - 0.3
    ) {
      issues.push({ code: 'EXHIBIT_OUT_OF_ROOM', message: `Exhibit ${exhibit.id} too close to or outside room ${room.id}` })
    }
  }

  for (let i = 0; i < ARCH_WAYPOINTS.length - 1; i++) {
    const a = ARCH_WAYPOINTS[i]!
    const b = ARCH_WAYPOINTS[i + 1]!
    const segMinX = Math.min(a.x, b.x)
    const segMaxX = Math.max(a.x, b.x)
    const segMinZ = Math.min(a.z, b.z)
    const segMaxZ = Math.max(a.z, b.z)

    let allowed = false
    for (const room of ARCH_ROOMS) {
      const xInside = segMinX >= room.bounds.minX + eps && segMaxX <= room.bounds.maxX - eps
      const zInside = segMinZ >= room.bounds.minZ + eps && segMaxZ <= room.bounds.maxZ - eps
      if (xInside && zInside) {
        allowed = true
        break
      }
    }
    if (!allowed) {
      let doorHere = false
      for (const d of ARCH_DOORWAYS) {
        const center = getDoorCenter(d)
        const halfX = d.axis === 'z' ? d.width * 0.5 : 0
        const halfZ = d.axis === 'z' ? 0 : d.width * 0.5
        if (
          center.x >= segMinX - halfX - eps &&
          center.x <= segMaxX + halfX + eps &&
          center.z >= segMinZ - halfZ - eps &&
          center.z <= segMaxZ + halfZ + eps
        ) {
          doorHere = true
          break
        }
      }
      if (!doorHere) {
        issues.push({ code: 'PATH_CROSSES_WALL', message: `Path segment ${i} does not stay inside a room or pass through a doorway` })
      }
    }
  }

  return issues
}

export type ValidationIssue = {
  code: string
  message: string
}
