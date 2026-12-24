import * as THREE from 'three';

const up = new THREE.Vector3(0, 1, 0);

export function stem(group, from, to, base, tip, material) {
  const direction = to.clone().sub(from);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(tip, base, direction.length(), 8), material);
  mesh.quaternion.setFromUnitVectors(up, direction.normalize());
  mesh.position.copy(from).lerp(to, 0.5);
  if (from.y === 0) {
    mesh.geometry.applyQuaternion(mesh.quaternion);
    mesh.quaternion.identity();
    mesh.geometry.computeBoundingBox();
    mesh.position.y = -mesh.geometry.boundingBox.min.y;
  }
  group.add(mesh);
}

export function lobedLeaf(lobes, size) {
  const geometry = new THREE.SphereGeometry(1, 14, 7);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const angle = Math.atan2(x, z);
    const lobe = 1 + 0.21 * Math.cos(lobes * angle);
    const vein = 0.032 * Math.exp(-12 * x * x);
    p.setXYZ(i, x * lobe * size, size * (p.getY(i) * 0.095 + vein + 0.12 * z * z), z * lobe * size);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function woodyLimb(group, points, radii, material, phase, { segments = 16, sides = 16 } = {}) {
  const path = new THREE.CatmullRomCurve3(points);
  const frames = path.computeFrenetFrames(segments);
  const positions = [];
  const uv = [];
  const indices = [];
  for (let row = 0; row <= segments; row++) {
    const t = row / segments;
    const r = t * (radii.length - 1);
    const a = Math.floor(r);
    const thickness = THREE.MathUtils.lerp(radii[a], radii[Math.min(a + 1, radii.length - 1)], r - a);
    const center = path.getPointAt(t);
    for (let col = 0; col < sides; col++) {
      const angle = col * 2 * Math.PI / sides;
      const ridge = 1 + 0.13 * Math.sin(angle * 4 + phase + t * 2) + 0.045 * Math.cos(angle * 7);
      const radial = frames.normals[row].clone().multiplyScalar(Math.cos(angle))
        .addScaledVector(frames.binormals[row], Math.sin(angle));
      const point = center.clone().addScaledVector(radial, thickness * ridge);
      positions.push(point.x, Math.max(0, point.y), point.z);
      uv.push(col / sides, t);
      if (row < segments) {
        const v = row * sides + col;
        const next = row * sides + (col + 1) % sides;
        indices.push(v, next, v + sides, next, next + sides, v + sides);
      }
    }
  }
  const cap = positions.length / 3;
  positions.push(...points[0].toArray(), ...points.at(-1).toArray());
  uv.push(0.5, 0, 0.5, 1);
  for (let col = 0; col < sides; col++) {
    const next = (col + 1) % sides;
    const end = segments * sides;
    indices.push(cap, next, col, cap + 1, end + col, end + next);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  group.add(new THREE.Mesh(geometry, material));
}

export function clayLeaf(lobes, span) {
  const geometry = new THREE.SphereGeometry(1, 26, 10);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const angle = Math.atan2(x, z);
    const outline = 0.89 + 0.12 * Math.cos(lobes * angle);
    const blade = 0.74 + 0.13 * z;
    const vein = Math.exp(-31 * x * x) * Math.max(0, y) * 0.005;
    const arch = span * (0.14 * z * z + 0.085 * x * z);
    p.setXYZ(i, span * x * outline * blade, y * 0.008 + vein + arch, span * z * outline);
  }
  geometry.computeVertexNormals();
  return geometry;
}
