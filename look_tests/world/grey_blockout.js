import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Neutral value groups keep the blockout focused on scale and silhouette.
export function grey(value, name) {
  return new THREE.MeshStandardMaterial({ color: new THREE.Color().setScalar(value),
    roughness: 0.92, name });
}

export function block(group, size, position, material, radius = 0.025) {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(...size, 2, radius), material);
  mesh.position.set(...position);
  group.add(mesh);
  return mesh;
}

export function lathe(group, profile, position, material) {
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)), 36), material);
  mesh.position.set(...position);
  group.add(mesh);
  return mesh;
}

export function cord(group, points, radius, material, steps = 26) {
  const profile = new THREE.Shape();
  profile.absarc(0, 0, radius, 0, 2 * Math.PI);
  const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(profile, { extrudePath: path,
    steps, curveSegments: 5, bevelEnabled: false }), material);
  group.add(mesh);
  return mesh;
}
