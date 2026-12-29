/**
 * Jay's walking path through the 3D world.
 *
 * Six stations sit on a gentle S-curve and match the six story chapters.
 * Progress 0 maps to station 0 and progress 1 maps to the last station.
 * The mapping is piecewise linear, so Jay stops exactly at a station whenever
 * the chapter progress reaches that station.
 */
export interface JayStation {
  x: number
  z: number
}

export const JAY_GROUND_Y = 0.09

export const JAY_STATIONS: JayStation[] = [
  { x: -13, z: 0.9 },
  { x: -7.8, z: -0.5 },
  { x: -2.6, z: 0.6 },
  { x: 2.6, z: -0.6 },
  { x: 7.8, z: 0.4 },
  { x: 13, z: 0.9 },
]

export interface JayPathSample {
  x: number
  z: number
  dirX: number
  dirZ: number
}

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

/** Returns the world position and unit direction at a scroll progress value (0..1). */
export function sampleJayPath(progress: number): JayPathSample {
  const clamped = clamp01(progress)
  const scaled = clamped * (JAY_STATIONS.length - 1)
  const index = Math.min(JAY_STATIONS.length - 2, Math.floor(scaled))
  const mix = scaled - index
  const a = JAY_STATIONS[index] ?? JAY_STATIONS[0]!
  const b = JAY_STATIONS[index + 1] ?? a
  const dx = b.x - a.x
  const dz = b.z - a.z
  const length = Math.hypot(dx, dz) || 1
  return {
    x: a.x + dx * mix,
    z: a.z + dz * mix,
    dirX: dx / length,
    dirZ: dz / length,
  }
}

export function stationForChapter(index: number): JayStation {
  return JAY_STATIONS[Math.min(JAY_STATIONS.length - 1, Math.max(0, index))] ?? JAY_STATIONS[0]!
}

/** Progress value of a chapter's station. */
export function progressForChapter(index: number): number {
  const last = Math.max(1, JAY_STATIONS.length - 1)
  return clamp01(index / last)
}

/** Approximate total path length in world units. */
export const JAY_PATH_LENGTH = JAY_STATIONS.reduce((total, station, index) => {
  const prev = JAY_STATIONS[index - 1]
  return prev ? total + Math.hypot(station.x - prev.x, station.z - prev.z) : 0
}, 0)
