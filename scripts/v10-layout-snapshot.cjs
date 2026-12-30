const MODULE = require('../app/data/v10-layout.ts');

const rooms = MODULE.ARCH_ROOMS;
const doors = MODULE.ARCH_DOORWAYS;
const exhibits = MODULE.ARCH_EXHIBITS;
const waypoints = MODULE.ARCH_WAYPOINTS;

const roomById = (id) => rooms.find((r) => r.id === id);
const doorCenter = (door) => (door.axis === 'z' ? { x: door.center, z: door.coord } : { x: door.coord, z: door.center });

console.log('V10_LAYOUT_SNAPSHOT start');

console.log('ROOMS');
for (const room of rooms) {
  console.log(
    'ROOM',
    room.id,
    'bounds',
    room.bounds.minX,
    room.bounds.maxX,
    room.bounds.minZ,
    room.bounds.maxZ,
    'anchor',
    room.anchor.x,
    room.anchor.z,
  );
}

console.log('DOORS');
for (const door of doors) {
  const from = roomById(door.from);
  const to = roomById(door.to);
  const center = doorCenter(door);
  console.log(
    'DOOR',
    door.id,
    door.from,
    '->',
    door.to,
    'axis',
    door.axis,
    'coord',
    door.coord,
    'center',
    door.center,
    'width',
    door.width,
    'center',
    center.x,
    center.z,
    'from-bounds',
    from.bounds.minX,
    from.bounds.maxX,
    from.bounds.minZ,
    from.bounds.maxZ,
    'to-bounds',
    to.bounds.minX,
    to.bounds.maxX,
    to.bounds.minZ,
    to.bounds.maxZ,
  );
}

console.log('EXHIBITS');
for (const item of exhibits) {
  console.log('EXHIBIT', item.id, item.roomId, item.x, item.z);
}

console.log('WAYPOINTS');
for (const wp of waypoints) {
  const chapter = wp.chapterIndex == null ? 'null' : wp.chapterIndex;
  const door = wp.doorwayId == null ? 'null' : wp.doorwayId;
  console.log('WP', wp.x, wp.z, chapter, door);
}

console.log('V10_LAYOUT_SNAPSHOT end');

const workshop = roomById('workshop');
const lab = roomById('lab');
if (!workshop || !lab) {
  console.error('MISSING workshop or lab room');
  process.exit(1);
}

const sharedXMin = Math.max(workshop.bounds.minX, lab.bounds.minX);
const sharedXMax = Math.min(workshop.bounds.maxX, lab.bounds.maxX);
if (sharedXMax < sharedXMin) {
  console.error('WORKSHOP_LAB_NO_SHARED_X');
  process.exit(1);
}

const door = doors.find((d) => d.id === 'door-workshop-to-lab');
if (!door) {
  console.error('MISSING door-workshop-to-lab');
  process.exit(1);
}

if (door.axis !== 'x' || Math.abs(door.coord - 12.8) > 0.01) {
  console.error('DOOR_WORKSHOP_TO_LAB_WRONG_WALL');
  process.exit(1);
}

const expectedCenter = doorCenter(door);
const half = door.width * 0.5;
const sharedZMin = Math.max(workshop.bounds.minZ, lab.bounds.minZ);
const sharedZMax = Math.min(workshop.bounds.maxZ, lab.bounds.maxZ);
if (sharedZMax < sharedZMin) {
  console.error('WORKSHOP_LAB_NO_SHARED_Z');
  process.exit(1);
}
if (expectedCenter.z - half < sharedZMin - 0.01 || expectedCenter.z + half > sharedZMax + 0.01) {
  console.error('DOOR_WORKSHOP_TO_LAB_OUT_OF_SHARED_Z');
  process.exit(1);
}

const wp = waypoints.find((w) => w.doorwayId === 'door-workshop-to-lab');
if (!wp || Math.hypot(wp.x - expectedCenter.x, wp.z - expectedCenter.z) > 0.05) {
  console.error('WORKSHOP_TO_LAB_WAYPOINT_MISS');
  process.exit(1);
}

console.log('WORKSHOP_TO_LAB_CHECK_OK');
process.exit(0);
