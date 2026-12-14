import { curveSamples } from './bends.js';

export const WAYPOST_POLE = Object.freeze({ width: .12, depth: .12, height: 1.56 });
export const WAYPOST_BOARD = Object.freeze({ width: 1.36, height: .32, y: 1.48, forward: .07 });

function postOnPath(path, label, color, outward) {
  const samples = curveSamples(path.points, 12);
  const i = 4;
  const center = samples[i];
  const before = samples[i - 1], after = samples[i + 1];
  const dx = after[0] - before[0], dz = after[1] - before[1];
  const length = Math.hypot(dx, dz) || 1;
  // The outside normal points away from the road ribbon used to draw this same branch.
  const nx = (dz / length) * outward, nz = (-dx / length) * outward;
  const offset = path.width + WAYPOST_POLE.width / 2 + .40;
  const x = center[0] + nx * offset, z = center[1] + nz * offset;
  return {
    label, color,
    pole: { x, z, y: WAYPOST_POLE.height / 2, width: WAYPOST_POLE.width, depth: WAYPOST_POLE.depth, height: WAYPOST_POLE.height },
    board: { x, z: z + WAYPOST_BOARD.forward, y: WAYPOST_BOARD.y, width: WAYPOST_BOARD.width, height: WAYPOST_BOARD.height },
    blocker: { x, z, w: WAYPOST_POLE.width, d: WAYPOST_POLE.depth }
  };
}

/** Sign positions are derived from the exact branch geometry and width used by the path renderer. */
export function waypostLayout(paths, { leftLabel, rightLabel }) {
  const left = paths.find(path => path.id === 'branchL');
  const right = paths.find(path => path.id === 'branchR');
  if (!left || !right) throw new TypeError('Waypost layout needs both rendered branch paths.');
  return [
    postOnPath(left, leftLabel, '#455e4f', 1),
    postOnPath(right, rightLabel, '#4c625a', -1)
  ];
}
