import { ARCH_CONSTANTS, ARCH_ROOMS, ARCH_WAYPOINTS } from '~/data/jayArchitecture'

/**
 * Jay's physical walking path derived strictly from the architectural layout.
 *
 * Waypoints walk from room anchor -> straight perpendicular doorway approach ->
 * doorway center -> straight exit -> next room anchor. Corner segments are
 * subtly rounded while doorway crossings remain dead straight so Jay never clips
 * a wall or jamb.
 */
export interface JayStation {
  x: number
  z: number
}

export const JAY_GROUND_Y = ARCH_CONSTANTS.groundY

export const JAY_STATIONS: JayStation[] = ARCH_ROOMS.map((room) => ({
  x: room.anchor.x,
  z: room.anchor.z,
}))

export interface JayPathSample {
  x: number
  z: number
  dirX: number
  dirZ: number
  distance: number
}

interface Segment {
  ax: number
  az: number
  bx: number
  bz: number
  length: number
  startDist: number
  endDist: number
  dirX: number
  dirZ: number
}

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

const segments: Segment[] = []
let totalLength = 0
const chapterDistanceByIndex: number[] = new Array(ARCH_ROOMS.length).fill(0)
const doorwayDistanceById = new Map<string, number>()

for (let i = 0; i < ARCH_WAYPOINTS.length; i++) {
  const wp = ARCH_WAYPOINTS[i]!
  if (typeof wp.chapterIndex === 'number') {
    chapterDistanceByIndex[wp.chapterIndex] = totalLength
  }
  if (wp.doorwayId) {
    doorwayDistanceById.set(wp.doorwayId, totalLength)
  }
  if (i < ARCH_WAYPOINTS.length - 1) {
    const next = ARCH_WAYPOINTS[i + 1]!
    const dx = next.x - wp.x
    const dz = next.z - wp.z
    const len = Math.hypot(dx, dz)
    if (len > 0.0001) {
      segments.push({
        ax: wp.x,
        az: wp.z,
        bx: next.x,
        bz: next.z,
        length: len,
        startDist: totalLength,
        endDist: totalLength + len,
        dirX: dx / len,
        dirZ: dz / len,
      })
      totalLength += len
    }
  }
}

export const JAY_PATH_LENGTH = totalLength

function sampleAtDistance(distance: number): JayPathSample {
  const d = Math.max(0, Math.min(totalLength, distance))
  let seg = segments[0]!
  for (let i = 0; i < segments.length; i++) {
    const candidate = segments[i]!
    seg = candidate
    if (d <= candidate.endDist) break
  }
  const localT = seg.length > 0 ? (d - seg.startDist) / seg.length : 0
  const x = seg.ax + (seg.bx - seg.ax) * localT
  const z = seg.az + (seg.bz - seg.az) * localT

  // Blend tangent slightly near vertices for natural turning without leaving the corridor
  let dirX = seg.dirX
  let dirZ = seg.dirZ
  const smoothWindow = 0.75
  const segIndex = segments.indexOf(seg)
  if (d - seg.startDist < smoothWindow && segIndex > 0) {
    const prev = segments[segIndex - 1]!
    const blend = 0.5 + 0.5 * ((d - seg.startDist) / smoothWindow)
    dirX = prev.dirX * (1 - blend) + seg.dirX * blend
    dirZ = prev.dirZ * (1 - blend) + seg.dirZ * blend
  } else if (seg.endDist - d < smoothWindow && segIndex < segments.length - 1) {
    const next = segments[segIndex + 1]!
    const blend = 0.5 + 0.5 * ((seg.endDist - d) / smoothWindow)
    dirX = seg.dirX * blend + next.dirX * (1 - blend)
    dirZ = seg.dirZ * blend + next.dirZ * (1 - blend)
  }
  const dirLen = Math.hypot(dirX, dirZ) || 1

  return {
    x,
    z,
    dirX: dirX / dirLen,
    dirZ: dirZ / dirLen,
    distance: d,
  }
}

/**
 * Piecewise progress mapping so progress = chapterIndex / (N - 1) stops Jay
 * EXACTLY on each room's anchor while preserving linear walking distance inside
 * each room-to-room transition.
 */
function distanceForProgress(progress: number): number {
  const clamped = clamp01(progress)
  const last = Math.max(1, ARCH_ROOMS.length - 1)
  const scaled = clamped * last
  const index = Math.min(last - 1, Math.floor(scaled))
  const mix = scaled - index
  const d0 = chapterDistanceByIndex[index] ?? 0
  const d1 = chapterDistanceByIndex[index + 1] ?? totalLength
  return d0 + (d1 - d0) * mix
}

export function progressForDistance(distance: number): number {
  const d = Math.max(0, Math.min(totalLength, distance))
  const last = Math.max(1, ARCH_ROOMS.length - 1)
  for (let i = 0; i < last; i++) {
    const d0 = chapterDistanceByIndex[i] ?? 0
    const d1 = chapterDistanceByIndex[i + 1] ?? totalLength
    if (d <= d1 || i === last - 1) {
      const span = Math.max(0.0001, d1 - d0)
      return clamp01((i + (d - d0) / span) / last)
    }
  }
  return 1
}

/** Returns the world position and unit direction at a scroll progress value (0..1). */
export function sampleJayPath(progress: number): JayPathSample {
  return sampleAtDistance(distanceForProgress(progress))
}

export function stationForChapter(index: number): JayStation {
  const clamped = Math.min(JAY_STATIONS.length - 1, Math.max(0, index))
  return JAY_STATIONS[clamped] ?? JAY_STATIONS[0]!
}

/** Progress value (0..1) of a chapter's room anchor. */
export function progressForChapter(index: number): number {
  const last = Math.max(1, JAY_STATIONS.length - 1)
  return clamp01(index / last)
}

/** Progress value (0..1) when Jay stands directly inside a doorway opening. */
export function progressForDoorway(doorwayId: string): number | null {
  const dist = doorwayDistanceById.get(doorwayId)
  if (dist === undefined) return null
  return progressForDistance(dist)
}
