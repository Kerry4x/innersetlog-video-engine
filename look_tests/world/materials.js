// The one place colours and surfaces come from (owner: Claude). mat('cedar') gives a matte clay material; the same name is the same material everywhere, so light and look stay consistent.
import * as THREE from 'three';
import { clay } from '../kit/claychar.js';
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const seeded = (seed = 1) => rng(Math.max(1, Math.floor(seed * 7919) % 2147483646)); /* repeatable chance: const r = seeded(3); r() */
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const tex = (c, rx, ry, colour) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); if (colour) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
/* soft unevenness, so a big flat face is never one dead colour */
const mottle = (seed, lo, hi, n = 90) => cv(512, 512, (g, w, h) => { const r = rng(seed); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, q = 40 + r() * 110, v = Math.round(lo + (hi - lo) * r()); for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { const G = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, q); G.addColorStop(0, `rgba(${v},${v},${v},.35)`); G.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = G; g.fillRect(x + dx - q, y + dy - q, q * 2, q * 2); } } });
const grain = seed => cv(256, 1024, (g, w, h) => { const r = rng(seed); g.fillStyle = '#999'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = r() * w, v = 110 + r() * 90 | 0; g.strokeStyle = `rgba(${v},${v},${v},.5)`; g.lineWidth = 1 + r() * 4; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + r() * 16 - 8, h * .3, x + r() * 16 - 8, h * .7, x, h); g.stroke(); } });
const DEF = {
  limestone: ['#d8c39a', 0.85, 'stone'], limestone_dark: ['#a98d66', 0.88, 'stone'], ashlar: ['#e4d3ae', 0.72, 'stone'], fieldstone: ['#a3896a', 0.92, 'stone'], plaster: ['#dcc7a0', 0.9, 'stone'], mudbrick: ['#b48a5e', 0.95, 'stone'],
  earth: ['#b8935f', 0.97, 'stone'], earth_dark: ['#8a6a44', 0.97, 'stone'], hill_near: ['#8f8a55', 0.97, 'stone'], hill_far: ['#a7a37e', 0.97, 'stone'],
  cedar: ['#7a3f22', 0.6, 'wood'], cedar_dark: ['#4e2816', 0.62, 'wood'], olive_wood: ['#7d6243', 0.7, 'wood'], bark: ['#6b5a45', 0.92, 'wood'], horse_bay: ['#8f704e', 0.72, 'plain'], horse_dark: ['#332419', 0.75, 'plain'],
  gold: ['#d6a640', 0.34, 'metal'], bronze: ['#a9783a', 0.42, 'metal'], iron: ['#4c4844', 0.55, 'metal'], ivory: ['#efe3c6', 0.45, 'plain'],
  terracotta: ['#b5623a', 0.8, 'plain'], terracotta_pale: ['#cf9a6c', 0.82, 'plain'], goat_hair: ['#3a2c24', 0.98, 'cloth'], wool_cream: ['#e6d8ba', 0.95, 'cloth'], linen: ['#efe6d2', 0.92, 'cloth'],
  royal_purple: ['#5b3591', 0.85, 'cloth'], crimson: ['#8b2c3a', 0.88, 'cloth'], indigo: ['#2f4570', 0.88, 'cloth'], ochre: ['#c28a35', 0.9, 'cloth'], rope: ['#a88c5c', 0.95, 'cloth'], leaf_olive: ['#7c8a58', 0.8, 'plain'], leaf_dark: ['#4f6238', 0.8, 'plain'], water: ['#4f7f86', 0.2, 'plain'],
};
/* GRIT (Kerry, 2 January: "texture of our gate wall, bench and dirt floor might be too soft"): stone and earth get a real surface, pits, grains and chisel unevenness, computed from the place in the world, so it is equally fine on every stone, however its picture lies on it. It fades out in the distance, where it would only shimmer. On with ?grit=1 until Kerry has decided */
const GRIT = typeof location !== 'undefined' && +(new URLSearchParams(location.search).get('grit') || 0);
/* ?grit=3: the floor from the photo (LOCKED by Kerry, 2 January), wall and benches CALM ("something that looks good without popping out too much. Having like a bunch of cracks and holes is overdoing it ... combine the computed and image method"): from the photo only its broad soft unevenness (taken from a small version of the picture, in which the cracks no longer exist), from the computed one only a very fine grain, no pores. ?calm=1 is the strength */
const CALM = typeof location !== 'undefined' ? +(new URLSearchParams(location.search).get('calm') || 1) : 1;
function calm(m) { m.onBeforeCompile = sh => { sh.uniforms.gC = { value: PHOTO[0][0] }; sh.uniforms.gH = { value: PHOTO[0][1] };
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGP;').replace('#include <begin_vertex>', `#include <begin_vertex>
    { vec4 gp = vec4(transformed, 1.0);
    #ifdef USE_INSTANCING
      gp = instanceMatrix * gp;
    #endif
    vGP = (modelMatrix * gp).xyz; }`);
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
    varying vec3 vGP; uniform sampler2D gC, gH; float gDx, gDy, gFade;
    float gh(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
    float gn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(gh(i), gh(i + vec3(1,0,0)), f.x), mix(gh(i + vec3(0,1,0)), gh(i + vec3(1,1,0)), f.x), f.y), mix(mix(gh(i + vec3(0,0,1)), gh(i + vec3(1,0,1)), f.x), mix(gh(i + vec3(0,1,1)), gh(i + vec3(1,1,1)), f.x), f.y), f.z); }
    vec3 gW() { vec3 n = abs(normalize(cross(dFdx(vGP), dFdy(vGP)))); n = pow(n, vec3(6.)); return n / (n.x + n.y + n.z); }
    vec3 gTri(sampler2D t, vec3 p, vec3 w, float l) { return textureLod(t, p.zy, l).rgb * w.x + textureLod(t, p.xz, l).rgb * w.y + textureLod(t, p.xy, l).rgb * w.z; }
    float gSum(vec3 p, vec3 w) { return gTri(gH, p * .7, w, 4.6).r * 1. + (gn(p * 105.) * .6 + gn(p.zxy * 190.) * .4) * .035; }`)
   .replace('#include <map_fragment>', `#include <map_fragment>
    { vec3 w = gW(); gFade = 1. - smoothstep(.004, .02, length(fwidth(vGP))); float s0 = gSum(vGP, w); gDx = gSum(vGP + dFdx(vGP), w) - s0; gDy = gSum(vGP + dFdy(vGP), w) - s0;
      float l = dot(gTri(gC, vGP * .7, w, 3.6), vec3(.3, .59, .11)) / 0.4221, g = gn(vGP * 105.) * .6 + gn(vGP.zxy * 190.) * .4; diffuseColor.rgb *= mix(1., clamp(l, .7, 1.25), .55 * QSTR) * (1. + (g - .5) * .13 * gFade * QSTR); }`)
   .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), R1 = cross(sy, normal), R2 = cross(normal, sx); float d = dot(sx, R1) * faceDirection; vec3 gr = sign(d) * (gDx * R1 + gDy * R2) * .022 * QSTR; normal = normalize(mix(normal, normalize(abs(d) * normal - gr), gFade)); }`).replace(/QSTR/g, CALM.toFixed(2)); };
  m.customProgramCacheKey = () => 'calm' + CALM; }
/* ?grit=2: THE IMAGE METHOD (Kerry, 2 January: "Where an image is placed over something to make it look like its actually there. Video games do it"). A photo of real sandstone and of trodden earth is projected from three sides onto the shape (so no seams and no stretching), its height picture makes the relief. Our own colour stays; the photo gives light and dark. Poly Haven, CC0, assets/tex */
const PHOTO = GRIT >= 2 ? await (async () => { const L = new THREE.TextureLoader(), g = async (n, c) => { const t = await L.loadAsync('./assets/tex/' + n + '.jpg'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; if (c) t.colorSpace = THREE.SRGBColorSpace; return t; }; const [a, b, c, d] = await Promise.all([g('sandstone_cracks_col', 1), g('sandstone_cracks_high'), g('dirt_floor_col', 1), g('dirt_floor_high')]); return [[a, b], [c, d]]; })() : null;
function photo(m, soil) { m.onBeforeCompile = sh => { sh.uniforms.gC = { value: PHOTO[soil][0] }; sh.uniforms.gH = { value: PHOTO[soil][1] };
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGP;').replace('#include <begin_vertex>', `#include <begin_vertex>
    { vec4 gp = vec4(transformed, 1.0);
    #ifdef USE_INSTANCING
      gp = instanceMatrix * gp;
    #endif
    vGP = (modelMatrix * gp).xyz; }`);
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
    varying vec3 vGP; uniform sampler2D gC, gH; float gTone, gFade, gDx, gDy; vec3 gW() { vec3 n = abs(normalize(cross(dFdx(vGP), dFdy(vGP)))); n = pow(n, vec3(6.)); return n / (n.x + n.y + n.z); }
    vec3 gTri(sampler2D t, vec3 p, vec3 w) { return texture2D(t, p.zy).rgb * w.x + texture2D(t, p.xz).rgb * w.y + texture2D(t, p.xy).rgb * w.z; }`)
   .replace('#include <map_fragment>', `${soil ? `#ifdef USE_MAP
      diffuseColor *= texture2D(map, vGP.xz * .21);
    #endif` : '#include <map_fragment>'}
    { vec3 w = gW(), q = vGP * ${soil ? '.62' : '.9'}; gFade = 1. - smoothstep(.01, .05, length(fwidth(vGP))); vec3 c = gTri(gC, q, w); gTone = gTri(gH, q, w).r; gDx = gTri(gH, q + dFdx(q), w).r - gTone; gDy = gTri(gH, q + dFdy(q), w).r - gTone /* its own sample for every pixel: the difference of neighbours comes in blocks of 2 x 2 */; float l = dot(c, vec3(.3, .59, .11)) / ${soil ? '0.3099' : '0.4221'}; diffuseColor.rgb *= mix(1., clamp(l, .45, 1.5), ${soil ? '.62' : '.6'} /* half way: as rough as the photo it did not go with the smooth people */); }`)
   .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), R1 = cross(sy, normal), R2 = cross(normal, sx); float d = dot(sx, R1) * faceDirection; vec3 gr = sign(d) * (gDx * R1 + gDy * R2) * ${soil ? '.024' : '.022'}; normal = normalize(mix(normal, normalize(abs(d) * normal - gr), gFade)); }`); };
  m.customProgramCacheKey = () => 'photo' + soil; }
function grit(m, soil) { const before = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { if (before) before.call(m, sh, r);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGP;').replace('#include <begin_vertex>', `#include <begin_vertex>
    { vec4 gp = vec4(transformed, 1.0);
    #ifdef USE_INSTANCING
      gp = instanceMatrix * gp;
    #endif
    vGP = (modelMatrix * gp).xyz; }`);
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
    varying vec3 vGP; float gTone, gFade;
    float gh(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
    float gn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(gh(i), gh(i + vec3(1,0,0)), f.x), mix(gh(i + vec3(0,1,0)), gh(i + vec3(1,1,0)), f.x), f.y), mix(mix(gh(i + vec3(0,0,1)), gh(i + vec3(1,0,1)), f.x), mix(gh(i + vec3(0,1,1)), gh(i + vec3(1,1,1)), f.x), f.y), f.z); }
    float gHeight(vec3 p) { vec3 w = p + .035 * vec3(gn(p * 17.), gn(p * 17. + 7.), gn(p * 17. + 13.)); float big = gn(w * 11.) * .5 + gn(w.zxy * 24.) * .34, fine = gn(p.yzx * 95.) * .2 + gn(p * 210.) * .12;
      vec3 c = w.xzy * 34., ci = floor(c); float pit = 0.; for (int k = 0; k < 8; k++) { vec3 o = ci + vec3(k & 1, (k >> 1) & 1, (k >> 2) & 1) - step(fract(c), vec3(.5)); float r = gh(o + 3.); if (r > ${soil ? '.975' : '.9'}) { vec3 q = o + .5 + .3 * (vec3(gh(o), gh(o + 11.), gh(o + 23.)) - .5); pit = max(pit, 1. - smoothstep(.12, .2 + .28 * gh(o + 31.), length(c - q))); } } /* few round pores, no squares */
      return big * ${soil ? '.45' : '.9'} + fine * ${soil ? '1.7' : '1.25'} ${soil ? '+ pit * .35' : '- pit * .5'}; }`)
   .replace('#include <map_fragment>', `${soil ? `#ifdef USE_MAP
      diffuseColor *= texture2D(map, vGP.xz * .21); /* from the place, not from the piece: two slabs of paving met with a line (Kerry circled it) */
    #endif` : '#include <map_fragment>'}
    gFade = 1. - smoothstep(.006, .03, length(fwidth(vGP))); { float h = gHeight(vGP); gTone = h; diffuseColor.rgb *= mix(1., clamp(.80 + .46 * h, .62, 1.16), .${soil ? '55' : '62'} * mix(.45, 1., gFade)); }`)
   .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), R1 = cross(sy, normal), R2 = cross(normal, sx); float d = dot(sx, R1) * faceDirection; float hx = dFdx(gTone), hy = dFdy(gTone); vec3 gr = sign(d) * (hx * R1 + hy * R2) * ${soil ? '.006' : '.0085'}; normal = normalize(mix(normal, normalize(abs(d) * normal - gr), gFade)); }`); };
  m.customProgramCacheKey = () => 'grit' + soil; }
export const NAMES = Object.keys(DEF); const cache = {}; let M1, G1;
export function mat(name, { repeat = [1, 1], side, trodden = false /* paving and dust: grains, hardly a pore */ } = {}) {
  const d = DEF[name]; if (!d) throw new Error(`world/materials.js has no "${name}". Use one of: ${NAMES.join(', ')}`);
  const k = name + repeat + side + trodden; if (cache[k]) return cache[k]; const [c, rough, kind] = d; M1 ||= mottle(5, 150, 225); G1 ||= grain(9);
  const o = { roughness: rough }; if (side === 'double') o.side = THREE.DoubleSide;
  if (kind === 'metal') Object.assign(o, { metalness: 0.55, sheen: 0 });
  if (kind === 'stone') Object.assign(o, { map: tex(M1, ...repeat, true), bumpScale: 0.6 });
  if (kind === 'wood') Object.assign(o, { bumpMap: tex(G1, ...repeat), bumpScale: 1.6 });
  if (kind === 'cloth') Object.assign(o, { sheen: 0.25, sheenRoughness: 0.8 });
  const m = clay(c, o).clone(); m.name = name; if (kind === 'stone' && GRIT) (GRIT === 1 ? grit : GRIT === 3 && !(trodden || name.startsWith('earth')) ? calm : photo)(m, trodden || name.startsWith('earth') ? 1 : 0); return cache[k] = m; }
