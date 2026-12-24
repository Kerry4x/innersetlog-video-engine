// A03 (CHANGE): Physical carved clay Levant map that cracks apart between Jerusalem and Shechem!
// - Zero 2D HUD overlays, zero elevation labels, zero Damascus, zero on-screen source line.
// - Labels are physical 3D parchment flags mounted on brass pins (<= 3 visible at once).
// - Camera pushes in from wider Levant to Dan–Beersheba so the split fills 9:16 cleanly.
// - Northern clay block (Israel) lifts and slides away; the red thread physically snaps across the crack.
import * as THREE from 'three';
import { mat } from '../world/materials.js';
import { LEVANT_DEM } from './data/levant_dem.js';
import { LEVANT_WATER } from './data/levant_water.js';
import { build as buildLevant, project, sampleElevationM, elevToY } from './map_levant.js';

export const SPEC = {
  name: 'Levant story map — physical split & 3D pin flags (1 Kings 12:19-20)',
  source: 'TEXT: 1 Kings 12:1, 16-20 (KJV). TERRAIN: AWS Open Data Terrain Tiles (Terrarium, SRTM/GMTED/ETOPO) + Natural Earth 10m rivers & lakes (public domain). Fault line between Jerusalem and Shechem is schematic/approximate (symbolic split of the ten tribes, not a geological fault).',
  by: 'antigravity',
};

const MAP_W = 2.64;
const MAP_H = 4.89;
const SEA_LOCAL_Y = 0.145;
const EFF_EXAG = 4.4;
const BASE_Y = 0.04; // bottom of carved clay slab walls inside the cedar frame

// Organic fracture line running strictly between Jerusalem (31.78 N) and Shechem (32.21 N)
const crackLat = lon => 31.95 + 0.052 * Math.sin((lon - 34.85) * 3.8) + 0.022 * Math.cos((lon - 35.15) * 8.2);
const THREAD_CRACK_LON = 35.24;
const THREAD_CRACK_LAT = crackLat(THREAD_CRACK_LON);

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
 * Builds one solid watertight carved clay half of the Levant relief map (either north of the fault or south),
 * complete with vertical carved clay walls along all 4 edges including the exposed fracture cliff!
 */
function buildClayHalf(isNorth, terrainMat, clayWallMat) {
  const grp = new THREE.Group();
  grp.name = isNorth ? 'Northern clay block (Israel)' : 'Southern clay block (Judah)';
  const { nx, lonMin, lonMax, latMin, latMax } = LEVANT_DEM;
  const rows = 54;
  const cols = nx;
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
      const lon = THREE.MathUtils.lerp(lonMin, lonMax, u);
      const cLat = crackLat(lon);
      // North slab goes from latMax (j=0) down to crackLat(lon) (j=rows-1)
      // South slab goes from crackLat(lon) (j=0) down to latMin (j=rows-1)
      const lat = isNorth
        ? THREE.MathUtils.lerp(latMax, cLat, v)
        : THREE.MathUtils.lerp(cLat, latMin, v);
      const elev = sampleElevationM(lat, lon);
      const { x, z } = project(lat, lon);
      const y = elevToY(elev, EFF_EXAG);
      positions.push(x, y, z);
      uvs.push(u * 2, ((latMax - lat) / (latMax - latMin)) * 3);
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

  // Solid side walls around the full perimeter (gives real clay block thickness inside the crack!)
  const rim = [];
  for (let i = 0; i < cols - 1; i++) rim.push(i);
  for (let j = 0; j < rows - 1; j++) rim.push(j * cols + (cols - 1));
  for (let i = cols - 1; i > 0; i--) rim.push((rows - 1) * cols + i);
  for (let j = rows - 1; j > 0; j--) rim.push(j * cols);

  const wPos = [];
  const wIdx = [];
  for (let k = 0; k < rim.length; k++) {
    const a = rim[k];
    const b = rim[(k + 1) % rim.length];
    const ax = positions[a * 3], ay = positions[a * 3 + 1], az = positions[a * 3 + 2];
    const bx = positions[b * 3], by = positions[b * 3 + 1], bz = positions[b * 3 + 2];
    const base = wPos.length / 3;
    wPos.push(ax, ay, az, bx, by, bz, ax, BASE_Y, az, bx, BASE_Y, bz);
    wIdx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
  }
  const wallGeo = new THREE.BufferGeometry();
  wallGeo.setAttribute('position', new THREE.Float32BufferAttribute(wPos, 3));
  wallGeo.setIndex(wIdx);
  wallGeo.computeVertexNormals();
  const wallMesh = new THREE.Mesh(wallGeo, clayWallMat);
  wallMesh.castShadow = true;
  wallMesh.receiveShadow = true;
  grp.add(wallMesh);

  // Add the clipped Mediterranean Sea slice belonging to this block
  const seaMat = mat('water').clone();
  seaMat.color.set('#386370');
  seaMat.roughness = 0.78;
  seaMat.metalness = 0.0;
  const latHi = isNorth ? latMax : crackLat(LEVANT_DEM.lonMin);
  const latLo = isNorth ? crackLat(LEVANT_DEM.lonMin) : 31.10;
  const shape = new THREE.Shape();
  const nw = project(latHi, LEVANT_DEM.lonMin);
  shape.moveTo(nw.x, -nw.z);
  if (!isNorth) {
    // Follow crack along top edge of southern sea slice
    for (let s = 1; s <= 16; s++) {
      const lon = THREE.MathUtils.lerp(LEVANT_DEM.lonMin, medCoastLimit(crackLat(LEVANT_DEM.lonMin)), s / 16);
      const p = project(crackLat(lon), lon);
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
      const lon = THREE.MathUtils.lerp(LEVANT_DEM.lonMin, medCoastLimit(crackLat(LEVANT_DEM.lonMin)), s / 16);
      const p = project(crackLat(lon), lon);
      shape.lineTo(p.x, -p.z);
    }
  } else {
    const sw = project(latLo, LEVANT_DEM.lonMin);
    shape.lineTo(sw.x, -sw.z);
  }
  shape.closePath();
  const mGeo = new THREE.ShapeGeometry(shape, 4);
  mGeo.rotateX(-Math.PI / 2);
  const medMesh = new THREE.Mesh(mGeo, seaMat);
  medMesh.position.y = SEA_LOCAL_Y + 0.002;
  grp.add(medMesh);

  // Subtle colored wash along land inside each block so the two halves read distinct even from afar
  const lakeMat = mat('water').clone();
  lakeMat.color.set('#376d7e');
  lakeMat.roughness = 0.72;
  lakeMat.metalness = 0.0;
  for (const lk of LEVANT_WATER.lakes) {
    const isDead = /dead/i.test(lk.name);
    const isGal = /galilee/i.test(lk.name);
    if (isNorth && isDead) continue;
    if (!isNorth && isGal) continue;
    const elevM = isDead ? -415 : (isGal ? -212 : 0);
    const s2 = new THREE.Shape();
    lk.pts.forEach(([la, lo], idx) => {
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

  // Jordan River segments clipped cleanly to north/south blocks (skip lake centerline connectors!)
  const rivMat = mat('water').clone();
  rivMat.color.set('#447c8e');
  rivMat.roughness = 0.75;
  rivMat.metalness = 0.0;
  for (const rv of LEVANT_WATER.rivers) {
    if (!rv.pts || rv.pts.length < 2) continue;
    const midLat = rv.pts[Math.floor(rv.pts.length / 2)][0];
    if (midLat > 32.715 && midLat < 32.905) continue;
    if (midLat > 31.31 && midLat < 31.77) continue;
    const filtered = rv.pts.filter(([la, lo]) => isNorth ? la >= crackLat(lo) : la <= crackLat(lo));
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

  // Hand-inked parchment pennant texture
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 176;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = flagTint;
  ctx.fillRect(0, 0, cv.width, cv.height);
  // Subtle deckled ink border rule
  ctx.strokeStyle = 'rgba(72, 48, 28, 0.35)';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, cv.width - 20, cv.height - 20);
  // Colored accent stripe along pole edge
  ctx.fillStyle = pinColor;
  ctx.fillRect(flagSide > 0 ? 0 : cv.width - 18, 0, 18, cv.height);

  ctx.fillStyle = inkColor;
  ctx.textAlign = 'center';
  ctx.font = `700 ${sub ? 58 : 72}px Georgia, serif`;
  ctx.fillText(title, cv.width * 0.5 + (flagSide > 0 ? 8 : -8), sub ? 88 : 112);
  if (sub) {
    ctx.fillStyle = 'rgba(72, 48, 28, 0.78)';
    ctx.font = 'italic 600 34px Georgia, serif';
    ctx.fillText(sub, cv.width * 0.5 + (flagSide > 0 ? 8 : -8), 138);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const fw = 0.44, fh = 0.15, ft = 0.014;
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
  // Reuse A02's cedar table frame cleanly, hide its single-piece terrain & water inside the frame
  const base = buildLevant({ aspect, exaggeration: EFF_EXAG });
  const root = base.group;
  const shiftY = base.helpers.seaLevelY - SEA_LOCAL_Y;

  for (const ch of root.children) {
    if (ch.name === 'Map table frame') continue;
    ch.visible = false;
  }

  // Dark carved slate chasm floor underneath the split slabs so opening crack looks deep!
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
  clayWallMat.color.set('#9c7756');
  clayWallMat.roughness = 0.94;
  clayWallMat.name = 'terracotta';

  const southBlock = buildClayHalf(false, terrainMat, clayWallMat);
  const northBlock = buildClayHalf(true, terrainMat, clayWallMat);
  southBlock.position.y = shiftY;
  northBlock.position.y = shiftY;
  root.add(southBlock, northBlock);

  // Pin 1: JERUSALEM (flag points west/left so both snapped crimson thread ends show cleanly in the chasm!)
  const jP = project(31.7767, 35.2345);
  const jY = elevToY(sampleElevationM(31.7767, 35.2345), EFF_EXAG);
  const flagJer = buildPinFlag({ title: 'JERUSALEM', sub: 'Judah', pinColor: '#d6a640', flagSide: -1, flagTint: '#f2e6cc', tall: 0.30 });
  flagJer.position.set(jP.x, jY, jP.z);
  flagJer.rotation.y = 0.22;
  southBlock.add(flagJer);

  // Pin 2: SHECHEM (moves with northBlock!)
  const sP = project(32.2139, 35.2819);
  const sY = elevToY(sampleElevationM(32.2139, 35.2819), EFF_EXAG);
  const flagShe = buildPinFlag({ title: 'SHECHEM', sub: 'All Israel', pinColor: '#8b2c3a', flagSide: -1, flagTint: '#f2e6cc', tall: 0.30 });
  flagShe.position.set(sP.x, sY, sP.z);
  flagShe.rotation.y = 0.22;
  northBlock.add(flagShe);

  // Pin 3: "10 TRIBES" pennant appears only once the land cracks apart (<= 3 flags total!)
  const iP = project(32.68, 35.34);
  const iY = elevToY(sampleElevationM(32.68, 35.34), EFF_EXAG);
  const flagTen = buildPinFlag({ title: '10 TRIBES', sub: 'gone', pinColor: '#2c538c', flagSide: 1, flagTint: '#e6ecf2', inkColor: '#1d2d45', tall: 0.28 });
  flagTen.position.set(iP.x, iY, iP.z);
  flagTen.rotation.y = 0.22;
  northBlock.add(flagTen);

  // Red woven thread split right at the fault line so breaking the map SNAPS the thread physically!
  const threadMat = mat('crimson').clone();
  threadMat.emissive = new THREE.Color('#3b0a12');
  threadMat.emissiveIntensity = 0.28;

  const southPts = [
    [31.7767, 35.2345],
    [31.865, 35.232],
    [THREAD_CRACK_LAT - 0.002, THREAD_CRACK_LON],
  ].map(([la, lo]) => {
    const p = project(la, lo);
    return new THREE.Vector3(p.x, elevToY(sampleElevationM(la, lo), EFF_EXAG) + 0.024, p.z);
  });
  const southGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(southPts), 24, 0.017, 8, false);
  const southThread = new THREE.Mesh(southGeo, threadMat);
  southBlock.add(southThread);

  const northPts = [
    [THREAD_CRACK_LAT + 0.002, THREAD_CRACK_LON],
    [32.085, 35.268],
    [32.2139, 35.2819],
  ].map(([la, lo]) => {
    const p = project(la, lo);
    return new THREE.Vector3(p.x, elevToY(sampleElevationM(la, lo), EFF_EXAG) + 0.024, p.z);
  });
  const northGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(northPts), 24, 0.017, 8, false);
  const northThread = new THREE.Mesh(northGeo, threadMat);
  northBlock.add(northThread);

  // Camera: Dan (z=-1.89) to Beersheba (z=+0.33), center around z=-0.65!
  // Moves in purposefully while the red thread runs so the split fills the middle of 9:16!
  const isWide = aspect > 1.2;
  const camStart = isWide
    ? { pos: [1.35, 2.35, 1.55], tgt: [0.02, 0.18, -0.58] }
    : { pos: [0.85, 3.05, 1.95], tgt: [0.02, 0.18, -0.58] };
  const camEnd = isWide
    ? { pos: [0.75, 1.85, 0.92], tgt: [-0.04, 0.22, -0.66] }
    : { pos: [0.28, 2.86, 1.62], tgt: [-0.14, 0.22, -0.62] };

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

    // Flags pop up cleanly onto the clay relief (<= 3 at once)
    const jA = eOut((t - 0.15) / 0.45);
    flagJer.scale.setScalar(Math.max(0.001, jA));
    flagJer.visible = jA > 0.02;

    const sA = eOut((t - 0.95) / 0.45);
    flagShe.scale.setScalar(Math.max(0.001, sA));
    flagShe.visible = sA > 0.02;

    const tenA = eOut((t - 4.75) / 0.50);
    flagTen.scale.setScalar(Math.max(0.001, tenA));
    flagTen.visible = tenA > 0.02;

    // Red thread draws Jerusalem -> crack -> Shechem (t = 1.6..3.8s)
    const rSouth = eIO((t - 1.6) / 1.1);
    const rNorth = eIO((t - 2.65) / 1.15);
    southGeo.setDrawRange(0, Math.floor((southGeo.index.count * rSouth) / 3) * 3);
    southThread.visible = rSouth > 0.01;
    northGeo.setDrawRange(0, Math.floor((northGeo.index.count * rNorth) / 3) * 3);
    northThread.visible = rNorth > 0.01;

    // Physical separation! Northern clay slab lifts and slides slightly north-northwest, clearing bezel!
    const split = eIO((t - 4.25) / 1.85);
    northBlock.position.set(
      -0.05 * split,
      shiftY + 0.075 * split,
      -0.14 * split
    );
    northBlock.rotation.set(-0.020 * split, 0.014 * split, 0.008 * split);
  }

  return {
    group: root,
    camera: { position: camStart.pos, target: camStart.tgt, fov: isWide ? 36 : 42 },
    duration: 8.0,
    seek,
  };
}
