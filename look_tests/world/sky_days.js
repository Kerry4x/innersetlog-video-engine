// look_tests/world/sky_days.js — Clay-world sky dome & volumetric clouds with 4 story moods (Antigravity)
// Exports:
//   MOODS                                -> 'morning' | 'noon' | 'third_day' | 'empty'
//   STYLES                               -> 'sculpted_clay' (default, finished) | 'layered_wool' | 'pressed_relief'
//   build({ mood, seed, style })         -> THREE.Group with group.tick(seconds) for slow calm drift
//                                           and group.userData.moodSpec (recommended fog/light tint hints)
//
// Design principles (library/MAKING_STANDARD.md):
//   - Sky dome has genuine vertical depth: deeper zenith above, lighter & warmer toward the hills.
//   - Clouds are NEVER cotton balls (no spherical pom-poms) and NEVER flat ovals: every cloud has a
//     calm flattened base, broad horizontal sweep, organic sculpted clay ridges, a warm sunlit upper face,
//     and a cool shaded underside, arranged in families of large/mid/small shapes with calm sky between them.
//   - Never louder than the people; no printed textures, no plastic shine.

import * as THREE from 'three';

export const MOODS = {
  // Shots 6–9: Clear hopeful morning when the nation gathers
  morning: {
    zenith:  '#4d8bc4',
    mid:     '#85b8dd',
    horizon: '#ebd9bd',
    below:   '#d9c6a6',
    cloudLit:    '#fff4e0',
    cloudShade:  '#9eb7cf',
    cloudWarm:   0.22,
    density:     0.72,   // calm open sky with clean morning families
    cloudScale:  1.00,
    cloudBaseY:  48,
    driftSpeed:  0.55,   // m/s at mid-sky (~barely perceptible gentle drift)
    sunDir:      [0.38, 0.36, 0.85],
    fogColor:    '#dfd8c8',
  },
  // Shot 10: High bright noon
  noon: {
    zenith:  '#3f82c2',
    mid:     '#7db5e0',
    horizon: '#e6decb',
    below:   '#d7cdb6',
    cloudLit:    '#fffaf0',
    cloudShade:  '#abc2d8',
    cloudWarm:   0.10,
    density:     0.58,   // sparser, higher midday clouds
    cloudScale:  0.88,
    cloudBaseY:  56,
    driftSpeed:  0.45,
    sunDir:      [0.22, 0.78, 0.58],
    fogColor:    '#dde2dd',
  },
  // Shots 24–28: The third day — heavier, the light goes, mood turns
  third_day: {
    zenith:  '#465a70',
    mid:     '#74879a',
    horizon: '#c9bba4',
    below:   '#b6a790',
    cloudLit:    '#dfd4c4',
    cloudShade:  '#667688',
    cloudWarm:   0.14,
    density:     1.18,   // broader, heavier overlapping cloud banks
    cloudScale:  1.24,
    cloudBaseY:  40,
    driftSpeed:  0.75,
    sunDir:      [0.30, 0.28, 0.90],
    fogColor:    '#c2b9ab',
  },
  // Shots 29–30: Empty square after they leave — quiet late fading light
  empty: {
    zenith:  '#536e8e',
    mid:     '#8ba2b8',
    horizon: '#e6c6a4',
    below:   '#cfaf8c',
    cloudLit:    '#f5dec4',
    cloudShade:  '#8b96a8',
    cloudWarm:   0.32,
    density:     0.46,   // sparse lingering thin clouds, vast quiet sky
    cloudScale:  0.82,
    cloudBaseY:  50,
    driftSpeed:  0.35,
    sunDir:      [-0.45, 0.22, 0.86],
    fogColor:    '#d8c3ae',
  },
};

export const STYLES = ['sculpted_clay', 'layered_wool', 'pressed_relief'];

// Deterministic PRNG (Mulberry32)
function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Smooth 3D value noise for hand-worked clay surface undulation (zero printed textures!)
function hash3(x, y, z) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  return s - Math.floor(s);
}
function noise3(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
  const c000 = hash3(ix, iy, iz), c100 = hash3(ix + 1, iy, iz);
  const c010 = hash3(ix, iy + 1, iz), c110 = hash3(ix + 1, iy + 1, iz);
  const c001 = hash3(ix, iy, iz + 1), c101 = hash3(ix + 1, iy, iz + 1);
  const c011 = hash3(ix, iy + 1, iz + 1), c111 = hash3(ix + 1, iy + 1, iz + 1);
  const x00 = c000 + (c100 - c000) * u, x10 = c010 + (c110 - c010) * u;
  const x01 = c001 + (c101 - c001) * u, x11 = c011 + (c111 - c011) * u;
  const y0 = x00 + (x10 - x00) * v, y1 = x01 + (x11 - x01) * v;
  return y0 + (y1 - y0) * w;
}

// 1. Gradient Sky Dome: deeper zenith above, lighter and warmer toward the hills (no flat blue!)
function buildSkyDome(M, radius = 480) {
  const geo = new THREE.SphereGeometry(radius, 48, 32);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cZen = new THREE.Color(M.zenith);
  const cMid = new THREE.Color(M.mid);
  const cHor = new THREE.Color(M.horizon);
  const cBel = new THREE.Color(M.below);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / radius; // -1..+1
    if (y < 0) {
      const k = Math.min(1, -y * 5.0);
      tmp.copy(cHor).lerp(cBel, k);
    } else if (y < 0.09) {
      // Warm golden-haze band right behind the hills
      const k = Math.pow(y / 0.09, 0.78);
      tmp.copy(cHor).lerp(cMid, k);
    } else {
      // Mid sky deepening noticeably across 5..24 deg elevation (visible in all film cameras!)
      const k = Math.min(1, Math.pow((y - 0.09) / 0.30, 0.85));
      tmp.copy(cMid).lerp(cZen, k);
    }
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    side: THREE.BackSide,
    fog: false,
    depthWrite: false,
  });
  const dome = new THREE.Mesh(geo, mat);
  dome.name = 'sky_dome';
  dome.renderOrder = -10;
  return dome;
}

// Sculpt a single flattened-base, sunlit-crown clay cloud lobe (NOT a round cotton-ball sphere!)
// Uses vertex colors baking a soft top-to-bottom + sun-to-shade tonal gradient on top of real matte lighting,
// so the cloud always has a warm lit crest and a cool shaded underside without harsh dark shadows.
function makeSculptedLobe(rx, ry, rz, seedOff, M, sunVec) {
  const geo = new THREE.IcosahedronGeometry(1, 3);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // Gentle hand-pressed clay undulation (broad organic forms, zero noisy bump!)
    const n1 = noise3(v.x * 1.4 + seedOff, v.y * 1.4 + seedOff * 0.7, v.z * 1.4) - 0.5;
    const n2 = noise3(v.x * 2.8 - seedOff, v.y * 2.4, v.z * 2.8 + seedOff) - 0.5;
    const disp = 1.0 + n1 * 0.22 + n2 * 0.08;
    let x = v.x * rx * disp;
    let y = v.y * ry * disp;
    let z = v.z * rz * disp;

    // Flatten the bottom gently (y < 0) into a calm atmospheric shelf — kills the "cotton ball" look!
    if (y < 0) {
      y *= 0.34;
    } else {
      // Slightly fuller upper crown, softly tapered toward edges
      y *= 1.08;
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();

  // Bake soft warm-lit crest to cool-shaded underside vertex tint (works cleanly with MeshStandardMaterial)
  const norm = geo.attributes.normal;
  const cols = new Float32Array(pos.count * 3);
  const cLit = new THREE.Color(M.cloudLit);
  const cShd = new THREE.Color(M.cloudShade);
  const tmp = new THREE.Color();
  const nVec = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    nVec.fromBufferAttribute(norm, i);
    const ndl = nVec.dot(sunVec) * 0.5 + 0.5; // 0..1
    const up = nVec.y * 0.5 + 0.5;            // 0..1
    const h = Math.max(0, Math.min(1, (pos.getY(i) / Math.max(1, ry) + 0.35) / 1.35));
    const k = Math.max(0, Math.min(1, ndl * 0.42 + up * 0.38 + h * 0.20));
    tmp.copy(cShd).lerp(cLit, Math.pow(k, 0.85));
    cols[i * 3] = tmp.r;
    cols[i * 3 + 1] = tmp.g;
    cols[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  return geo;
}

// Style A (DEFAULT, FINISHED): Sculpted Matte-Clay Cumulus Family
// Built from a broad calm base ridge + 2–4 asymmetric overlapping sculpted clay crowns (never spherical pom-poms!)
/* second version (claude, L153): the first ones were smooth pebbles, "flying saucers". A cloud is a heap: a flat base, three to five big swellings, smaller ones growing on their shoulders. All are melted into one skin (smooth union), so there is no seam and no corner. Lit from the sun's side, cool and still bright below */
const BALLS = {}, ball = d => BALLS[d] ||= (() => { const G = new THREE.IcosahedronGeometry(1, d), A = G.attributes.position, seen = new Map(), p = [], i = []; for (let j = 0; j < A.count; j++) { const v = [A.getX(j), A.getY(j), A.getZ(j)], key = v.map(q => Math.round(q * 1e4)).join(); if (!seen.has(key)) { seen.set(key, p.length / 3); p.push(...v); } i.push(seen.get(key)); } return { p, i }; })();
function buildSculptedCloud(w, h, d, rng, M, sun, mat) {
  const H = h * 1.3, W = w * 0.5, puffs = [], add = (x, y, z, r) => puffs.push([x, y, z, r]), n = 5 + Math.floor(rng() * 3), lean = (rng() - 0.5) * 0.5;
  for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, bell = Math.exp(-(((u - lean) / 0.62) ** 2)), r = H * (0.17 + 0.2 * bell) * (0.8 + 0.4 * rng()); add(u * W * 0.74 + (rng() - 0.5) * W * 0.1, r * 0.55 + H * 0.24 * bell * (0.7 + 0.6 * rng()), (rng() - 0.5) * d * 0.34, r); }
  const big = puffs.length; for (let i = 0; i < 40; i++) { const [x, y, z, r] = puffs[i < 24 ? i % big : Math.floor(rng() * puffs.length)], a = rng() * 6.283, e = -0.1 + rng() * 1.25, q = Math.max(H * 0.055, r * (0.36 + 0.26 * rng())); add(x + Math.cos(a) * Math.cos(e) * r * 0.92, y + Math.sin(e) * r * 0.92, z + Math.sin(a) * Math.cos(e) * r * 0.8, q); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) add(s * W * (0.66 + 0.14 * i), H * (0.09 - 0.015 * i), (rng() - 0.5) * d * 0.3, H * (0.17 - 0.035 * i) * (0.85 + 0.3 * rng())); // it runs out low at both ends
  const k = H * 0.017, kb = H * 0.07, B = puffs.length, g = new THREE.Vector3(); let D = 0, crease = 0;
  /* distance to the melted heap and its direction in one go */ const field = (x, y, z) => { let e = 0, top = 0, gx = 0, gy = 0, gz = 0; for (let i = 0; i < B; i++) { const q = puffs[i], dx = x - q[0], dy = y - q[1], dz = z - q[2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, t = (l - q[3]) / k; if (t > 14) continue; const w = Math.exp(-t); e += w; if (w > top) top = w; gx += w * dx / l; gy += w * dy / l; gz += w * dz / l; } if (e < 1e-30) { crease = 0; D = k * 14; g.set(0, 1, 0); return; } crease = 1 - top / e; const u = -k * Math.log(e), h2 = Math.max(0, Math.min(1, 0.5 - 0.5 * (u + y) / kb)); D = u * (1 - h2) - y * h2 + kb * h2 * (1 - h2); g.set(gx / e * (1 - h2), gy / e * (1 - h2) - h2, gz / e * (1 - h2)).normalize(); };
  const P = [], N = [], C = [], I = [], E = [], lit = new THREE.Color(M.cloudLit), shade = new THREE.Color(M.cloudShade), warm = new THREE.Color(M.horizon), c = new THREE.Color();
  for (const [a, b, q, r] of puffs) { const G = ball(r > H * 0.25 ? 14 : 8), p = G.p, off = P.length / 3; for (let i = 0; i < p.length; i += 3) { let x = p[i] * r + a, y = p[i + 1] * r + b, z = p[i + 2] * r + q; for (let t = 0; t < 5; t++) { field(x, y, z); x -= g.x * D * 0.92; y -= g.y * D * 0.92; z -= g.z * D * 0.92; } field(x, y, z); const dent = (noise3(x * 0.42 + a, y * 0.42, z * 0.42) - 0.5) * H * 0.02; P.push(x + g.x * dent, y + g.y * dent, z + g.z * dent); N.push(g.x, g.y, g.z); C.push(0, 0, 0); E.push(crease); } for (const j of G.i) I.push(off + j); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.setIndex(I);
  const m = new THREE.Mesh(geo, mat); m.userData.paint = (ry) => { /* light is painted for the way the cloud stands: sun side, sky from above, warm glow from the hills below */ const cs = Math.cos(ry), sn = Math.sin(ry), A = geo.attributes.color; for (let i = 0; i < A.count; i++) { const nx = N[i * 3] * cs + N[i * 3 + 2] * sn, ny = N[i * 3 + 1], nz = -N[i * 3] * sn + N[i * 3 + 2] * cs, y = P[i * 3 + 1] / H, s = nx * sun.x + ny * sun.y + nz * sun.z; let L = 0.5 + 0.36 * s + 0.3 * ny + 0.3 * (y - 0.3) - 0.34 * E[i] /* shade where two swellings meet */; const t = Math.max(0, Math.min(1, L)); c.copy(shade).lerp(lit, t * t * (3 - 2 * t)); if (ny < 0) c.lerp(warm, -ny * M.cloudWarm); A.setXYZ(i, c.r, c.g, c.b); } A.needsUpdate = true; }; m.userData.paint(0); return m;
}

// Style B (IDEA 2): Layered Cut-Wool / Felt Horizon Strata
// Softly bevelled multi-tier sculpted clay/wool ribbons with gently scalloped top silhouettes
function buildLayeredWoolCloud(width, height, depth, rng, M, sunVec, cloudMat) {
  const g = new THREE.Group();
  const tiers = 3;
  for (let t = 0; t < tiers; t++) {
    const s = 1 - t * 0.22;
    const shape = new THREE.Shape();
    const w = width * 0.5 * s, h = height * (0.45 + t * 0.18);
    shape.moveTo(-w, 0);
    shape.bezierCurveTo(-w * 0.9, h * 0.65, -w * 0.45, h * 0.95, -w * 0.15, h * 0.78);
    shape.bezierCurveTo(w * 0.08, h * 1.12, w * 0.52, h * 1.0, w * 0.72, h * 0.52);
    shape.bezierCurveTo(w * 0.92, h * 0.38, w * 1.0, h * 0.12, w, 0);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth * 0.14,
      bevelEnabled: true,
      bevelThickness: height * 0.12,
      bevelSize: height * 0.10,
      bevelSegments: 4,
      curveSegments: 18,
    });
    geo.center();
    // Apply top-lit to bottom-shaded vertex colors
    const pos = geo.attributes.position, norm = geo.attributes.normal;
    const cols = new Float32Array(pos.count * 3);
    const cLit = new THREE.Color(M.cloudLit), cShd = new THREE.Color(M.cloudShade), tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const ny = norm.getY(i) * 0.5 + 0.5;
      const k = Math.max(0, Math.min(1, ny * 0.65 + (t / tiers) * 0.25));
      tmp.copy(cShd).lerp(cLit, k);
      cols[i * 3] = tmp.r; cols[i * 3 + 1] = tmp.g; cols[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    const mesh = new THREE.Mesh(geo, cloudMat);
    mesh.position.set((t - 1) * width * 0.08, t * height * 0.10, (t - 1) * depth * 0.24);
    g.add(mesh);
  }
  return g;
}

// Style C (IDEA 3): Pressed Sky-Relief Swells
// Very low-relief wide clay swells blended gently into the sky gradient (like hand-trowelled plaster)
function buildPressedReliefCloud(width, height, depth, rng, M, sunVec, cloudMat) {
  const g = new THREE.Group();
  const cMid = new THREE.Color(M.mid);
  const reliefM = {
    ...M,
    cloudLit: '#' + new THREE.Color(M.cloudLit).lerp(cMid, 0.28).getHexString(),
    cloudShade: '#' + new THREE.Color(M.cloudShade).lerp(cMid, 0.42).getHexString(),
  };
  const ridge = new THREE.Mesh(makeSculptedLobe(width * 0.62, height * 0.26, depth * 0.18, rng() * 50, reliefM, sunVec), cloudMat);
  g.add(ridge);
  const sub = new THREE.Mesh(makeSculptedLobe(width * 0.40, height * 0.22, depth * 0.16, rng() * 50, reliefM, sunVec), cloudMat);
  sub.position.set(width * 0.22, height * 0.08, 0);
  g.add(sub);
  return g;
}

/**
 * Build the complete sky dome + drifting cloud families for a given story mood.
 * @param {{ mood?: 'morning'|'noon'|'third_day'|'empty', seed?: number, style?: 'sculpted_clay'|'layered_wool'|'pressed_relief' }} [opts]
 * @returns {THREE.Group & { tick: (seconds: number) => void }}
 */
export function build({ mood = 'morning', seed = 1, style = 'sculpted_clay' } = {}) {
  const M = MOODS[mood] || MOODS.morning;
  const rng = makeRng(seed * 97 + mood.length * 13);
  const root = new THREE.Group();
  root.name = `sky_days_${mood}_${style}`;
  root.userData.moodSpec = M;

  // 1. Deep-zenith to warm-horizon gradient sky dome
  root.add(buildSkyDome(M, 480));

  // 2. Matte clay cloud material (unlit-safe vertex colors + soft ambient/sun response, zero specular shine!)
  const sunVec = new THREE.Vector3(...M.sunDir).normalize();
  const cloudMat = style === 'sculpted_clay' ? new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }) /* its light is painted, so no lamp of a scene can spoil it */ : new THREE.MeshLambertMaterial({ vertexColors: true, emissive: new THREE.Color(M.cloudLit), emissiveIntensity: mood === 'third_day' ? 0.16 : 0.28, fog: false });

  const builder =
    style === 'layered_wool' ? buildLayeredWoolCloud :
    style === 'pressed_relief' ? buildPressedReliefCloud :
    buildSculptedCloud;

  // 3. Place cloud FAMILIES around the full 360° horizon ring so ALL film cameras (6 south, 24 south, 29 north)
  //    see balanced, intentional compositions with calm sky between families — never crowded, never bare!
  const clouds = [];
  // Curated azimuth clusters covering south (behind gate & oak: +z, angle ~0),
  // north (behind palace: -z, angle ~PI), and flanks so there is ALWAYS calm sky between families.
  const familySlots = [
    // South sky (visible in Shots 6, 9, 24 — behind gate & oak!)
    { az: -0.26, dist: 215, elev: 44, size: 1.05, tier: 1 },
    { az:  0.16, dist: 240, elev: 52, size: 1.08, tier: 1 },
    { az: -0.04, dist: 315, elev: 42, size: 0.76, tier: 2 }, // smaller distant companion
    { az:  0.54, dist: 265, elev: 48, size: 0.88, tier: 2 },
    { az: -0.62, dist: 260, elev: 52, size: 0.90, tier: 2 },
    // North sky (visible in Shot 29 — rising cleanly ABOVE the palace roofline!)
    { az: Math.PI - 0.16, dist: 215, elev: 68, size: 1.12, tier: 1 },
    { az: Math.PI + 0.18, dist: 245, elev: 78, size: 0.98, tier: 1 },
    { az: Math.PI + 0.02, dist: 305, elev: 64, size: 0.78, tier: 2 },
    { az: Math.PI - 0.45, dist: 265, elev: 70, size: 0.85, tier: 2 },
    // East & West flanks (continuous 360° world for overhead Shot 28 & pans)
    { az:  1.25, dist: 250, elev: 54, size: 0.95, tier: 1 },
    { az: -1.28, dist: 240, elev: 52, size: 1.00, tier: 1 },
    { az:  2.15, dist: 275, elev: 58, size: 0.88, tier: 2 },
    { az: -2.18, dist: 265, elev: 52, size: 0.92, tier: 2 },
  ];

  // Mood density controls how many secondary clouds appear + scale
  for (let i = 0; i < familySlots.length; i++) {
    const slot = familySlots[i];
    if (mood === 'empty' && slot.tier === 2 && i % 2 === 0) continue;
    if (mood === 'noon' && slot.tier === 2 && i % 3 === 0) continue;

    const az = slot.az + (rng() - 0.5) * 0.08;
    const dist = slot.dist + (rng() - 0.5) * 20;
    const y = (slot.elev * (M.cloudBaseY / 48)) + (rng() - 0.5) * 6;
    const sc = slot.size * M.cloudScale;

    // Main parent cloud in the family
    const w = (36 + rng() * 14) * sc;
    const h = (11 + rng() * 4.5) * sc * (mood === 'third_day' ? 1.18 : 1.0);
    const d = (18 + rng() * 7) * sc;
    const parentCloud = builder(w, h, d, rng, M, sunVec, cloudMat);

    const x = Math.sin(az) * dist;
    const z = Math.cos(az) * dist;
    parentCloud.position.set(x, y, z);
    // Face broad side roughly toward the valley center with gentle natural variation
    parentCloud.rotation.y = az + (rng() - 0.5) * 0.25;
    root.add(parentCloud);
    clouds.push({ obj: parentCloud, baseX: x, baseZ: z, az, dist, speed: M.driftSpeed * (0.85 + rng() * 0.30) });

    // Small companion wisp tucked near the parent cloud (creates natural "families of different sizes")
    if (M.density > 0.55 && rng() < 0.72) {
      const side = rng() < 0.5 ? -1 : 1;
      const cw = w * (0.36 + rng() * 0.14);
      const ch = h * (0.38 + rng() * 0.12);
      const cd = d * 0.45;
      const childCloud = builder(cw, ch, cd, rng, M, sunVec, cloudMat);
      const cAz = az + side * (0.11 + rng() * 0.05);
      const cDist = dist + (rng() - 0.5) * 18;
      const cx = Math.sin(cAz) * cDist;
      const cz = Math.cos(cAz) * cDist;
      childCloud.position.set(cx, y - h * 0.18 + (rng() - 0.5) * 3, cz);
      childCloud.rotation.y = cAz;
      root.add(childCloud);
      clouds.push({ obj: childCloud, baseX: cx, baseZ: cz, az: cAz, dist: cDist, speed: M.driftSpeed * 1.1 });
    }
  }

  // Extra heavier mid-deck clouds for 'third_day' so the sky clearly feels lower & heavier
  if (mood === 'third_day') {
    for (const az of [-0.14, 0.38, Math.PI - 0.12, Math.PI + 0.44]) {
      const dist = 195 + rng() * 35;
      const y = 34 + rng() * 7;
      const heavy = builder(48 * M.cloudScale, 15 * M.cloudScale, 24 * M.cloudScale, rng, M, sunVec, cloudMat);
      const x = Math.sin(az) * dist, z = Math.cos(az) * dist;
      heavy.position.set(x, y, z);
      heavy.rotation.y = az + 0.15;
      root.add(heavy);
      clouds.push({ obj: heavy, baseX: x, baseZ: z, az, dist, speed: M.driftSpeed * 0.9 });
    }
  }

  for (const c of clouds) if (c.obj.userData.paint) c.obj.userData.paint(c.obj.rotation.y);

  // Very slow, calm tangential drift around the sky ring
  root.tick = (seconds = 0) => {
    for (const c of clouds) {
      const dAz = (c.speed * seconds) / c.dist;
      const a = c.az + dAz;
      c.obj.position.x = Math.sin(a) * c.dist;
      c.obj.position.z = Math.cos(a) * c.dist;
    }
  };

  return root;
}
