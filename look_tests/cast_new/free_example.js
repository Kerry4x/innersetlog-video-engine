// Smallest possible free design: nothing from our body builder, only the clay. It shows the format, not a style.
export const WHO = ['blob'];
export function build(who, { THREE, clay, M }) {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(); root.add(body); body.add(head); head.position.y = 1.15;
  const b = M(new THREE.SphereGeometry(0.42, 48, 32), clay('#7a6a8c'), body); b.scale.set(1, 1.35, 0.85); b.position.y = 0.58;
  const h = M(new THREE.SphereGeometry(0.24, 48, 32), clay('#c08a5e'), head); h.scale.y = 1.3; h.position.y = 0.2;
  const eyes = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(0.09 * s, 0.26, 0.2); head.add(g); M(new THREE.SphereGeometry(0.055, 32, 24), clay('#f6f1e6', { bumpScale: 0 }), g); const p = M(new THREE.SphereGeometry(0.02, 20, 16), clay('#111111', { bumpScale: 0 }), g); p.position.z = 0.046; return p; });
  return { root, head, body, setFace({ look = [0, 0] }) { eyes.forEach(p => { p.position.x = look[0] * 0.025; p.position.y = look[1] * 0.025; }); }, setHead({ nod = 0, turn = 0 }) { head.rotation.set(nod, turn, 0); } };
}
