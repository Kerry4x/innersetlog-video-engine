import * as THREE from 'three';
import { turn } from './room_parts.js';
import { enamel, hardware, timber } from './kitchen_finish.js';

export const SPEC = {
  name: 'Brass reading lamp with a sewn linen shade', role: 'stands on', size: [0.44, 1.93, 0.44],
  source: 'GUESS: a single living-room light on the man’s right, over the free seat.', by: 'codex',
};

export function build() {
  const lamp = new THREE.Group();
  const brass = hardware('lamp brushed brass', '#9b7c52', 0.37);
  const wood = timber('lamp oak base', '#605341', 0.61);
  const cotton = enamel('lamp woven linen', '#dfc9a3', 0.88, {
    emissive: '#e6b06a', emissiveIntensity: 0.39, sheen: 0.34,
  });
  const seam = enamel('shade edge binding', '#c2a780', 0.77, {
    emissive: '#cc9152', emissiveIntensity: 0.20,
  });
  const diffuser = enamel('warm lamp diffuser', '#ffe7c0', 0.59, {
    emissive: '#ffc072', emissiveIntensity: 1.35,
  });
  turn(lamp, [[0, 0], [0.139, 0], [0.157, 0.008], [0.157, 0.026], [0.145, 0.036],
    [0, 0.036]], wood, 0, 0, 0, 36);
  turn(lamp, [[0, 0], [0.044, 0], [0.044, 0.025], [0.014, 0.037],
    [0.014, 1.456], [0.027, 1.456], [0.027, 1.503], [0, 1.503]], brass, 0, 0.034, 0, 32);
  turn(lamp, [[0.180, 0], [0.190, 0], [0.191, 0.010], [0.145, 0.261],
    [0.141, 0.266], [0.133, 0.266], [0.136, 0.257], [0.181, 0.008], [0.180, 0]],
    cotton, 0, 1.370, 0, 56);
  turn(lamp, [[0, 0], [0.177, 0], [0.180, 0.009], [0.175, 0.014], [0, 0.014]],
    diffuser, 0, 1.383, 0, 48);
  for (const [r, y] of [[0.188, 1.380], [0.142, 1.628]]) {
    const binding = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0047, 8, 48), seam);
    binding.rotation.x = -Math.PI / 2;
    binding.position.y = y;
    lamp.add(binding);
  }
  lamp.scale.setScalar(1.14);
  return lamp;
}
