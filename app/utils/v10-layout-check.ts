import { ARCH_ROOMS, ARCH_DOORWAYS, ARCH_EXHIBITS, ARCH_WAYPOINTS } from '../data/v10-layout';

const EPS = 0.01;

function getRoomById(id: string): (typeof ARCH_ROOMS)[number] | undefined {
  return ARCH_ROOMS.find((room) => room.id === id);
}

function getDoorCenter(door: (typeof ARCH_DOORWAYS)[number]): { x: number; z: number } {
  if (door.axis === 'z') {
    return { x: door.center, z: door.coord };
  }
  return { x: door.coord, z: door.center };
}

function validateLayout() {
  const issues: Array<{ code: string; message: string }> = [];

  for (const door of ARCH_DOORWAYS) {
    const fromRoom = getRoomById(door.from);
    const toRoom = getRoomById(door.to);
    if (!fromRoom) {
      issues.push({ code: 'MISSING_ROOM', message: `Door ${door.id} unknown from room ${door.from}` });
      continue;
    }
    if (!toRoom) {
      issues.push({ code: 'MISSING_ROOM', message: `Door ${door.id} unknown to room ${door.to}` });
      continue;
    }
    if (door.width < 1.8) {
      issues.push({ code: 'DOOR_TOO_NARROW', message: `Door ${door.id} width ${door.width}m < 1.8m` });
    }

    const half = door.width * 0.5;
    const doorCenter = getDoorCenter(door);

    if (door.axis === 'z') {
      const fromTouches =
        Math.abs(fromRoom.bounds.maxZ - door.coord) < EPS ||
        Math.abs(fromRoom.bounds.minZ - door.coord) < EPS;
      const toTouches =
        Math.abs(toRoom.bounds.maxZ - door.coord) < EPS ||
        Math.abs(toRoom.bounds.minZ - door.coord) < EPS;
      if (!fromTouches || !toTouches) {
        issues.push({ code: 'WALL_MISMATCH', message: `Door ${door.id} at z=${door.coord} is not shared by ${door.from} and ${door.to}` });
      }
      const sharedMinX = Math.max(fromRoom.bounds.minX, toRoom.bounds.minX);
      const sharedMaxX = Math.min(fromRoom.bounds.maxX, toRoom.bounds.maxX);
      if (sharedMaxX < sharedMinX + EPS) {
        issues.push({ code: 'WALL_MISMATCH', message: `Door ${door.id} from/to rooms (${door.from}, ${door.to}) do not share an x-span at shared z wall z=${door.coord}` });
      } else if (doorCenter.x - half < sharedMinX - EPS || doorCenter.x + half > sharedMaxX + EPS) {
        issues.push({ code: 'DOOR_OUT_OF_BOUNDS', message: `Door ${door.id} x=[${doorCenter.x - half}, ${doorCenter.x + half}] not within shared wall [${sharedMinX}, ${sharedMaxX}]` });
      }
    } else {
      const fromTouches =
        Math.abs(fromRoom.bounds.maxX - door.coord) < EPS ||
        Math.abs(fromRoom.bounds.minX - door.coord) < EPS;
      const toTouches =
        Math.abs(toRoom.bounds.maxX - door.coord) < EPS ||
        Math.abs(toRoom.bounds.minX - door.coord) < EPS;
      if (!fromTouches || !toTouches) {
        issues.push({ code: 'WALL_MISMATCH', message: `Door ${door.id} at x=${door.coord} is not shared by ${door.from} and ${door.to}` });
      }
      const sharedMinZ = Math.max(fromRoom.bounds.minZ, toRoom.bounds.minZ);
      const sharedMaxZ = Math.min(fromRoom.bounds.maxZ, toRoom.bounds.maxZ);
      if (sharedMaxZ < sharedMinZ + EPS) {
        issues.push({ code: 'WALL_MISMATCH', message: `Door ${door.id} from/to rooms (${door.from}, ${door.to}) do not share a z-span at shared x wall x=${door.coord}` });
      } else if (doorCenter.z - half < sharedMinZ - EPS || doorCenter.z + half > sharedMaxZ + EPS) {
        issues.push({ code: 'DOOR_OUT_OF_BOUNDS', message: `Door ${door.id} z=[${doorCenter.z - half}, ${doorCenter.z + half}] not within shared wall [${sharedMinZ}, ${sharedMaxZ}]` });
      }
    }

    const wp = ARCH_WAYPOINTS.find((item) => item.doorwayId === door.id);
    if (!wp || Math.hypot(wp.x - doorCenter.x, wp.z - doorCenter.z) > 0.05) {
      issues.push({ code: 'PATH_MISSES_DOOR', message: `Waypoint path does not pass through center of door ${door.id}` });
    }
  }

  for (const exhibit of ARCH_EXHIBITS) {
    const room = getRoomById(exhibit.roomId);
    if (!room) {
      issues.push({ code: 'MISSING_ROOM', message: `Exhibit ${exhibit.id} unknown room ${exhibit.roomId}` });
      continue;
    }
    if (
      exhibit.x <= room.bounds.minX + 0.3 ||
      exhibit.x >= room.bounds.maxX - 0.3 ||
      exhibit.z <= room.bounds.minZ + 0.3 ||
      exhibit.z >= room.bounds.maxZ - 0.3
    ) {
      issues.push({ code: 'EXHIBIT_OUT_OF_ROOM', message: `Exhibit ${exhibit.id} too close to or outside room ${room.id}` });
    }
  }

  for (let i = 0; i < ARCH_WAYPOINTS.length - 1; i++) {
    const a = ARCH_WAYPOINTS[i]!;
    const b = ARCH_WAYPOINTS[i + 1]!;
    const segMinX = Math.min(a.x, b.x);
    const segMaxX = Math.max(a.x, b.x);
    const segMinZ = Math.min(a.z, b.z);
    const segMaxZ = Math.max(a.z, b.z);

    let allowed = false;
    for (const room of ARCH_ROOMS) {
      const xInside = segMinX >= room.bounds.minX + EPS && segMaxX <= room.bounds.maxX - EPS;
      const zInside = segMinZ >= room.bounds.minZ + EPS && segMaxZ <= room.bounds.maxZ - EPS;
      if (xInside && zInside) {
        allowed = true;
        break;
      }
    }
    if (!allowed) {
      let doorHere = false;
      for (const d of ARCH_DOORWAYS) {
        const center = getDoorCenter(d);
        const halfX = d.axis === 'z' ? d.width * 0.5 : 0;
        const halfZ = d.axis === 'z' ? 0 : d.width * 0.5;
        if (
          center.x >= segMinX - halfX - EPS &&
          center.x <= segMaxX + halfX + EPS &&
          center.z >= segMinZ - halfZ - EPS &&
          center.z <= segMaxZ + halfZ + EPS
        ) {
          doorHere = true;
          break;
        }
      }
      if (!doorHere) {
        issues.push({ code: 'PATH_CROSSES_WALL', message: `Path segment ${i} does not stay inside a room or pass through a doorway` });
      }
    }
  }

  return issues;
}

const issues = validateLayout();
console.log('V10 LAYOUT VALIDATION: ' + (issues.length === 0 ? 'PASS' : issues.length + ' ISSUES'));
if (issues.length > 0) {
  issues.forEach((i) => console.log(i.code, i.message));
  process.exit(1);
}
process.exit(0);
