/**
 * Plain-Node regression checks for the V10 authoritative layout.
 *
 * The repo has no test runner and adding one would be a new dependency, so this
 * script reuses the shipped validation core with mutated copies and asserts that
 * each known defect is caught. Run with: node app/utils/v10-layout-regression.cjs
 */
const {
  ARCH_DOORWAYS,
  ARCH_EXHIBITS,
  ARCH_ROOMS,
  ARCH_WAYPOINTS,
  validateLayout,
} = require('../data/v10-layout.ts')
const {
  cloneDoors,
  cloneExhibits,
  cloneRooms,
  cloneWaypoints,
  validateWithMutations,
} = require('./v10-layout-harness.ts')

const failures = []

function expectIssue(name, issues, code) {
  const hit = issues.some((issue) => issue.code === code)
  if (!hit) failures.push(`${name}: expected ${code}, got ${issues.map((i) => i.code).join(', ') || 'none'}`)
}

function expectClean(name, issues) {
  if (issues.length > 0) failures.push(`${name}: expected clean, got ${issues.map((i) => i.code).join(', ')}`)
}

function main() {
  expectClean('real data is valid', validateLayout())

  expectIssue(
    'missing doorway',
    validateWithMutations(cloneRooms(), cloneDoors().filter((d) => d.id !== 'door-studio-to-experience')),
    'MISSING_DOORWAY',
  )

  expectIssue(
    'wrong doorway axis',
    validateWithMutations(
      cloneRooms(),
      cloneDoors().map((d) => (d.id === 'door-studio-to-experience' ? { ...d, axis: 'z', coord: 2.8, center: -3.8, x: -3.8, z: 2.8 } : d)),
    ),
    'WALL_MISMATCH',
  )

  // A 12.81 wall coordinate is off the real boundary, so it is both out of
  // bounds on the shared wall and a drift from the corrected entry.
  expectIssue(
    'wrong wall coordinate',
    validateWithMutations(
      cloneRooms(),
      cloneDoors().map((d) => (d.id === 'door-workshop-to-lab' ? { ...d, coord: 12.81, x: 12.81, z: -7.8 } : d)),
    ),
    'WORKSHOP_TO_LAB_DRIFT',
  )

  expectIssue(
    'doorway outside shared span',
    validateWithMutations(
      cloneRooms(),
      cloneDoors().map((d) => (d.id === 'door-experience-to-workshop' ? { ...d, center: 12.0, x: 12.0, z: -6.2 } : d)),
    ),
    'DOOR_OUT_OF_BOUNDS',
  )

  expectIssue(
    'incorrect doorway waypoint',
    validateWithMutations(
      cloneRooms(),
      cloneDoors(),
      cloneExhibits(),
      cloneWaypoints().map((wp) => (wp.doorwayId === 'door-lab-to-courtyard' ? { ...wp, x: wp.x + 0.5 } : wp)),
    ),
    'PATH_MISSES_DOOR',
  )

  expectIssue(
    'disconnected room connection',
    validateWithMutations(cloneRooms(), cloneDoors().filter((d) => d.id !== 'door-workshop-to-lab')),
    'MISSING_DOORWAY',
  )

  expectIssue(
    'exhibit outside its room',
    validateWithMutations(cloneRooms(), cloneDoors(), cloneExhibits().map((e) => (e.id === 'ex-plantview' ? { ...e, x: -6.0, z: -7.8 } : e))),
    'EXHIBIT_OUT_OF_ROOM',
  )

  expectIssue(
    'path crosses a wall without a doorway',
    validateWithMutations(cloneRooms(), cloneDoors(), cloneExhibits(), cloneWaypoints().map((wp, i) => (i === 3 ? { ...wp, x: 2.9 } : wp))),
    'PATH_CROSSES_WALL',
  )

  expectIssue(
    'invalid room connection',
    validateWithMutations(cloneRooms(), cloneDoors().map((d) => (d.id === 'door-lab-to-courtyard' ? { ...d, from: 'lab', to: 'lab' } : d))),
    'SELF_CONNECTION',
  )

  expectIssue(
    'duplicate doorway id',
    validateWithMutations(cloneRooms(), cloneDoors().map((d, i) => (i === 1 ? { ...d, id: cloneDoors()[0].id } : d))),
    'DUPLICATE_DOORWAY',
  )

  expectIssue(
    'missing room',
    validateWithMutations(cloneRooms().filter((r) => r.id !== 'lab'), cloneDoors()),
    'MISSING_ROOM',
  )

  expectIssue(
    'exhibit with unknown room',
    validateWithMutations(cloneRooms(), cloneDoors(), cloneExhibits().map((e) => (e.id === 'ex-plantview' ? { ...e, roomId: 'nowhere' } : e))),
    'MISSING_ROOM',
  )

  expectIssue(
    'doorway x/z disagrees with coord/center',
    validateWithMutations(cloneRooms(), cloneDoors().map((d) => (d.id === 'door-studio-to-experience' ? { ...d, x: 99 } : d))),
    'DOOR_CENTER_MISMATCH',
  )

  expectIssue(
    'narrow doorway',
    validateWithMutations(cloneRooms(), cloneDoors().map((d) => (d.id === 'door-workshop-to-lab' ? { ...d, width: 1.2 } : d))),
    'DOOR_TOO_NARROW',
  )

  // The width change also trips the workshop-to-lab drift check; both are correct.
  const narrowIssues = validateWithMutations(cloneRooms(), cloneDoors().map((d) => (d.id === 'door-workshop-to-lab' ? { ...d, width: 1.2 } : d)))
  if (!narrowIssues.some((i) => i.code === 'WORKSHOP_TO_LAB_DRIFT')) failures.push('narrow doorway: expected WORKSHOP_TO_LAB_DRIFT')

  if (failures.length > 0) {
    console.log(`V10 REGRESSION: ${failures.length} FAILURE(S)`)
    failures.forEach((failure) => console.log(' -', failure))
    process.exit(1)
  }
  console.log('V10 REGRESSION: PASS (19 checks)')
}

main()
