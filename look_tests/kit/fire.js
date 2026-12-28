// kit/fire.js: THE flame for everything that burns (oil lamp, torch, brazier, campfire). Kerry, 27 December: "fire on a stick that never got fixed correctly so it looked like an actual fire on top of what it was supposed to be. The fix was just something flat that wasn't even in place."
// A flame is a solid body, bright inside and orange at the rim from EVERY side (the rim is found per pixel), it bends upward in waves, and its foot is on the thing that burns:
//   const f = flame({ h: 0.09 }); lamp.add(f); f.position.copy(lamp.userData.wick)          one flame on a wick
//   const t = torch(); wall.add(t)                                                          stick, bronze ring, burning cloth head, fire AROUND the head
//   fireTick(scene, seconds)   once per frame: every flame below that object moves, its light flickers with it. Same second = same picture.
import * as THREE from 'three'; import { mat } from '../world/materials.js';
const PROF = [[0.0, 0.0], [0.15, 0.025], [0.3, 0.085], [0.45, 0.17], [0.5, 0.25], [0.48, 0.33], [0.39, 0.47], [0.27, 0.62], [0.15, 0.78], [0.06, 0.91], [0, 1]];
let GEO = null; const geo = () => { if (GEO) return GEO; const c = new THREE.SplineCurve(PROF.map(p => new THREE.Vector2(...p))), P = c.getPoints(56).map(p => new THREE.Vector2(Math.max(0, p.x), p.y)); P[0].x = P[P.length - 1].x = 0; GEO = new THREE.LatheGeometry(P, 36); GEO.computeVertexNormals(); return GEO; };
const VS = `uniform float t, seed, wild; varying vec3 vN, vE; varying float vY;
  void main() { vec3 p = position; float y = p.y; vY = y; float k = y * y;
    float a = t * 6.3 + seed, b = t * 10.7 + seed * 1.7; float puff = 1.0 + 0.07 * sin( t * 8.1 + seed - y * 7.0 ) * smoothstep( 0.1, 0.6, y );
    vec2 bend = wild * k * vec2( 0.55 * sin( a - y * 4.6 ) + 0.3 * sin( b - y * 8.0 ), 0.45 * sin( a * 0.83 + 1.9 - y * 4.2 ) + 0.25 * sin( b * 0.9 + 0.6 - y * 7.4 ) );
    float tall = 1.0 + wild * ( 0.16 * sin( t * 4.7 + seed ) + 0.09 * sin( t * 12.1 + seed * 2.3 ) );
    p.xz = p.xz * puff + bend; p.y = y * mix( 1.0, tall, smoothstep( 0.1, 1.0, y ) );
    vec3 n = normal; n.y -= dot( normal.xz, bend ) * 1.2;
    vec4 e = modelViewMatrix * vec4( p, 1.0 ); vE = -e.xyz; vN = normalMatrix * n; gl_Position = projectionMatrix * e; }`;
const FS = `uniform float power, foot; varying vec3 vN, vE; varying float vY;
  void main() { float f = abs( dot( normalize( vN ), normalize( vE ) ) );
    vec3 rim = vec3( 1.0, 0.16, 0.012 ), body = vec3( 1.25, 0.46, 0.035 ), heart = vec3( 1.5, 1.02, 0.34 );
    float inn = smoothstep( 0.28, 0.72, f ), core = smoothstep( 0.66, 0.96, f ) * smoothstep( 0.78, 0.3, vY );
    vec3 c = mix( rim, body, inn ); c = mix( c, heart, core ); c = mix( c, rim, 0.55 * smoothstep( 0.62, 1.0, vY ) );
    c = mix( vec3( 0.55, 0.1, 0.02 ), c, smoothstep( -0.02, foot, vY ) ); /* darker where it leaves the wick */
    gl_FragColor = vec4( c * power, 1.0 ); }`;
/* one tongue; origin = the place it burns from, h = height, w = width */
export function tongue({ h = 0.09, w = h * 0.4, seed = 1, wild = 0.35, power = 1.15, foot = 0.13 } = {}) {
  const m = new THREE.Mesh(geo(), new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { t: { value: 0 }, seed: { value: seed * 2.399 }, wild: { value: wild }, power: { value: power }, foot: { value: foot } } }));
  m.scale.set(w, h, w); /* the size is in the object, not in the shader: the ambient-shadow pass draws every body with its own shader and saw a flame one metre tall (L128) */ m.name = 'flame'; m.castShadow = m.receiveShadow = false; m.frustumCulled = false; m.userData.noQC = true; m.userData.flame = true; return m; }
const lamp = (g, y, light) => { if (!light) return; const l = new THREE.PointLight(light.color || '#ffa24a', light.i, light.reach || 4, 1.8); l.position.y = y; l.userData.base = light.i; l.userData.flicker = light.seed || 1; g.add(l); };
/* a single flame on a wick */
export function flame({ h = 0.09, w, seed = 1, wild = 0.3, light = null } = {}) { const g = new THREE.Group(); g.name = 'flame on a wick'; g.add(tongue({ h, w: w || h * 0.4, seed, wild })); lamp(g, h * 0.6, light); return g; }
/* a bigger fire: tongues of different height leaning outward round a middle one */
export function blaze({ h = 0.34, r = 0.07, n = 5, seed = 1, wild = 0.42, light = null } = {}) { const g = new THREE.Group(); g.name = 'fire'; g.add(tongue({ h, w: r * 2.1, seed, wild, foot: 0.05 }));
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + seed, q = Math.abs(Math.sin(seed * 12.9 + i * 78.2)), m = tongue({ h: h * (0.42 + 0.26 * q), w: r * (1.05 + 0.3 * q), seed: seed + i * 1.31, wild: wild * 1.15, power: 1.0, foot: 0.05 }), o = new THREE.Group(); o.position.set(Math.sin(a) * r * 0.62, 0.0, Math.cos(a) * r * 0.62); o.rotation.set(Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2); o.add(m); g.add(o); }
  lamp(g, h * 0.5, light); return g; }
/* a stick with a burning head: origin at the lower end */
export function torch({ len = 0.62, seed = 1, h = 0.32, light = { i: 5 } } = {}) { const g = new THREE.Group(), L = (P, m) => { const o = new THREE.Mesh(new THREE.LatheGeometry(P.map(p => new THREE.Vector2(...p)), 40), m); o.castShadow = o.receiveShadow = true; g.add(o); return o; }, y = len; g.name = 'torch';
  L([[0, 0], [0.016, 0.002], [0.019, 0.012], [0.0175, len * 0.3], [0.021, len * 0.7], [0.027, len - 0.02], [0, len - 0.02]], mat('cedar'));
  L([[0.024, y - 0.055], [0.037, y - 0.055], [0.041, y - 0.045], [0.037, y - 0.03], [0.041, y - 0.016], [0.037, y - 0.006], [0.024, y - 0.006]], mat('bronze'));
  /* the head: cloth wound round the stick, soaked in oil, charred on top */ const n = 72, P = [[0, y - 0.008]]; for (let i = 0; i <= n; i++) { const u = i / n; P.push([0.053 * Math.pow(Math.sin(Math.PI * (0.16 + 0.78 * u)), 0.62) + 0.0032 * Math.abs(Math.sin(u * Math.PI * 5)), y - 0.008 + u * 0.115]); } P.push([0, y + 0.107]);
  const head = L(P, mat('rope').clone()); head.material.color.set('#4a2c1a'); head.material.roughness = 1;
  const b = blaze({ h, r: 0.068, n: 5, seed, light: light && { ...light, seed } }); b.position.y = y + 0.022; /* the fire sits round the upper half of the head, not above it */ g.add(b); g.userData.fire = b; return g; }
export function fireTick(root, t) { root.traverse(o => { if (o.userData.flame) o.material.uniforms.t.value = t; else if (o.isLight && o.userData.flicker) { const s = o.userData.flicker * 3.1; o.intensity = o.userData.base * (1 + 0.09 * Math.sin(t * 7.3 + s) + 0.06 * Math.sin(t * 13.7 + s * 2) + 0.04 * Math.sin(t * 23.1 + s)); } }); }
