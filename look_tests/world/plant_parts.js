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
