import * as THREE from 'three';
import { THINGS } from '../kit/hold.js';
import { mat } from './materials.js';

export const SPEC = {
  name: 'The elders’ answer with its red wax seal',
  role: 'stands on',
  size: [0.28, 0.068, 0.068],
  source: 'TEXT: the elders’ answer to Rehoboam (1 Kings 12:7). GUESS: the rolled and sealed prop used in the film.',
  by: 'codex',
};

export function build() {
  const answer = new THREE.Group();
  // Use the same prop as the hall. Tip the seal toward both review cameras.
  const scroll = THINGS.scroll();
  const parchment = scroll.children[0].material;
  const wax = scroll.children.find(part => part.geometry.type === 'TorusGeometry').material;
  for (const part of scroll.children) {
    if (part.material === wax) {
      part.material = mat('crimson');
    } else if (part.material === parchment) {
      part.material = mat('linen');
    } else {
      part.material = mat('ochre');
      // Seat the roller tips in the parchment so they read as one object in a side view.
      part.geometry.computeBoundingBox();
      part.position.y += part.geometry.boundingBox.min.y < 0 ? 0.009 : -0.009;
    }
  }
  scroll.rotation.set(-0.83, 0, -Math.PI / 2);
  scroll.position.x = -0.135;
  answer.add(scroll);
  scroll.updateMatrixWorld(true);
  for (const part of [...scroll.children]) {
    part.geometry.applyMatrix4(part.matrixWorld);
    part.position.set(0, 0, 0);
    part.rotation.set(0, 0, 0);
    part.scale.setScalar(1);
    answer.add(part);
  }
  answer.remove(scroll);
  const bottom = new THREE.Box3().setFromObject(answer).min.y;
  for (const part of answer.children) part.position.y = -bottom;
  answer.userData.anchor = { grip: [0, -bottom, 0], axis: [1, 0, 0] };
  return answer;
}
