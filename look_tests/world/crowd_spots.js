const space = 0.75;
const body = 0.28;
const opening = { x: 0, width: 2.8 };
const square = { minX: -4.5, maxX: 4.5, minZ: 5.3, maxZ: 16.2 };
const townWalls = [
  { minX: -4.5, maxX: -1.5, minZ: 0, maxZ: 3 },
  { minX: 1.5, maxX: 4.5, minZ: 0, maxZ: 3 },
  { minX: -20.5, maxX: -4.5, minZ: 0.96, maxZ: 2.04 },
  { minX: 4.5, maxX: 20.5, minZ: 0.96, maxZ: 2.04 },
];

function point(value) {
  if (Array.isArray(value)) return { x: value[0], z: value.length > 2 ? value[2] : value[1] };
  return { x: value.x, z: value.z };
}

function overlapsWall(x, z, wall) {
  const dx = Math.max(wall.minX - x, 0, x - wall.maxX);
  const dz = Math.max(wall.minZ - z, 0, z - wall.maxZ);
  return dx * dx + dz * dz < body * body;
}

// x/z are metres; yaw faces +z at zero. Group -1 is a single, and row zero
// is nearest the lens. speaker and camera accept {x,z} or [x,y,z].
export function spots(n, {
  seed = 1,
  speaker = [0, 0.16, 3.8],
  lane = opening,
  camera = [0.25, 3.6, 28],
  bounds = square,
  walls = townWalls,
} = {}) {
  if (!Number.isSafeInteger(n) || n < 0) throw new RangeError('Crowd size must be a non-negative integer.');
  if (n === 0) return [];
  const focus = point(speaker);
  const lens = point(camera.position || camera);
  if (![focus.x, focus.z, lens.x, lens.z, lane.x, lane.width,
    bounds.minX, bounds.maxX, bounds.minZ, bounds.maxZ].every(Number.isFinite) || lane.width < 0) {
    throw new TypeError('Crowd positions, bounds and lane must be finite.');
  }

  let state = (Number(seed) >>> 0) || 1;
  function random() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  }
  const clear = lane.width / 2 + body;
  const minZ = bounds.minZ + body;
  const maxZ = bounds.maxZ - body;
  const strips = [
    [bounds.minX + body, Math.min(bounds.maxX - body, lane.x - clear)],
    [Math.max(bounds.minX + body, lane.x + clear), bounds.maxX - body],
  ].filter(([a, b]) => b >= a);
  if (!strips.length || maxZ < minZ) throw new RangeError('No room beside the lane.');

  const singles = n < 3 ? n : Math.floor(n / 9);
  const grouped = n - singles;
  const groupCount = Math.ceil(grouped / 5);
  const sizes = Array(groupCount).fill(3);
  let remaining = grouped - 3 * groupCount;
  while (remaining > 0) {
    const room = sizes.map((size, i) => size < 6 ? i : -1).filter(i => i >= 0);
    sizes[room[Math.floor(random() * room.length)]]++;
    remaining--;
  }

  function fits(x, z, all) {
    return !walls.some(wall => overlapsWall(x, z, wall))
      && (x - focus.x) ** 2 + (z - focus.z) ** 2 >= space ** 2
      && !all.some(p => (x - p.x) ** 2 + (z - p.z) ** 2 < space ** 2);
  }

  function draw(a, b) {
    return a + random() * (b - a);
  }

  function placeGroup(size, group, occupied) {
    const side = group % strips.length;
    for (let trial = 0; trial < 100; trial++) {
      const [left, right] = strips[(side + Math.floor(trial / 40)) % strips.length];
      const centreX = draw(left, right);
      const block = Math.floor(group / strips.length);
      const depth = maxZ - minZ;
      const bands = Math.max(1, Math.ceil(sizes.length / strips.length));
      const centreZ = trial < 24
        ? minZ + (block + draw(0.20, 0.80)) * depth / bands
        : draw(minZ, maxZ);
      const placed = [];
      const neighbours = occupied.slice();
      for (let attempt = 0; attempt < 100 && placed.length < size; attempt++) {
        const x = draw(Math.max(left, centreX - 1.17), Math.min(right, centreX + 1.17));
        const z = draw(Math.max(minZ, centreZ - 1.37), Math.min(maxZ, centreZ + 1.37));
        if (!fits(x, z, neighbours)) continue;
        const entry = { x, z, group };
        placed.push(entry);
        neighbours.push(entry);
      }
      if (placed.length === size) return placed;
    }
    return [];
  }

  const crowd = [];
  for (let i = 0; i < sizes.length; i++) {
    const group = placeGroup(sizes[i], i, crowd);
    if (!group.length) throw new RangeError('Crowd groups cannot fit with this spacing and these walls.');
    crowd.push(...group);
  }
  for (let i = 0; i < singles; i++) {
    const candidates = [];
    for (let attempt = 0; attempt < 150; attempt++) {
      const [left, right] = strips[(i + attempt) % strips.length];
      const x = draw(left, right);
      const z = draw(minZ, maxZ);
      if (!fits(x, z, crowd)) continue;
      const gap = Math.min(2.6, ...crowd.map(p => Math.hypot(p.x - x, p.z - z)));
      candidates.push({ x, z, group: -1, score: Math.abs(gap - 1.20) });
    }
    if (!candidates.length) throw new RangeError('Crowd singles cannot fit with this spacing and these walls.');
    candidates.sort((a, b) => a.score - b.score);
    const { x, z } = candidates[0];
    crowd.push({ x, z, group: -1 });
  }

  const dx = focus.x - lens.x;
  const dz = focus.z - lens.z;
  const length = Math.hypot(dx, dz) || 1;
  const depth = p => ((p.x - lens.x) * dx + (p.z - lens.z) * dz) / length;
  const nearest = Math.min(...crowd.map(depth));
  return crowd.map(p => ({
    ...p,
    yaw: Math.atan2(focus.x - p.x, focus.z - p.z) + (random() - 0.5) * 0.30,
    row: Math.floor((depth(p) - nearest) / 1.2),
  }));
}
