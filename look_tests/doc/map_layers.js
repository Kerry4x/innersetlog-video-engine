// A03 (v3): Physical carved clay Levant map splitting Judah (SW island) from the 10 tribes + Transjordan!
// - Fracture runs E-W north of Jerusalem (31.78 N) to the Jordan River, then SOUTH down the Jordan & Dead Sea.
// - Eastern tribes (Reuben, Gad, half Manasseh: Joshua 13:8-32) stay attached to the northern clay block.
// - Philistia and Moab left unnamed; fault line marked schematic/approximate in SPEC.
// - Zero 2D HUD overlays; physical 3D parchment pin flags (<= 3 visible; "10 TRIBES" without "gone"; 1.33x larger in 9:16).
import * as THREE from 'three';
import { mat } from '../world/materials.js';
import { LEVANT_DEM } from './data/levant_dem.js';
import { LEVANT_WATER } from './data/levant_water.js';
import { build as buildLevant, project, sampleElevationM, elevToY } from './map_levant.js';

export const SPEC = {
  name: 'Levant story map — L-shaped split down Jordan & Dead Sea (1 Kings 12:19-20; Joshua 13:8-32)',
  source: 'TEXT: 1 Kings 12:1, 16-20; Joshua 13:8-32 (KJV). TERRAIN: AWS Open Data Terrain Tiles (Terrarium, SRTM/GMTED/ETOPO) + Natural Earth 10m rivers & lakes (public domain). Borders/fracture between Judah and the northern/eastern tribes are approximate and symbolic (Philistia and Moab left unnamed).',
  by: 'antigravity',
};

const MAP_W = 2.64;
const MAP_H = 4.89;
const SEA_LOCAL_Y = 0.145;
const EFF_EXAG = 4.4;
const BASE_Y = 0.04; // bottom of carved clay slab walls inside the cedar frame

// Organic E-W fracture strictly between Jerusalem (31.78 N) and Shechem (32.21 N)
const ewCrackLat = lon => 31.955 + 0.048 * Math.sin((lon - 34.85) * 3.8) + 0.018 * Math.cos((lon - 35.15) * 8.2);

// Approximate Jordan River -> Dead Sea -> Arava rift centerline (lon as a function of lat)
const RIFT_PTS = [
  [29.35, 34.96],
  [30.00, 35.14],
  [30.75, 35.34],
  [31.18, 35.44],
  [31.35, 35.48],
  [31.55, 35.48],
  [31.75, 35.515],
  [32.02, 35.555],
  [32.45, 35.565],
  [32.80, 35.58],
  [33.75, 35.62],
];
function riftLon(lat) {
  if (lat <= RIFT_PTS[0][0]) return RIFT_PTS[0][1];
  for (let i = 0; i < RIFT_PTS.length - 1; i++) {
    const [la0, lo0] = RIFT_PTS[i];
    const [la1, lo1] = RIFT_PTS[i + 1];
    if (lat >= la0 && lat <= la1) {
      const t = (lat - la0) / (la1 - la0);
      return THREE.MathUtils.lerp(lo0, lo1, t);
    }
  }
  return RIFT_PTS[RIFT_PTS.length - 1][1];
}

// Corner where E-W crack meets the Jordan rift (converged numerically once)
let CORNER_LON = 35.55;
for (let i = 0; i < 6; i++) CORNER_LON = riftLon(ewCrackLat(CORNER_LON));
const CORNER_LAT = ewCrackLat(CORNER_LON);

const THREAD_CRACK_LON = 35.245;
const THREAD_CRACK_LAT = ewCrackLat(THREAD_CRACK_LON);

const clamp01 = x => Math.max(0, Math.min(1, x));
const eIO = t => { t = clamp01(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const eOut = t => { t = clamp01(t); return 1 - Math.pow(1 - t, 3); };

function terrainColor(elev, lon, baseCol, out) {
  const cSeaBed = new THREE.Color('#4a6e75');
  const cRift = new THREE.Color('#9c7b57');
  const cCoast = new THREE.Color('#cfb990');
  const cHill = new THREE.Color('#b69e6d');
  const cHigh = new THREE.Color('#94865c');
  const cPeak = new THREE.Color('#e2dac8');
  const cEast = new THREE.Color('#c4a476');
  if (elev < -5 && lon < 35.1) out.copy(cSeaBed);
  else if (elev < -5) out.copy(cRift).lerp(cCoast, THREE.MathUtils.smoothstep(elev, -420, -10));
  else if (elev < 280) out.copy(cCoast).lerp(cHill, THREE.MathUtils.smoothstep(elev, 0, 280));
  else if (elev < 820) out.copy(cHill).lerp(cHigh, THREE.MathUtils.smoothstep(elev, 280, 820));
  else out.copy(cHigh).lerp(cPeak, THREE.MathUtils.smoothstep(elev, 900, 2450));
  if (elev > 150 && lon > 35.75) out.lerp(cEast, THREE.MathUtils.smoothstep(lon, 35.75, 36.5) * 0.42);
  return [out.r / baseCol.r, out.g / baseCol.g, out.b / baseCol.b];
}

// Mediterranean east-bound curve matching A02 (stays inland of shore, zero Arava flood)
function medCoastLimit(lat) {
  const pts = [
    [29.35, 34.35], [30.80, 34.35], [31.25, 34.48], [31.55, 34.62],
    [31.85, 34.82], [32.15, 34.96], [32.55, 35.06], [32.85, 35.19],
    [33.18, 35.34], [33.50, 35.50], [33.75, 35.64],
  ];
  for (let k = 0; k < pts.length - 1; k++) {
    if (lat >= pts[k][0] && lat <= pts[k + 1][0]) {
      const t = (lat - pts[k][0]) / (pts[k + 1][0] - pts[k][0]);
      return THREE.MathUtils.lerp(pts[k][1], pts[k + 1][1], t);
    }
  }
  return 35.64;
}

/**
 * Helper to build a parametric terrain patch + optional side walls along any subset of edges.
 * sampler(u, v) -> { lat, lon } where u: 0->1 (west->east), v: 0->1 (north->south).
 */
function buildPatch(cols, rows, sampler, terrainMat, clayWallMat, edges = { top: true, right: true, bottom: true, left: true }) {
  const grp = new THREE.Group();
  const { lonMin, lonMax, latMin, latMax } = LEVANT_DEM;
  const baseCol = terrainMat.color;
  const tmpC = new THREE.Color();

  const positions = [];
  const uvs = [];
  const colors = [];
  const indices = [];

  for (let j = 0; j < rows; j++) {
    const v = j / (rows - 1);
    for (let i = 0; i < cols; i++) {
      const u = i / (cols - 1);
      const { lat, lon } = sampler(u, v);
      const elev = sampleElevationM(lat, lon);
      const { x, z } = project(lat, lon);
      const y = elevToY(elev, EFF_EXAG);
      positions.push(x, y, z);
      uvs.push(((lon - lonMin) / (lonMax - lonMin)) * 2, ((latMax - lat) / (latMax - latMin)) * 3);
      const rgb = terrainColor(elev, lon, baseCol, tmpC);
      colors.push(rgb[0], rgb[1], rgb[2]);

      if (j < rows - 1 && i < cols - 1) {
        const a = j * cols + i;
        indices.push(a, a + cols, a + 1, a + 1, a + cols, a + cols + 1);
      }
    }
  }

  const topGeo = new THREE.BufferGeometry();
  topGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  topGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  topGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  topGeo.setIndex(indices);
  topGeo.computeVertexNormals();
  const topMesh = new THREE.Mesh(topGeo, terrainMat);
  topMesh.castShadow = true;
  topMesh.receiveShadow = true;
  grp.add(topMesh);

  // Build outward-facing clay walls strictly along requested exposed edges
  const wPos = [];
  const wIdx = [];
  const pushStrip = (idxList) => {
    for (let k = 0; k < idxList.length - 1; k++) {
      const a = idxList[k], b = idxList[k + 1];
      const ax = positions[a * 3], ay = positions[a * 3 + 1], az = positions[a * 3 + 2];
      const bx = positions[b * 3], by = positions[b * 3 + 1], bz = positions[b * 3 + 2];
      const base = wPos.length / 3;
      wPos.push(ax, ay, az, bx, by, bz, ax, BASE_Y, az, bx, BASE_Y, bz);
      // Outward-facing winding: (b - a) x (down) points outside for clockwise perimeter (top->right->bottom->left)
      wIdx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  };
  if (edges.top) {
    const l = []; for (let i = 0; i < cols; i++) l.push(i);
    pushStrip(l);
  }
  if (edges.right) {
    const l = []; for (let j = 0; j < rows; j++) l.push(j * cols + (cols - 1));
    pushStrip(l);
  }
  if (edges.bottom) {
    const l = []; for (let i = cols - 1; i >= 0; i--) l.push((rows - 1) * cols + i);
    pushStrip(l);
  }
  if (edges.left) {
    const l = []; for (let j = rows - 1; j >= 0; j--) l.push(j * cols);
    pushStrip(l);
  }

  if (wPos.length > 0) {
    const wallGeo = new THREE.BufferGeometry();
    wallGeo.setAttribute('position', new THREE.Float32BufferAttribute(wPos, 3));
    wallGeo.setIndex(wIdx);
    wallGeo.computeVertexNormals();
    const wallMesh = new THREE.Mesh(wallGeo, clayWallMat);
    wallMesh.castShadow = true;
    wallMesh.receiveShadow = true;
    grp.add(wallMesh);
  }
  return grp;
}

// Sutherland-Hodgman clip of a [lat, lon] polygon against lon <= riftLon(lat) (west) or lon >= riftLon(lat) (east)
function clipPolyByRift(pts, keepEast) {
  const inside = ([lat, lon]) => keepEast ? lon >= riftLon(lat) : lon <= riftLon(lat);
  const intersect = (a, b) => {
    const da = a[1] - riftLon(a[0]);
    const db = b[1] - riftLon(b[0]);
    const t = Math.abs(db - da) < 1e-9 ? 0.5 : -da / (db - da);
    return [THREE.MathUtils.lerp(a[0], b[0], t), THREE.MathUtils.lerp(a[1], b[1], t)];
  };
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const curr = pts[i];
    const prev = pts[(i + pts.length - 1) % pts.length];
    const ci = inside(curr), pi = inside(prev);
    if (ci) {
      if (!pi) out.push(intersect(prev, curr));
      out.push(curr);
    } else if (pi) {
      out.push(intersect(prev, curr));
    }
  }
  return out;
}

function addMedSlice(grp, isNorth) {
  const { lonMin, latMax } = LEVANT_DEM;
  const seaMat = mat('water').clone();
  seaMat.color.set('#386370');
  seaMat.roughness = 0.78;
  seaMat.metalness = 0.0;
  const latHi = isNorth ? latMax : ewCrackLat(lonMin);
  const latLo = isNorth ? ewCrackLat(lonMin) : 31.10;
  const shape = new THREE.Shape();
  const nw = project(latHi, lonMin);
  shape.moveTo(nw.x, -nw.z);
  if (!isNorth) {
    for (let s = 1; s <= 16; s++) {
      const lon = THREE.MathUtils.lerp(lonMin, medCoastLimit(ewCrackLat(lonMin)), s / 16);
      const p = project(ewCrackLat(lon), lon);
      shape.lineTo(p.x, -p.z);
    }
  } else {
    const ne = project(latHi, medCoastLimit(latHi));
    shape.lineTo(ne.x, -ne.z);
  }
  for (let s = 0; s <= 24; s++) {
    const lat = THREE.MathUtils.lerp(latHi, latLo, s / 24);
    const p = project(lat, medCoastLimit(lat));
    shape.lineTo(p.x, -p.z);
  }
  if (isNorth) {
    for (let s = 16; s >= 0; s--) {
      const lon = THREE.MathUtils.lerp(lonMin, medCoastLimit(ewCrackLat(lonMin)), s / 16);
      const p = project(ewCrackLat(lon), lon);
      shape.lineTo(p.x, -p.z);
    }
  } else {
    const sw = project(latLo, lonMin);
    shape.lineTo(sw.x, -sw.z);
  }
  shape.closePath();
  const mGeo = new THREE.ShapeGeometry(shape, 4);
  mGeo.rotateX(-Math.PI / 2);
  const medMesh = new THREE.Mesh(mGeo, seaMat);
  medMesh.position.y = SEA_LOCAL_Y + 0.002;
  grp.add(medMesh);
}

/**
 * Builds Judah (south-west island): lon in [lonMin, riftLon(lat)], lat in [latMin, ewCrackLat(lon)].
 */
function buildJudahBlock(terrainMat, clayWallMat) {
  const grp = new THREE.Group();
  grp.name = 'Southern clay block (Judah)';
  const { lonMin, latMin } = LEVANT_DEM;

  // Coons-like mapping so top follows ewCrackLat(lon) and right follows riftLon(lat) cleanly!
  const patch = buildPatch(58, 56, (u, v) => {
    const topLon = THREE.MathUtils.lerp(lonMin, CORNER_LON, u);
    const botLon = THREE.MathUtils.lerp(lonMin, riftLon(latMin), u);
    const topLat = ewCrackLat(topLon);
    const lat = THREE.MathUtils.lerp(topLat, latMin, v);
    const rightLon = riftLon(lat);
    const lon = THREE.MathUtils.lerp(lonMin, rightLon, u);
    // Re-evaluate crack at interpolated lon on top row so seam matches northBlock identically
    const finalLat = v === 0 ? ewCrackLat(lon) : (v < 0.08 ? THREE.MathUtils.lerp(ewCrackLat(lon), lat, v / 0.08) : lat);
    void botLon;
    return { lat: finalLat, lon };
  }, terrainMat, clayWallMat, { top: true, right: true, bottom: true, left: true });
  grp.add(patch);

  addMedSlice(grp, false);

  // Western half of Dead Sea sits cleanly on Judah's eastern shore
  const lakeMat = mat('water').clone();
  lakeMat.color.set('#376d7e');
  lakeMat.roughness = 0.72;
  lakeMat.metalness = 0.0;
  for (const lk of LEVANT_WATER.lakes) {
    if (!/dead/i.test(lk.name)) continue;
    const clipped = clipPolyByRift(lk.pts, false);
    if (clipped.length < 3) continue;
    const s2 = new THREE.Shape();
    clipped.forEach(([la, lo], idx) => {
      const p = project(la, lo);
      if (idx === 0) s2.moveTo(p.x, -p.z); else s2.lineTo(p.x, -p.z);
    });
    s2.closePath();
    const lg = new THREE.ShapeGeometry(s2, 4);
    lg.rotateX(-Math.PI / 2);
    const lm = new THREE.Mesh(lg, lakeMat);
    lm.position.y = elevToY(-415, EFF_EXAG) + 0.006;
    grp.add(lm);
  }

  return grp;
}

/**
 * Builds the northern 10-tribes + Transjordan clay block as an L-shaped pair of seamlessly joined patches.
 * - Upper-west patch: lon [lonMin..riftLon(lat)], lat [ewCrackLat(lon)..latMax] (exposed bottom wall along E-W crack)
 * - Full-east patch:  lon [riftLon(lat)..lonMax], lat [latMin..latMax] (exposed left wall below CORNER_LAT along Jordan/Dead Sea!)
 */
function buildIsraelBlock(terrainMat, clayWallMat) {
  const grp = new THREE.Group();
  grp.name = 'Northern clay block (10 Tribes + Transjordan)';
  const { lonMin, lonMax, latMin, latMax } = LEVANT_DEM;

  // 1) Upper-west patch (Galilee, Samaria, Jezreel, Carmel, Shechem)
  const westPatch = buildPatch(58, 38, (u, v) => {
    const approxLon = THREE.MathUtils.lerp(lonMin, CORNER_LON, u);
    const botLat = ewCrackLat(approxLon);
    const lat = THREE.MathUtils.lerp(latMax, botLat, v);
    const rightLon = riftLon(lat);
    const lon = THREE.MathUtils.lerp(lonMin, rightLon, u);
    const finalLat = v === 1 ? ewCrackLat(lon) : (v > 0.90 ? THREE.MathUtils.lerp(lat, ewCrackLat(lon), (v - 0.90) / 0.10) : lat);
    return { lat: finalLat, lon };
  }, terrainMat, clayWallMat, { top: true, right: false, bottom: true, left: true });
  grp.add(westPatch);

  // 2) Full-east Transjordan patch (Bashan, Gilead, Reuben, Gad, half Manasseh)
  // Two vertical strips split cleanly at CORNER_LAT so the exposed left cliff wall exists ONLY south of the crack!
  const eastNorth = buildPatch(42, 38, (u, v) => {
    const lat = THREE.MathUtils.lerp(latMax, CORNER_LAT, v);
    const leftLon = riftLon(lat);
    const lon = THREE.MathUtils.lerp(leftLon, lonMax, u);
    return { lat, lon };
  }, terrainMat, clayWallMat, { top: true, right: true, bottom: false, left: false });
  grp.add(eastNorth);

  const eastSouth = buildPatch(42, 56, (u, v) => {
    const lat = THREE.MathUtils.lerp(CORNER_LAT, latMin, v);
    const leftLon = riftLon(lat);
    const lon = THREE.MathUtils.lerp(leftLon, lonMax, u);
    return { lat, lon };
  }, terrainMat, clayWallMat, { top: false, right: true, bottom: true, left: true });
  grp.add(eastSouth);

  addMedSlice(grp, true);

  // Lakes: Sea of Galilee (full on Israel block) + eastern half of Dead Sea (stays on Transjordan cliff!)
  const lakeMat = mat('water').clone();
  lakeMat.color.set('#376d7e');
  lakeMat.roughness = 0.72;
  lakeMat.metalness = 0.0;
  for (const lk of LEVANT_WATER.lakes) {
    const isDead = /dead/i.test(lk.name);
    const isGal = /galilee/i.test(lk.name);
    const pts = isDead ? clipPolyByRift(lk.pts, true) : lk.pts;
    if (pts.length < 3) continue;
    const elevM = isDead ? -415 : (isGal ? -212 : 0);
    const s2 = new THREE.Shape();
    pts.forEach(([la, lo], idx) => {
      const p = project(la, lo);
      if (idx === 0) s2.moveTo(p.x, -p.z); else s2.lineTo(p.x, -p.z);
    });
    s2.closePath();
    const lg = new THREE.ShapeGeometry(s2, 4);
    lg.rotateX(-Math.PI / 2);
    const lm = new THREE.Mesh(lg, lakeMat);
    lm.position.y = elevToY(elevM, EFF_EXAG) + 0.006;
    grp.add(lm);
  }

  // Jordan River segments north of the crack (skip lake centerline connectors!)
  const rivMat = mat('water').clone();
  rivMat.color.set('#447c8e');
  rivMat.roughness = 0.75;
  rivMat.metalness = 0.0;
  for (const rv of LEVANT_WATER.rivers) {
    if (!rv.pts || rv.pts.length < 2) continue;
    const midLat = rv.pts[Math.floor(rv.pts.length / 2)][0];
    if (midLat > 32.715 && midLat < 32.905) continue;
    if (midLat > 31.31 && midLat < 31.77) continue;
    const filtered = rv.pts.filter(([la]) => la >= CORNER_LAT - 0.01);
    if (filtered.length < 2) continue;
    const cPts = filtered.map(([la, lo]) => {
      const p = project(la, lo);
      return new THREE.Vector3(p.x, elevToY(sampleElevationM(la, lo), EFF_EXAG) + 0.011, p.z);
    });
    const curve = new THREE.CatmullRomCurve3(cPts);
    grp.add(new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(8, filtered.length * 2), 0.009, 6, false), rivMat));
  }

  return grp;
}

/**
 * Physical 3D parchment pennant flag mounted on a brass pin — casts real shadow onto the clay relief!
 */
function buildPinFlag({ title, sub = '', pinColor = '#d6a640', flagSide = 1, flagTint = '#efe3c6', inkColor = '#2b1e14', tall = 0.28 }) {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.005, tall, 10), mat('bronze'));
  stem.position.y = tall * 0.5;
  stem.castShadow = true;
  g.add(stem);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.008, 8, 20), mat('gold'));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.012;
  g.add(ring);

  const knobMat = mat('ivory').clone();
  knobMat.color.set(pinColor);
  knobMat.roughness = 0.45;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12), knobMat);
  knob.position.y = tall + 0.014;
  knob.castShadow = true;
  g.add(knob);

  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = sub ? 176 : 156;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = flagTint;
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.strokeStyle = 'rgba(72, 48, 28, 0.35)';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, cv.width - 20, cv.height - 20);
  ctx.fillStyle = pinColor;
  ctx.fillRect(flagSide > 0 ? 0 : cv.width - 18, 0, 18, cv.height);

  ctx.fillStyle = inkColor;
  ctx.textAlign = 'center';
  ctx.font = `700 ${sub ? 58 : 76}px Georgia, serif`;
  ctx.fillText(title, cv.width * 0.5 + (flagSide > 0 ? 8 : -8), sub ? 88 : 104);
  if (sub) {
    ctx.fillStyle = 'rgba(72, 48, 28, 0.78)';
    ctx.font = 'italic 600 34px Georgia, serif';
    ctx.fillText(sub, cv.width * 0.5 + (flagSide > 0 ? 8 : -8), 138);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const fw = 0.44, fh = sub ? 0.15 : 0.135, ft = 0.014;
  const flagGeo = new THREE.BoxGeometry(fw, fh, ft);
  const edgeMat = mat('wool_cream').clone();
  edgeMat.color.set('#c4ab80');
  const faceMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.90, metalness: 0.0 });
  const flag = new THREE.Mesh(flagGeo, [edgeMat, edgeMat, edgeMat, edgeMat, faceMat, faceMat]);
  flag.position.set(flagSide * (fw * 0.5 + 0.008), tall - fh * 0.48, 0);
  flag.castShadow = flag.receiveShadow = true;
  g.add(flag);

  return g;
}

export function build({ aspect = 9 / 16 } = {}) {
  const isWide = aspect > 1.2;
  const baseFlagScale = isWide ? 1.0 : 1.33; // ~1/3 larger flags in 9:16 portrait!

  const base = buildLevant({ aspect, exaggeration: EFF_EXAG });
  const root = base.group;
  const shiftY = base.helpers.seaLevelY - SEA_LOCAL_Y;

  for (const ch of root.children) {
    if (ch.name === 'Map table frame') continue;
    ch.visible = false;
  }

  // Dark carved slate chasm floor underneath the split slabs
  const chasmMat = new THREE.MeshStandardMaterial({ color: '#14100d', roughness: 0.98 });
  const chasm = new THREE.Mesh(new THREE.PlaneGeometry(MAP_W + 0.04, MAP_H + 0.04), chasmMat);
  chasm.rotation.x = -Math.PI / 2;
  chasm.position.y = shiftY + 0.036;
  root.add(chasm);

  const terrainMat = mat('limestone').clone();
  terrainMat.vertexColors = true;
  terrainMat.roughness = 0.92;
  terrainMat.bumpScale = 0.18;
  terrainMat.name = 'limestone';

  const clayWallMat = mat('terracotta').clone();
  clayWallMat.color.set('#b8895d');
  clayWallMat.roughness = 0.92;
  clayWallMat.name = 'terracotta';

  const southBlock = buildJudahBlock(terrainMat, clayWallMat);
  const northBlock = buildIsraelBlock(terrainMat, clayWallMat);
  southBlock.position.y = shiftY;
  northBlock.position.y = shiftY;
  root.add(southBlock, northBlock);

  // Pin 1: JERUSALEM (points west/left so the snapped red thread stays clearly visible!)
  const jP = project(31.7767, 35.2345);
  const jY = elevToY(sampleElevationM(31.7767, 35.2345), EFF_EXAG);
  const flagJer = buildPinFlag({ title: 'JERUSALEM', sub: 'Judah', pinColor: '#d6a640', flagSide: -1, flagTint: '#f2e6cc', tall: 0.30 });
  flagJer.position.set(jP.x, jY, jP.z);
  flagJer.rotation.y = 0.22;
  southBlock.add(flagJer);

  // Pin 2: SHECHEM (moves with northBlock)
  const sP = project(32.2139, 35.2819);
  const sY = elevToY(sampleElevationM(32.2139, 35.2819), EFF_EXAG);
  const flagShe = buildPinFlag({ title: 'SHECHEM', sub: 'All Israel', pinColor: '#8b2c3a', flagSide: -1, flagTint: '#f2e6cc', tall: 0.30 });
  flagShe.position.set(sP.x, sY, sP.z);
  flagShe.rotation.y = 0.22;
  northBlock.add(flagShe);

  // Pin 3: "10 TRIBES" (no "gone" subtitle — the broken land says it!)
  const iP = project(32.66, 35.34);
  const iY = elevToY(sampleElevationM(32.66, 35.34), EFF_EXAG);
  const flagTen = buildPinFlag({ title: '10 TRIBES', sub: '', pinColor: '#2c538c', flagSide: 1, flagTint: '#e6ecf2', inkColor: '#1d2d45', tall: 0.28 });
  flagTen.position.set(iP.x, iY, iP.z);
  flagTen.rotation.y = 0.22;
  northBlock.add(flagTen);

  // Red woven thread split seamlessly right at the E-W fracture line (zero pre-split notch!)
  const threadMat = mat('crimson').clone();
  threadMat.emissive = new THREE.Color('#3b0a12');
  threadMat.emissiveIntensity = 0.28;

  const southPts = [
    [31.7767, 35.2345],
    [31.865, 35.239],
    [THREAD_CRACK_LAT, THREAD_CRACK_LON],
  ].map(([la, lo]) => {
    const p = project(la, lo);
    return new THREE.Vector3(p.x, elevToY(sampleElevationM(la, lo), EFF_EXAG) + 0.024, p.z);
  });
  const southGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(southPts), 24, 0.017, 8, false);
  const southThread = new THREE.Mesh(southGeo, threadMat);
  southBlock.add(southThread);

  const northPts = [
    [THREAD_CRACK_LAT, THREAD_CRACK_LON],
    [32.085, 35.264],
    [32.2139, 35.2819],
  ].map(([la, lo]) => {
    const p = project(la, lo);
    return new THREE.Vector3(p.x, elevToY(sampleElevationM(la, lo), EFF_EXAG) + 0.024, p.z);
  });
  const northGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(northPts), 24, 0.017, 8, false);
  const northThread = new THREE.Mesh(northGeo, threadMat);
  northBlock.add(northThread);

  // Collect vertical clay walls on inner fracture to prevent 1px dark hairline before t=4.25
  const crackWalls = [];
  for (const b of [southBlock, northBlock]) {
    b.traverse(obj => { if (obj.isMesh && obj.material === clayWallMat) crackWalls.push(obj); });
  }

  // Frame with generous side margins so 1.33x portrait flags never touch screen edges and Jordan/Dead Sea rift shines!
  const camStart = isWide
    ? { pos: [1.35, 2.55, 1.85], tgt: [0.08, 0.16, -0.35] }
    : { pos: [0.95, 3.60, 2.50], tgt: [0.00, 0.16, -0.35] };
  const camEnd = isWide
    ? { pos: [0.92, 2.25, 1.56], tgt: [0.04, 0.20, -0.34] }
    : { pos: [0.38, 3.48, 2.28], tgt: [-0.04, 0.20, -0.32] };

  function seek(t, cam) {
    t = Math.max(0, Math.min(8.0, t));
    const moveU = eIO(t / 7.2);
    if (cam) {
      cam.position.set(
        THREE.MathUtils.lerp(camStart.pos[0], camEnd.pos[0], moveU),
        THREE.MathUtils.lerp(camStart.pos[1], camEnd.pos[1], moveU),
        THREE.MathUtils.lerp(camStart.pos[2], camEnd.pos[2], moveU)
      );
      cam.lookAt(
        THREE.MathUtils.lerp(camStart.tgt[0], camEnd.tgt[0], moveU),
        THREE.MathUtils.lerp(camStart.tgt[1], camEnd.tgt[1], moveU),
        THREE.MathUtils.lerp(camStart.tgt[2], camEnd.tgt[2], moveU)
      );
    }

    const jA = eOut((t - 0.15) / 0.45);
    flagJer.scale.setScalar(Math.max(0.001, jA * baseFlagScale));
    flagJer.visible = jA > 0.02;

    const sA = eOut((t - 0.95) / 0.45);
    flagShe.scale.setScalar(Math.max(0.001, sA * baseFlagScale));
    flagShe.visible = sA > 0.02;

    const tenA = eOut((t - 4.75) / 0.50);
    flagTen.scale.setScalar(Math.max(0.001, tenA * baseFlagScale));
    flagTen.visible = tenA > 0.02;

    // Red thread draws Jerusalem -> crack -> Shechem (t = 1.6..3.8s)
    const rSouth = eIO((t - 1.6) / 1.1);
    const rNorth = eIO((t - 2.65) / 1.15);
    southGeo.setDrawRange(0, Math.floor((southGeo.index.count * rSouth) / 3) * 3);
    southThread.visible = rSouth > 0.01;
    northGeo.setDrawRange(0, Math.floor((northGeo.index.count * rNorth) / 3) * 3);
    northThread.visible = rNorth > 0.01;

    // Balanced separation: Judah slides SW while Israel+Transjordan lifts slightly N-NE -> huge L-chasm, clears east bezel!
    const split = eIO((t - 4.25) / 1.85);
    for (const cw of crackWalls) cw.visible = split > 0.005;
    southBlock.position.set(
      -0.085 * split,
      shiftY,
      0.048 * split
    );
    northBlock.position.set(
      0.015 * split,
      shiftY + 0.070 * split,
      -0.088 * split
    );
    northBlock.rotation.set(-0.014 * split, -0.006 * split, 0.004 * split);
  }

  return {
    group: root,
    camera: { position: camStart.pos, target: camStart.tgt, fov: isWide ? 36 : 42 },
    duration: 8.0,
    seek,
  };
}
