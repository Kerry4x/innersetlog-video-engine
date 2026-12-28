// A cedar pillar on a stone base with a volute (proto-Aeolic) capital. The building block of every royal hall.
import * as THREE from 'three';
import { mat } from './materials.js'; import { carved } from '../kit/stone.js'; import { shaft, twin, timberOnce } from '../kit/craft.js';
export const SPEC = { name: 'cedar pillar', role: 'stands on', size: [0.9, 4.2, 0.9], source: 'TEXT: cedar pillars and beams (1 Kings 7:2-3). DIG: volute capitals from royal buildings in Israel and Judah; they are stone finds, our joining them to cedar shafts is a GUESS', by: 'claude' };
const L = (p, m, seg = 48) => new THREE.Mesh(new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), seg), m);
export function build({ h = 4.2, r = 0.26, capital = true, gold = false } = {}) {
  const g = new THREE.Group(), st = mat('ashlar', { repeat: [1, 0.5] }), wd = mat('cedar', { repeat: [3, 2] }), capH = 0.62, top = h - 0.2;
  g.add(L([[0, 0], [r * 1.62, 0], [r * 1.68, 0.03], [r * 1.68, 0.14], [r * 1.6, 0.18], [r * 1.34, 0.2], [r * 1.42, 0.25], [r * 1.34, 0.31], [r * 1.05, 0.33], [0, 0.33]], st));
  const y0 = 0.32, y1 = top - (capital ? capH : 0) + 0.03; g.add(new THREE.Mesh(shaft(r, y0, y1), twin(wd)));
  for (const y of [y0 + 0.16, y1 - 0.12]) { const b = new THREE.Mesh(new THREE.TorusGeometry(r * (y > 1 ? 0.89 : 1.0), 0.028, 14, 56), mat(gold ? 'gold' : 'bronze')); b.rotation.x = Math.PI / 2; b.position.y = y; g.add(b); }
  if (capital) { const c = new THREE.Group(), m = gold ? mat('gold') : mat('ashlar'), D = r * 1.75; c.position.y = top - capH; g.add(c);
    const s = new THREE.Shape(), w0 = r * 0.92, w1 = r * 1.5; s.moveTo(-w0, 0); s.lineTo(w0, 0); s.bezierCurveTo(w0, capH * 0.35, w1 * 0.9, capH * 0.4, w1, capH - 0.09); s.lineTo(-w1, capH - 0.09); s.bezierCurveTo(-w1 * 0.9, capH * 0.4, -w0, capH * 0.35, -w0, 0);
    const e = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: D - 0.05, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.025, bevelSegments: 4, curveSegments: 20 }), m); e.position.z = -D / 2 + 0.025; c.add(e);
    for (const sx of [-1, 1]) { const vx = sx * w1 * 0.86, vy = capH * 0.6; const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, D + 0.05, 40), m); roll.rotation.x = Math.PI / 2; roll.position.set(vx, vy, 0); c.add(roll); /* the two scrolls */
      for (const sz of [-1, 1]) { const P = []; for (let i = 0; i <= 60; i++) { const t = i / 60, a = t * Math.PI * 3.2, q = 0.125 * (1 - t * 0.82); P.push(new THREE.Vector3(vx - sx * Math.cos(a) * q, vy + Math.sin(a) * q, sz * (D / 2 + 0.028))); } c.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 90, 0.0165, 10), m)); const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 20, 14), m); eye.position.set(vx, vy, sz * (D / 2 + 0.028)); c.add(eye); } }
    for (const sz of [-1, 1]) { const t = new THREE.Shape(); t.moveTo(-0.13, 0); t.lineTo(0.13, 0); t.lineTo(0, 0.24); t.closePath(); const q = new THREE.Mesh(new THREE.ExtrudeGeometry(t, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 }), m); q.position.set(0, 0.06, sz > 0 ? D / 2 - 0.012 : -D / 2 - 0.018); c.add(q); } /* the triangle between the scrolls */
    const ab = new THREE.Mesh(carved(w1 * 2.08, 0.1, D + 0.05, { bevel: 0.01, cuts: 0, chip: 0, tone: 0.4, even: 0.8 }), m); ab.position.y = capH - 0.05; c.add(ab); }
  const pad = new THREE.Mesh(timberOnce(r * 3.2, 0.2, r * 2.2), twin(wd)); pad.position.y = top + 0.1; g.add(pad); /* the block the beam lies on: its top is exactly h */
  return g; }
