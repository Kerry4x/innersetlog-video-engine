// A square roof beam. It lies on two pillars; its underside is y = 0 of the piece.
import * as THREE from 'three';
import { mat } from './materials.js';
export const SPEC = { name: 'cedar roof beam', role: 'stands on', size: [3, 0.36, 0.34], source: 'TEXT: cedar beams upon the pillars (1 Kings 7:2). DIG: square beam ends in royal buildings', by: 'claude' };
export function build({ l = 3, h = 0.36, d = 0.34 } = {}) { const r = 0.02, s = new THREE.Shape(), a = d / 2 - r, b = h - 2 * r; s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(a, b); s.lineTo(-a, b); s.closePath(); const G = new THREE.ExtrudeGeometry(s, { depth: l - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 3 }); G.translate(0, r, -l / 2 + r); G.rotateY(Math.PI / 2); const g = new THREE.Group(); g.add(new THREE.Mesh(G, mat('cedar', { repeat: [2, 2] }))); return g; }
