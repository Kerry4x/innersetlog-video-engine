import * as THREE from 'three';
import { metal, paint, woodMat } from './room_parts.js';

export function enamel(name, color, roughness, extra) {
  const material = paint(color, { roughness, ...extra });
  material.name = name;
  return material;
}

export function timber(name, color, roughness) {
  const material = woodMat(color, { roughness, bumpScale: 0.17 });
  material.name = name;
  return material;
}

export function hardware(name, color, roughness) {
  const material = metal(color, roughness);
  material.name = name;
  return material;
}

export function roundBar(group, points, radius, material) {
  const path = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)));
  const section = new THREE.Shape();
  section.absarc(0, 0, radius, 0, 2 * Math.PI);
  const geo = new THREE.ExtrudeGeometry(section, {
    extrudePath: path, steps: 22, curveSegments: 5, bevelEnabled: false,
  });
  const bar = new THREE.Mesh(geo, material);
  group.add(bar);
  return bar;
}
