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
export const NAMES = Object.keys(DEF); const cache = {}; let M1, G1;
export function mat(name, { repeat = [1, 1], side } = {}) {
  const d = DEF[name]; if (!d) throw new Error(`world/materials.js has no "${name}". Use one of: ${NAMES.join(', ')}`);
  const k = name + repeat + side; if (cache[k]) return cache[k]; const [c, rough, kind] = d; M1 ||= mottle(5, 150, 225); G1 ||= grain(9);
  const o = { roughness: rough }; if (side === 'double') o.side = THREE.DoubleSide;
  if (kind === 'metal') Object.assign(o, { metalness: 0.55, sheen: 0 });
  if (kind === 'stone') Object.assign(o, { map: tex(M1, ...repeat, true), bumpScale: 0.6 });
  if (kind === 'wood') Object.assign(o, { bumpMap: tex(G1, ...repeat), bumpScale: 1.6 });
  if (kind === 'cloth') Object.assign(o, { sheen: 0.25, sheenRoughness: 0.8 });
  const m = clay(c, o).clone(); m.name = name; return cache[k] = m; }
