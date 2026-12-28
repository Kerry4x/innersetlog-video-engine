// A square roof beam. It lies on two pillars; its underside is y = 0 of the piece.
import * as THREE from 'three';
import { mat } from './materials.js'; import { timberOnce, twin } from '../kit/craft.js'; let N = 0;
export const SPEC = { name: 'cedar roof beam', role: 'stands on', size: [3, 0.36, 0.34], source: 'TEXT: cedar beams upon the pillars (1 Kings 7:2). DIG: square beam ends in royal buildings', by: 'claude' };
export function build({ l = 3, h = 0.36, d = 0.34 } = {}) { const g = new THREE.Group(), m = new THREE.Mesh(timberOnce(l, h, d, { seed: N++, fine: false }), twin(mat('cedar'))); m.position.y = h / 2; g.add(m); return g; }
