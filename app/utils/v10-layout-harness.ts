import {
  ARCH_DOORWAYS,
  ARCH_EXHIBITS,
  ARCH_ROOMS,
  ARCH_WAYPOINTS,
  validateLayoutData,
  type ArchDoorwayDef,
  type ArchExhibitDef,
  type ArchRoomDef,
  type ArchWaypoint,
} from '../data/v10-layout'

/**
 * Runs the authoritative validator against mutable copies of the layout data.
 *
 * `validateLayout()` reads the module constants directly, so negative tests need
 * a way to feed it altered data. This harness copies the constants and passes
 * them to the same validation core, which guarantees the checks tested here are
 * the shipped checks.
 */
export function validateWithMutations(
  rooms: ArchRoomDef[] = ARCH_ROOMS,
  doors: ArchDoorwayDef[] = ARCH_DOORWAYS,
  exhibits: ArchExhibitDef[] = ARCH_EXHIBITS,
  waypoints: ArchWaypoint[] = ARCH_WAYPOINTS,
) {
  return validateLayoutData(rooms, doors, exhibits, waypoints)
}

export function cloneRooms(): ArchRoomDef[] {
  return ARCH_ROOMS.map((room) => ({ ...room, bounds: { ...room.bounds } }))
}

export function cloneDoors(): ArchDoorwayDef[] {
  return ARCH_DOORWAYS.map((door) => ({ ...door }))
}

export function cloneExhibits(): ArchExhibitDef[] {
  return ARCH_EXHIBITS.map((exhibit) => ({ ...exhibit }))
}

export function cloneWaypoints(): ArchWaypoint[] {
  return ARCH_WAYPOINTS.map((wp) => ({ ...wp }))
}
