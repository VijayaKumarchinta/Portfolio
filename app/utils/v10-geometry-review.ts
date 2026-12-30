import { ARCH_ROOMS, ARCH_DOORWAYS } from '../data/v10-layout';

const ROOM_IDS = ['entrance', 'studio', 'experience', 'workshop', 'lab', 'courtyard'];

console.log('=== ROOM BOUNDS ===');
for (const id of ROOM_IDS) {
  const room = ARCH_ROOMS.find((r) => r.id === id);
  if (!room) {
    console.log(id, 'MISSING');
    continue;
  }
  console.log(
    id,
    'x[' + room.bounds.minX + ',' + room.bounds.maxX + ']',
    'z[' + room.bounds.minZ + ',' + room.bounds.maxZ + ']',
    'anchor(' + room.anchor.x + ',' + room.anchor.z + ')',
  );
}

console.log('');
console.log('=== DOORWAY CENTER SUMMARY ===');
for (const door of ARCH_DOORWAYS) {
  const fromRoom = ARCH_ROOMS.find((r) => r.id === door.from);
  const toRoom = ARCH_ROOMS.find((r) => r.id === door.to);
  const cx = door.axis === 'z' ? door.center : door.coord;
  const cz = door.axis === 'z' ? door.coord : door.center;
  console.log(
    door.id,
    'axis=' + door.axis,
    'coord=' + door.coord,
    'center=' + door.center,
    'width=' + door.width,
    '->',
    door.from + ' x[' + fromRoom!.bounds.minX + ',' + fromRoom!.bounds.maxX + '] z[' + fromRoom!.bounds.minZ + ',' + fromRoom!.bounds.maxZ + ']',
    '<-',
    door.to + ' x[' + toRoom!.bounds.minX + ',' + toRoom!.bounds.maxX + '] z[' + toRoom!.bounds.minZ + ',' + toRoom!.bounds.maxZ + ']',
    'center=(' + cx + ',' + cz + ')',
  );
}
