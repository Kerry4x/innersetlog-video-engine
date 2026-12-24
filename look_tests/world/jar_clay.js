// The example piece: copy its shape. A storage jar standing on the ground.
import * as THREE from 'three';
import { mat } from './materials.js';
export const SPEC = { name: 'clay storage jar', role: 'stands on', size: [0.42, 0.62, 0.42], source: 'GUESS: general shape of an Iron Age storage jar, not copied from one find', by: 'claude' };
export function build({ h = 0.62 } = {}) {
  const g = new THREE.Group(), k = h / 0.62, m = mat('terracotta');
  const P = [[0, 0], [0.085, 0], [0.105, 0.012], [0.16, 0.12], [0.205, 0.26], [0.2, 0.38], [0.15, 0.48], [0.095, 0.53], [0.088, 0.57], [0.105, 0.6], [0.105, 0.62], [0.085, 0.62], [0.07, 0.59], [0.072, 0.54], [0, 0.5]].map(([x, y]) => new THREE.Vector2(x * k, y * k));
  const pts = new THREE.SplineCurve(P.slice(1, 11)).getPoints(50); g.add(new THREE.Mesh(new THREE.LatheGeometry([P[0], ...pts, ...P.slice(11)], 56), m));
  for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([[0.12, 0.5], [0.2, 0.515], [0.235, 0.45], [0.19, 0.38]].map(([x, y]) => new THREE.Vector3(x * s * k, y * k, 0))); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 24, 0.018 * k, 12), m)); } /* both ends run into the wall of the jar */
  return g; }
