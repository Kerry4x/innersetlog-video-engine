import * as THREE from 'three';
import { mat } from './materials.js';

export const SPEC = {
  name: 'pinched clay oil lamp',
  role: 'stands on',
  size: [0.18, 0.076, 0.24],
  source: 'GUESS: a shallow clay lamp with a pinched wick spout.',
  by: 'codex',
};

export function build() {
  const lamp = new THREE.Group();
  const profile = [[0, 0], [0.045, 0], [0.063, 0.009], [0.081, 0.023], [0.087, 0.045],
    [0.083, 0.067], [0.075, 0.071], [0.070, 0.059], [0.069, 0.046], [0.053, 0.026], [0, 0.021]];
  const body = new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)), 48);
  const p = body.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const z = p.getZ(i);
    const theta = Math.atan2(p.getX(i), z);
    const spout = Math.exp(-42 * theta * theta) * Math.max(0, z) / 0.087;
    const upper = THREE.MathUtils.smoothstep(y, 0.02, 0.06);
    p.setXYZ(i, p.getX(i) * (1 - 0.24 * spout * upper), y - 0.017 * upper * spout, z + 0.051 * upper * spout - 0.021);
  }
  body.computeVertexNormals();
  lamp.add(new THREE.Mesh(body, mat('terracotta')));

  // Kerry: the fire has to come OUT of the pot. Oil stands in the bowl; the wick lies in the oil, leans on the inner side of the
  // spout and stands up above the rim; the flame sits on its burning end, over the bowl, never out in front of the spout.
  const oilSurface = new THREE.Mesh(new THREE.CircleGeometry(0.069, 40).rotateX(-Math.PI / 2),
    new THREE.MeshPhysicalMaterial({ color: '#5a3512', roughness: 0.12, clearcoat: 0.6 }));
  oilSurface.position.set(0, 0.048, -0.019);
  lamp.add(oilSurface);
  const path = new THREE.CatmullRomCurve3([[0, 0.044, -0.012], [0, 0.049, 0.012], [0, 0.056, 0.03], [0, 0.068, 0.037], [0, 0.084, 0.038]]
    .map(q => new THREE.Vector3(...q)));
  const linen = mat('rope').clone();
  linen.color.set('#c9b48c');
  lamp.add(new THREE.Mesh(new THREE.TubeGeometry(path, 30, 0.0055, 10), linen));
  const burnt = new THREE.Mesh(new THREE.CapsuleGeometry(0.0062, 0.007, 6, 12), mat('cedar_dark'));
  burnt.position.set(0, 0.0845, 0.038);
  lamp.add(burnt);
  lamp.userData.wick = new THREE.Vector3(0, 0.0835, 0.038); // the burning end: kit/fire.js puts the flame here
  return lamp;
}
