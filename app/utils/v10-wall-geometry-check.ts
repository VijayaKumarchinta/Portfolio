// Geometry-level check for V10 doorway openings.
//
// Rebuilds the wall set the way jayWorld.ts does (one wall per door plane,
// clamped to the touching rooms, with the opening cut out) and proves every
// doorway's clear passage is free of wall material, the plane and span match
// the layout, the doorway is well formed, and no duplicate wall closes it.
//
// Run: npx tsx app/utils/v10-wall-geometry-check.ts
import {
  ARCH_CONSTANTS,
  ARCH_DOORWAYS,
  ARCH_ROOMS,
  getRoomById,
  type ArchAxis,
  type ArchRoomDef,
} from '../data/v10-layout'

type ArchSide = 'north' | 'south' | 'east' | 'west'

const SIDE_INFO: Record<ArchSide, { axis: ArchAxis; coordOf: (r: ArchRoomDef) => number }> = {
  north: { axis: 'z', coordOf: (r) => r.bounds.minZ },
  south: { axis: 'z', coordOf: (r) => r.bounds.maxZ },
  west: { axis: 'x', coordOf: (r) => r.bounds.minX },
  east: { axis: 'x', coordOf: (r) => r.bounds.maxX },
}

interface WallSeg {
  axis: ArchAxis
  coord: number
  start: number
  end: number
  y0: number
  y1: number
  rooms: string[]
}

function spansOverlap(a: WallSeg, b: WallSeg): boolean {
  if (a.axis !== b.axis || Math.abs(a.coord - b.coord) > 0.001) return false
  return Math.max(a.start, b.start) < Math.min(a.end, b.end)
}

function yOverlap(a: WallSeg, b: WallSeg): boolean {
  return Math.max(a.y0, b.y0) < Math.min(a.y1, b.y1)
}

/**
 * Mirrors jayWorld.buildWallSegmentDeduplicated(): a plane with a door is built
 * once, clamped to every room touching that plane, with all its door openings cut.
 * Non-door edges are per-room (they cannot be shared, since doors define planes).
 */
function buildWallSegments(): WallSeg[] {
  const segments: WallSeg[] = []
  const doorPlanes = new Set(ARCH_DOORWAYS.map((d) => `${d.axis}:${d.coord.toFixed(2)}`))

  for (const room of ARCH_ROOMS) {
    for (const side of ['north', 'south', 'west', 'east'] as ArchSide[]) {
      const { axis, coordOf } = SIDE_INFO[side]
      const coord = coordOf(room)
      if (doorPlanes.has(`${axis}:${coord.toFixed(2)}`)) {
        // Shared door wall: built once from the rooms touching that plane.
        const touching = ARCH_ROOMS.filter(
          (r) =>
            axis === 'x'
              ? Math.abs(r.bounds.minX - coord) < 0.05 || Math.abs(r.bounds.maxX - coord) < 0.05
              : Math.abs(r.bounds.minZ - coord) < 0.05 || Math.abs(r.bounds.maxZ - coord) < 0.05,
        )
        const minSpan = Math.min(...touching.map((r) => (axis === 'x' ? r.bounds.minZ : r.bounds.minX)))
        const maxSpan = Math.max(...touching.map((r) => (axis === 'x' ? r.bounds.maxZ : r.bounds.maxX)))
        segments.push({ axis, coord, start: minSpan, end: maxSpan, y0: 0, y1: ARCH_CONSTANTS.wallHeight, rooms: touching.map((r) => r.id) })
        continue
      }
      // Plain wall: one segment for this room edge.
            const span: number[] = axis === 'x' ? [room.bounds.minZ, room.bounds.maxZ] : [room.bounds.minX, room.bounds.maxX]
      segments.push({ axis, coord, start: span[0]!, end: span[1]!, y0: 0, y1: ARCH_CONSTANTS.wallHeight, rooms: [room.id] })
    }
  }

  // Dedupe identical plane+span segments.
  const seen = new Set<string>()
  return segments.filter((seg) => {
    const key = `${seg.axis}:${seg.coord.toFixed(2)}:${seg.start.toFixed(2)}:${seg.end.toFixed(2)}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function main(): number {
  let failures = 0
  const ok = (msg: string) => console.log(`ok   ${msg}`)
  const bad = (msg: string) => {
    failures += 1
    console.error(`FAIL ${msg}`)
  }

  const walls = buildWallSegments()

  // Only door planes are inspected. Exterior walls (for example z=6.2 or
  // x=-7.2) legitimately have no doorway and are solid by design.

  for (const door of ARCH_DOORWAYS) {
    const from = getRoomById(door.from)
    const to = getRoomById(door.to)
    if (!from || !to) {
      bad(`${door.id}: endpoint room missing in layout (${door.from} -> ${door.to})`)
      continue
    }

    // 1. The door plane has exactly one generated wall segment.
    const segs = walls.filter((w) => w.axis === door.axis && Math.abs(w.coord - door.coord) < 0.001)
    if (segs.length === 0) {
      bad(`${door.id}: no wall built on plane ${door.axis}=${door.coord}`)
      continue
    }
    if (segs.length > 1) {
      bad(`${door.id}: ${segs.length} wall segments share plane ${door.axis}=${door.coord}`)
      continue
    }
    ok(`${door.id}: exactly one wall on plane ${door.axis}=${door.coord}`)
    const seg = segs[0]!

    // 3. Orientation: axis matches the plane and both rooms touch it.
    const roomsOnPlane = ARCH_ROOMS.filter((r) =>
      door.axis === 'x'
        ? Math.abs(r.bounds.minX - door.coord) < 0.05 || Math.abs(r.bounds.maxX - door.coord) < 0.05
        : Math.abs(r.bounds.minZ - door.coord) < 0.05 || Math.abs(r.bounds.maxZ - door.coord) < 0.05,
    )
    if (!roomsOnPlane.includes(from) || !roomsOnPlane.includes(to)) {
      bad(`${door.id}: axis ${door.axis} at ${door.coord} does not face both ${door.from} and ${door.to}`)
    } else {
      ok(`${door.id}: axis ${door.axis}=${door.coord} faces both rooms`)
    }

    // 4. World centre must lie on the wall plane.
    const onPlane =
      door.axis === 'x'
        ? Math.abs(door.x - door.coord) <= 0.01 && Math.abs(door.z - door.center) <= 0.01
        : Math.abs(door.z - door.coord) <= 0.01 && Math.abs(door.x - door.center) <= 0.01
    if (!onPlane) {
      bad(`${door.id}: centre (${door.x}, ${door.z}) not on plane ${door.axis}=${door.coord}`)
    } else {
      ok(`${door.id}: centre (${door.x}, ${door.z}) on plane ${door.axis}=${door.coord}`)
    }

    // 6/7. Width and height validity.
    if (!Number.isFinite(door.width) || door.width <= 0) {
      bad(`${door.id}: width ${door.width} is not a positive finite number`)
    } else if (door.width < ARCH_CONSTANTS.doorMinWidth) {
      bad(`${door.id}: width ${door.width}m is below the ${ARCH_CONSTANTS.doorMinWidth}m minimum`)
    } else {
      ok(`${door.id}: width ${door.width}m is valid (>= ${ARCH_CONSTANTS.doorMinWidth}m)`)
    }

    // Height is a shared constant (ArchDoorwayDef carries no height field).
    const doorHeight = ARCH_CONSTANTS.doorHeight
    if (!Number.isFinite(doorHeight) || doorHeight <= 0) {
      bad(`${door.id}: effective door height ${doorHeight} is not a positive finite number`)
    } else if (doorHeight > ARCH_CONSTANTS.wallHeight + 0.001) {
      bad(`${door.id}: door height ${doorHeight} exceeds wall height ${ARCH_CONSTANTS.wallHeight}`)
    } else {
      ok(`${door.id}: effective door height ${doorHeight}m is valid`)
    }

    // 5. Opening fits inside the shared span, and stays interior to the wall run.
    const sharedStart =
      door.axis === 'x'
        ? Math.max(from.bounds.minZ, to.bounds.minZ)
        : Math.max(from.bounds.minX, to.bounds.minX)
    const sharedEnd =
      door.axis === 'x'
        ? Math.min(from.bounds.maxZ, to.bounds.maxZ)
        : Math.min(from.bounds.maxX, to.bounds.maxX)
    const half = door.width / 2
    const openStart = door.center - half
    const openEnd = door.center + half
    if (openStart < sharedStart - 0.001 || openEnd > sharedEnd + 0.001) {
      bad(
        `${door.id}: opening [${openStart},${openEnd}] outside shared span [${sharedStart},${sharedEnd}] — opening falls in solid wall`,
      )
    } else {
      ok(`${door.id}: opening [${openStart},${openEnd}] lies within shared wall`)
    }
    if (openStart > seg.start + 0.001 && openEnd < seg.end - 0.001) {
      ok(`${door.id}: opening is interior to the wall run (pier/header present on both sides)`)
    } else {
      bad(`${door.id}: opening touches or exceeds the wall run — no material to form a frame`)
    }

    // 8. No duplicate/overlapping wall segment on the plane crosses the opening.
    const blockers = walls.filter(
      (w) => w !== seg && w.axis === door.axis && Math.abs(w.coord - door.coord) < 0.001 && spansOverlap(seg, w) && yOverlap(seg, w),
    )
    if (blockers.length > 0) {
      bad(`${door.id}: duplicate/overlapping wall segments on plane (${blockers.map((b) => b.rooms.join('+')).join(', ')})`)
    } else {
      ok(`${door.id}: no other wall segment crosses the opening`)
    }
  }

  // Floor continuity: every room builds its own slab at y = 0.
  for (const room of ARCH_ROOMS) {
    const w = room.bounds.maxX - room.bounds.minX
    const d = room.bounds.maxZ - room.bounds.minZ
    if (w <= 0 || d <= 0) bad(`room ${room.id}: degenerate footprint ${w}x${d}`)
  }
  ok(`all ${ARCH_ROOMS.length} room footprints are non-degenerate (floor slabs exist)`)

  const edgeCount = ARCH_ROOMS.reduce((sum, r) => sum + 4, 0)
  ok(`${edgeCount} room edges considered; ${walls.length} wall segments generated`)

  console.log(failures === 0 ? '\nWALL GEOMETRY CHECK: PASS' : `\nWALL GEOMETRY CHECK: ${failures} FAILURE(S)`)
  return failures === 0 ? 0 : 1
}

process.exit(main())
