import { ARCH_ROOMS, ARCH_DOORWAYS } from '../data/v10-layout';

const ROOM_ORDER = ['entrance', 'studio', 'experience', 'workshop', 'lab', 'courtyard'];

const roomById = (id: string) => ARCH_ROOMS.find((room) => room.id === id);

console.log('=== ROOM BOUNDS (canonical order) ===');
for (const id of ROOM_ORDER) {
  const room = roomById(id);
  if (!room) {
    console.log(id, 'MISSING');
    continue;
  }
  console.log(
    room.id,
    'x[' + room.bounds.minX + ',' + room.bounds.maxX + ']',
    'z[' + room.bounds.minZ + ',' + room.bounds.maxZ + ']',
    'anchor(' + room.anchor.x + ',' + room.anchor.z + ')',
  );
}

console.log('');
console.log('=== DOORWAY CENTER SUMMARY (from authoritative module) ===');
for (const door of ARCH_DOORWAYS) {
  const fromRoom = roomById(door.from);
  const toRoom = roomById(door.to);
  const cx = door.axis === 'z' ? door.center : door.coord;
  const cz = door.axis === 'z' ? door.coord : door.center;
  console.log(
    door.id,
    '| axis=' + door.axis,
    '| coord=' + door.coord,
    '| center=' + door.center,
    '| width=' + door.width,
    '| ->',
    door.from,
    '| <-',
    door.to,
    '| center=',
    '(' + cx + ',' + cz + ')',
    '| fromBounds',
    fromRoom
      ? 'x[' + fromRoom.bounds.minX + ',' + fromRoom.bounds.maxX + '] z[' + fromRoom.bounds.minZ + ',' + fromRoom.bounds.maxZ + ']'
      : 'MISSING',
    '| toBounds',
    toRoom
      ? 'x[' + toRoom.bounds.minX + ',' + toRoom.bounds.maxX + '] z[' + toRoom.bounds.minZ + ',' + toRoom.bounds.maxZ + ']'
      : 'MISSING',
  );
}
