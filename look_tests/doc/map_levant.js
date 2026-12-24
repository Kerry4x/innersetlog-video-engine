import * as THREE from 'three';
import { mat } from '../world/materials.js';
import { LEVANT_DEM } from './data/levant_dem.js';
import { LEVANT_WATER } from './data/levant_water.js';

export const SPEC = {
  name: 'Levant carved clay relief map',
  role: 'stands on',
  size: [3.08, 0.36, 5.33],
  source: 'PUBLIC DOMAIN: AWS Open Data Terrain Tiles (Terrarium, SRTM/GMTED/ETOPO) + Natural Earth 10m rivers & lakes. Heights exaggerated 4x (configurable). No labels baked in.',
  by: 'antigravity',
};

// Map scale: 1 world unit (m) = 100 km horizontally (264 km wide x 489 km tall -> 2.64 m x 4.89 m tabletop!)
const MAP_W = 2.64;
const MAP_H = 4.89;
const SEA_LOCAL_Y = 0.145;  // sea level (0 m) sits cleanly above base backing slab (0.054)

export function project(lat, lon) {
  const u = (lon - LEVANT_DEM.lonMin) / (LEVANT_DEM.lonMax - LEVANT_DEM.lonMin);
  const v = (LEVANT_DEM.latMax - lat) / (LEVANT_DEM.latMax - LEVANT_DEM.latMin);
  return { x: (u - 0.5) * MAP_W, z: (v - 0.5) * MAP_H };
}

export function sampleElevationM(lat, lon) {
  const { nx, ny, h, lonMin, lonMax, latMin, latMax } = LEVANT_DEM;
  const fx = THREE.MathUtils.clamp(((lon - lonMin) / (lonMax - lonMin)) * (nx - 1), 0, nx - 1.0001);
  const fy = THREE.MathUtils.clamp(((latMax - lat) / (latMax - latMin)) * (ny - 1), 0, ny - 1.0001);
  const ix = Math.floor(fx), iy = Math.floor(fy);
  const dx = fx - ix, dy = fy - iy;
  const a = h[iy * nx + ix], b = h[iy * nx + ix + 1];
  const c = h[(iy + 1) * nx + ix], d = h[(iy + 1) * nx + ix + 1];
  return a * (1 - dx) * (1 - dy) + b * dx * (1 - dy) + c * (1 - dx) * dy + d * dx * dy;
}

// Convert real metres elevation -> local Y above base bottom (exaggeration=4 => 1 km = 0.04 m above sea level)
export function elevToY(elevM, exaggeration = 4.0) {
  // Clamp deep ocean bathymetry mildly at -650 m so floor stays safely above wood slab (0.054)
  const clamped = Math.max(-650, elevM);
  return SEA_LOCAL_Y + (clamped / 100000) * exaggeration;
}

function buildWaterPolygon(pts, yLevel, material, name) {
  const shape = new THREE.Shape();
  pts.forEach(([lat, lon], idx) => {
    const { x, z } = project(lat, lon);
    if (idx === 0) shape.moveTo(x, -z);
    else shape.lineTo(x, -z);
  });
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape, 4);
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.y = yLevel;
  mesh.name = name;
  mesh.receiveShadow = true;
  return mesh;
}

function buildTableFrame(woodMat, darkWoodMat) {
  const g = new THREE.Group();
  g.name = 'Map table frame';
  const rim = 0.19;
  const outerW = MAP_W + rim * 2;
  const outerH = MAP_H + rim * 2;
  const r = 0.08;

  // Rounded-rect outer backing slab strictly from y = 0 up to y = 0.054 (never touches water!)
  const slab = new THREE.Shape();
  const hw = outerW / 2, hh = outerH / 2;
  slab.moveTo(-hw + r, -hh);
  slab.lineTo(hw - r, -hh);
  slab.quadraticCurveTo(hw, -hh, hw, -hh + r);
  slab.lineTo(hw, hh - r);
  slab.quadraticCurveTo(hw, hh, hw - r, hh);
  slab.lineTo(-hw + r, hh);
  slab.quadraticCurveTo(-hw, hh, -hw, hh - r);
  slab.lineTo(-hw, -hh + r);
  slab.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const baseGeo = new THREE.ExtrudeGeometry(slab, {
    depth: 0.042,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.010,
    bevelSegments: 2,
    curveSegments: 10,
  });
  baseGeo.rotateX(Math.PI / 2);
  baseGeo.computeVertexNormals();
  const baseMesh = new THREE.Mesh(baseGeo, darkWoodMat);
  baseMesh.position.y = 0.048;
  baseMesh.receiveShadow = true;
  baseMesh.castShadow = true;
  g.add(baseMesh);

  // Outer carved cedar lip frame surrounding the terrain cleanly above sea level
  const railH = 0.195;
  const hole = new THREE.Path();
  const iw = MAP_W / 2, ih = MAP_H / 2;
  hole.moveTo(-iw, -ih);
  hole.lineTo(iw, -ih);
  hole.lineTo(iw, ih);
  hole.lineTo(-iw, ih);
  hole.closePath();

  const frameShape = slab.clone();
  frameShape.holes.push(hole);
  const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
    depth: railH,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.014,
    bevelSegments: 2,
    curveSegments: 10,
  });
  frameGeo.rotateX(Math.PI / 2);
  frameGeo.computeVertexNormals();
  const frameMesh = new THREE.Mesh(frameGeo, woodMat);
  frameMesh.position.y = railH + 0.016;
  frameMesh.receiveShadow = true;
  frameMesh.castShadow = true;
  g.add(frameMesh);

  return g;
}

export function build({ seed = 1, aspect = 9 / 16, exaggeration = 4.0 } = {}) {
  const root = new THREE.Group();
  root.name = 'Levant relief map';

  const woodMat = mat('cedar').clone(); woodMat.name = 'cedar';
  const darkWoodMat = mat('cedar_dark').clone(); darkWoodMat.name = 'cedar_dark';

  // Build watertight carved terrain relief mesh directly from real DEM grid
  const { nx, ny, h, lonMin, lonMax, latMin, latMax } = LEVANT_DEM;
  const positions = [];
  const uvs = [];
  const colors = [];
  const indices = [];

  const terrainMat = mat('limestone').clone();
  terrainMat.vertexColors = true;
  terrainMat.roughness = 0.92;
  terrainMat.bumpScale = 0.18;
  terrainMat.name = 'limestone';
  const baseCol = terrainMat.color;

  // Hand-crafted muted clay hypsometric palette matching our world materials (never bright neon atlas!)
  const cSeaBed = new THREE.Color('#4a6e75');
  const cRift = new THREE.Color('#9c7b57');      // Jordan Rift Valley below sea level
  const cCoast = new THREE.Color('#cfb990');     // Coastal plain / Shephelah
  const cHill = new THREE.Color('#b69e6d');      // Central Judean / Samaritan hill country
  const cHigh = new THREE.Color('#94865c');      // Olive-limestone upper ridge
  const cPeak = new THREE.Color('#e2dac8');      // High Hermon / Anti-Lebanon pale limestone
  const cEast = new THREE.Color('#c4a476');      // Warm Transjordan / desert steppe
  const cTmp = new THREE.Color();

  const waterScaleY = exaggeration * 2.2; // subtle readable relief depth (4x base + crisp raking contrast)
  const effExag = Math.max(4.0, exaggeration);

  for (let j = 0; j < ny; j++) {
    const v = j / (ny - 1);
    const lat = THREE.MathUtils.lerp(latMax, latMin, v);
    for (let i = 0; i < nx; i++) {
      const u = i / (nx - 1);
      const lon = THREE.MathUtils.lerp(lonMin, lonMax, u);
      const elev = h[j * nx + i];
      const { x, z } = project(lat, lon);
      const y = elevToY(elev, effExag);

      positions.push(x, y, z);
      uvs.push(u * 2, v * 3);

      // Blend muted clay hypsometric tint strictly by real metres elevation + East/West aridity
      if (elev < -5 && lon < 35.1) {
        cTmp.copy(cSeaBed);
      } else if (elev < -5) {
        // Jordan Rift Valley (genuinely below sea level!)
        cTmp.copy(cRift).lerp(cCoast, THREE.MathUtils.smoothstep(elev, -420, -10));
      } else if (elev < 280) {
        cTmp.copy(cCoast).lerp(cHill, THREE.MathUtils.smoothstep(elev, 0, 280));
      } else if (elev < 820) {
        cTmp.copy(cHill).lerp(cHigh, THREE.MathUtils.smoothstep(elev, 280, 820));
      } else {
        cTmp.copy(cHigh).lerp(cPeak, THREE.MathUtils.smoothstep(elev, 900, 2450));
      }
      // Subtle warmer steppe tint east of the Jordan Valley (lon > 35.8)
      if (elev > 150 && lon > 35.75) {
        cTmp.lerp(cEast, THREE.MathUtils.smoothstep(lon, 35.75, 36.5) * 0.42);
      }

      colors.push(cTmp.r / baseCol.r, cTmp.g / baseCol.g, cTmp.b / baseCol.b);

      if (j < ny - 1 && i < nx - 1) {
        const a = j * nx + i;
        indices.push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1);
      }
    }
  }

  // Close sides down to y = 0.04 inside table frame so terrain block is solid
  const rim = [];
  for (let i = 0; i < nx - 1; i++) rim.push(i);
  for (let j = 0; j < ny - 1; j++) rim.push(j * nx + (nx - 1));
  for (let i = nx - 1; i > 0; i--) rim.push((ny - 1) * nx + i);
  for (let j = ny - 1; j > 0; j--) rim.push(j * nx);

  const botStart = positions.length / 3;
  for (const p of rim) {
    positions.push(positions[p * 3], 0.02, positions[p * 3 + 2]);
    uvs.push(uvs[p * 2], uvs[p * 2 + 1]);
    colors.push(colors[p * 3] * 0.8, colors[p * 3 + 1] * 0.8, colors[p * 3 + 2] * 0.8);
  }
  for (let k = 0; k < rim.length; k++) {
    const n = (k + 1) % rim.length;
    indices.push(rim[k], botStart + k, rim[n], botStart + k, botStart + n, rim[n]);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const terrain = new THREE.Mesh(geo, terrainMat);
  terrain.name = 'Levant terrain relief';
  terrain.castShadow = true;
  terrain.receiveShadow = true;
  root.add(terrain);

  // Flat sea-level water material (matte-satin painted clay/resin — zero plastic glare!)
  const seaMat = mat('water').clone();
  seaMat.color.set('#386370');
  seaMat.roughness = 0.80;
  seaMat.metalness = 0.0;
  seaMat.name = 'water';

  // Mediterranean coast east-bound curve (stays cleanly inland of the shore, well west of the Jordan Rift & Arava!)
  const medCoastLimit = lat => {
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
  };
  // Build custom Mediterranean water strip following real coastline lon (zero Arava flood, zero north seam!)
  const medShape = new THREE.Shape();
  const medNW = project(LEVANT_DEM.latMax, LEVANT_DEM.lonMin);
  medShape.moveTo(medNW.x, -medNW.z);
  for (let s = 0; s <= 40; s++) {
    const lat = THREE.MathUtils.lerp(LEVANT_DEM.latMax, 31.10, s / 40);
    const pt = project(lat, medCoastLimit(lat));
    medShape.lineTo(pt.x, -pt.z);
  }
  const medSW = project(31.10, LEVANT_DEM.lonMin);
  medShape.lineTo(medSW.x, -medSW.z);
  medShape.closePath();
  const medGeo = new THREE.ShapeGeometry(medShape, 4);
  medGeo.rotateX(-Math.PI / 2);
  const med = new THREE.Mesh(medGeo, seaMat);
  med.position.y = SEA_LOCAL_Y + 0.002;
  med.name = 'Mediterranean Sea (0 m)';
  root.add(med);

  // Gulf of Aqaba / Red Sea water (southern tip only, at real 0 m sea level!)
  const redGeo = new THREE.PlaneGeometry(0.42, 0.42, 1, 1);
  redGeo.rotateX(-Math.PI / 2);
  const redSea = new THREE.Mesh(redGeo, seaMat);
  const aq = project(29.42, 34.96);
  redSea.position.set(aq.x, SEA_LOCAL_Y + 0.002, aq.z);
  redSea.name = 'Red Sea / Gulf of Aqaba (0 m)';
  root.add(redSea);

  // Recessed inland water lakes at their TRUE below-sea-level elevations!
  const lakeMat = mat('water').clone();
  lakeMat.color.set('#376d7e');
  lakeMat.roughness = 0.72;
  lakeMat.metalness = 0.0;
  lakeMat.name = 'water';
  for (const lk of LEVANT_WATER.lakes) {
    const isDead = /dead/i.test(lk.name);
    const isGal = /galilee/i.test(lk.name);
    const elevM = isDead ? -415 : (isGal ? -212 : 0);
    const yLk = elevToY(elevM, effExag) + 0.006;
    root.add(buildWaterPolygon(lk.pts, yLk, lakeMat, `${lk.name} (${elevM} m)`));
  }

  // Real Natural Earth 10m Jordan River hugging the Rift Valley floor (skip lake centerline connectors!)
  const rivMat = mat('water').clone();
  rivMat.color.set('#447c8e');
  rivMat.roughness = 0.75;
  rivMat.metalness = 0.0;
  rivMat.name = 'water';
  for (const rv of LEVANT_WATER.rivers) {
    if (!rv.pts || rv.pts.length < 2) continue;
    const midLat = rv.pts[Math.floor(rv.pts.length / 2)][0];
    // Natural Earth includes centerline segments straight through Galilee (32.72–32.90) & Dead Sea (31.32–31.77)
    if (midLat > 32.715 && midLat < 32.905) continue;
    if (midLat > 31.31 && midLat < 31.77) continue;
    const cPts = rv.pts.map(([lat, lon]) => {
      const { x, z } = project(lat, lon);
      const y = elevToY(sampleElevationM(lat, lon), effExag) + 0.010;
      return new THREE.Vector3(x, y, z);
    });
    const curve = new THREE.CatmullRomCurve3(cPts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(12, rv.pts.length * 2), 0.009, 6, false), rivMat);
    tube.name = 'Jordan River';
    root.add(tube);
  }

  // Bevelled cedar map table frame enclosing the terrain block
  root.add(buildTableFrame(woodMat, darkWoodMat));

  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const shiftY = -box.min.y;
  root.children.forEach(ch => { ch.position.y += shiftY; });

  const surfaceY = (lat, lon) => elevToY(sampleElevationM(lat, lon), effExag) + shiftY;
  const deadSeaY = elevToY(-415, effExag) + shiftY;
  const seaLevelY = SEA_LOCAL_Y + shiftY;

  const isWide = aspect > 1.2;
  const camPos = isWide ? [2.85, 3.05, 4.15] : [1.35, 5.15, 5.55];
  const camTarget = [0.0, 0.16, 0.0];

  return {
    group: root,
    camera: { position: camPos, target: camTarget, fov: isWide ? 36 : 42 },
    duration: 4.0,
    helpers: { project, surfaceY, sampleElevationM, seaLevelY, deadSeaY, exaggeration: effExag, MAP_W, MAP_H },
    seek() { /* static relief base */ },
  };
}
