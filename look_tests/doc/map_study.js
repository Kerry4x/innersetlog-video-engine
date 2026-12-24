// STOP / L81 Craft Study: 30 x 30 cm carved plaster-and-clay relief tile (Jerusalem to the Dead Sea)
// Round 2 Museum Craft Upgrade:
// - Real SRTM/Terrarium elevation (31.38..31.92 N, 35.02..35.62 E) with authentic curved chisel-gouge tool marks
// - Burnt-umber wadi crevice wash + dry-brushed chalk ridge highlights + subtle plaster crazing & edge wear
// - Smoothly carved sunken gypsum basin + fine crystalline salt crust + poured glossy translucent resin Dead Sea
// - Hand-sculpted bevelled limestone miniature Jerusalem (RoundedBoxGeometry, vaulted domes, gold-leafed Temple)
// - "No New Thing" signature: recessed hammered-brass solar dial ("UNDER THE SUN") seated in a carved flat stone bed
//   with a 3D brass gnomon casting a real raking shadow + inlaid hammered-gold road wire + dark walnut museum tray.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from '../world/materials.js';
import { LEVANT_WATER } from './data/levant_water.js';
import { sampleElevationM } from './map_levant.js';

export const SPEC = {
  name: '30x30 cm craft relief study — Jerusalem to the Dead Sea',
  source: 'TERRAIN: AWS Open Data Terrain Tiles (Terrarium, SRTM/GMTED/ETOPO) + Natural Earth 10m Dead Sea & Jordan (public domain). Miniature Jerusalem & solar inlay: original craft study for No New Thing.',
  by: 'antigravity',
};

// Exact 30 x 30 cm tile represented at 1.80 x 1.80 scene units (scale 6:1 so shadows & bevels stay crisp)
const TILE = 1.80;
const HALF = TILE * 0.5;
const LAT_MIN = 31.38;
const LAT_MAX = 31.92;
const LON_MIN = 35.02;
const LON_MAX = 35.62;
const DEAD_SEA_ELEV = -415;

// Solar dial inlay center (NW quadrant — carved flat circular seat in the limestone relief)
const DIAL_LAT = 31.862;
const DIAL_LON = 35.098;

export function projectTile(lat, lon) {
  const u = (lon - LON_MIN) / (LON_MAX - LON_MIN);
  const v = (LAT_MAX - lat) / (LAT_MAX - LAT_MIN);
  return {
    x: (u - 0.5) * TILE,
    z: (v - 0.5) * TILE,
    u,
    v,
  };
}

// Exaggerated carved relief height (in scene units): Dead Sea (-415m) -> 0.052, Jerusalem (+780m) -> 0.278
function elevToTileY(elevM) {
  const norm = (elevM - (-430)) / (950 - (-430));
  return 0.048 + Math.max(0, norm) * 0.255;
}

const DIAL_POS = projectTile(DIAL_LAT, DIAL_LON);
const DIAL_SEAT_Y = elevToTileY(sampleElevationM(DIAL_LAT, DIAL_LON)) + 0.004;

// Smooth deterministic 2D value noise for hand-carved plaster wear & mineral grain
function hash2(ix, iy) {
  let n = (ix * 374761393 + iy * 668265263) ^ 0x5bf03635;
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
function noise2(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy), b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
  return (a + (b - a) * sx) + ((c + (d - c) * sx) - (a + (b - a) * sx)) * sy;
}
function fbm(x, y, oct = 4) {
  let v = 0, amp = 0.5, freq = 1;
  for (let i = 0; i < oct; i++) {
    v += amp * noise2(x * freq, y * freq);
    freq *= 2.03;
    amp *= 0.5;
  }
  return v;
}

function getDeadSeaPolys() {
  return LEVANT_WATER.lakes.filter(lk => /dead/i.test(lk.name)).map(lk => lk.pts);
}

function pointInPoly(lat, lon, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const yi = pts[i][0], xi = pts[i][1];
    const yj = pts[j][0], xj = pts[j][1];
    const intersect = ((yi > lat) !== (yj > lat)) && (lon < (xj - xi) * (lat - yi) / ((yj - yi) || 1e-9) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function distToPolyEdge(lat, lon, pts) {
  let minD = 999;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const dx = b[1] - a[1], dy = b[0] - a[0];
    const l2 = dx * dx + dy * dy || 1e-12;
    const t = Math.max(0, Math.min(1, ((lon - a[1]) * dx + (lat - a[0]) * dy) / l2));
    const px = a[1] + t * dx, py = a[0] + t * dy;
    const d = Math.hypot((lon - px) * 0.85, lat - py);
    if (d < minD) minD = d;
  }
  return minD;
}

// Ancient Jericho / Kidron descent road from Jerusalem (31.777, 35.235) down to Jericho plain & Dead Sea north shore
const ANCIENT_ROAD = [
  [31.778, 35.244],
  [31.784, 35.268],
  [31.792, 35.295],
  [31.805, 35.330],
  [31.816, 35.368],
  [31.832, 35.408],
  [31.848, 35.442],
  [31.856, 35.468],
  [31.825, 35.488],
  [31.788, 35.502],
  [31.766, 35.506],
];

function distToPolyline(lat, lon, pts) {
  let minD = 999;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const dx = b[1] - a[1], dy = b[0] - a[0];
    const l2 = dx * dx + dy * dy || 1e-12;
    const t = Math.max(0, Math.min(1, ((lon - a[1]) * dx + (lat - a[0]) * dy) / l2));
    const d = Math.hypot((lon - (a[1] + t * dx)) * 0.85, lat - (a[0] + t * dy));
    if (d < minD) minD = d;
  }
  return minD;
}

/**
 * Computes exact relief surface height at (lat, lon) including smooth Dead Sea basin,
 * carved flat circular seat for the solar dial, and clean outer frame seating.
 */
function sampleCraftHeight(lat, lon, u, v, deadPolys) {
  const x = (u - 0.5) * TILE;
  const z = (v - 0.5) * TILE;
  const elev = sampleElevationM(lat, lon);

  let inDead = false;
  let shoreD = 999;
  for (const poly of deadPolys) {
    if (pointInPoly(lat, lon, poly)) inDead = true;
    const d = distToPolyEdge(lat, lon, poly);
    if (d < shoreD) shoreD = d;
  }

  const waterY = elevToTileY(DEAD_SEA_ELEV);
  const signedShore = inDead ? -shoreD : shoreD;
  let y = elevToTileY(elev);

  // Smoothly blend shoreline into sunken gypsum basin (eliminates jagged staircase polygon teeth!)
  if (signedShore < 0.012) {
    const landBlend = THREE.MathUtils.smoothstep(signedShore, -0.002, 0.012);
    const basinDepth = THREE.MathUtils.smoothstep(-signedShore, 0.0, 0.032);
    const basinY = waterY - 0.004 - basinDepth * 0.034;
    y = THREE.MathUtils.lerp(basinY, Math.max(y, waterY + 0.004), landBlend);
  } else {
    // Organic hand-carved micro-undulation (NO repetitive sine zebra waves!)
    const chiselUndul = (fbm(u * 22, v * 22, 3) - 0.5) * 0.0045;
    y += chiselUndul;
  }

  // Flat circular carved limestone recess for the "No New Thing" brass solar dial inlay
  const dDial = Math.hypot(x - DIAL_POS.x, z - DIAL_POS.z);
  if (dDial < 0.155) {
    const tDial = THREE.MathUtils.smoothstep(dDial, 0.108, 0.155);
    y = THREE.MathUtils.lerp(DIAL_SEAT_Y, y, tDial);
  }

  // Gently seat the outer 3.5% perimeter into the walnut museum frame rabbet so it never bulges awkwardly
  const edgeD = Math.min(u, 1 - u, v, 1 - v);
  if (edgeD < 0.042 && !inDead) {
    const tEdge = THREE.MathUtils.smoothstep(edgeD, 0.0, 0.042);
    const cappedEdgeY = Math.min(y, 0.185);
    y = THREE.MathUtils.lerp(cappedEdgeY, y, tEdge);
  }

  return y;
}

/**
 * Generates high-resolution 1536x1536 hand-painted plaster Albedo, directional Chisel-Gouge Bump, and Wear Roughness maps.
 */
function buildCraftTextures(deadPolys) {
  const S = 1536;
  const albCv = document.createElement('canvas'); albCv.width = S; albCv.height = S;
  const bmpCv = document.createElement('canvas'); bmpCv.width = S; bmpCv.height = S;
  const rghCv = document.createElement('canvas'); rghCv.width = S; rghCv.height = S;

  const aCtx = albCv.getContext('2d');
  const bCtx = bmpCv.getContext('2d');
  const rCtx = rghCv.getContext('2d');

  const aImg = aCtx.createImageData(S, S);
  const bImg = bCtx.createImageData(S, S);
  const rImg = rCtx.createImageData(S, S);
  const aD = aImg.data, bD = bImg.data, rD = rImg.data;

  // Coarse elevation grid (256x256) for fast slope, curvature & wadi drainage wash
  const G = 256;
  const eGrid = new Float32Array((G + 1) * (G + 1));
  for (let gy = 0; gy <= G; gy++) {
    const lat = LAT_MAX - (gy / G) * (LAT_MAX - LAT_MIN);
    for (let gx = 0; gx <= G; gx++) {
      const lon = LON_MIN + (gx / G) * (LON_MAX - LON_MIN);
      eGrid[gy * (G + 1) + gx] = sampleElevationM(lat, lon);
    }
  }
  const sampleFast = (u, v) => {
    const fx = Math.max(0, Math.min(G - 0.001, u * G));
    const fy = Math.max(0, Math.min(G - 0.001, v * G));
    const ix = Math.floor(fx), iy = Math.floor(fy);
    const tx = fx - ix, ty = fy - iy;
    const i00 = iy * (G + 1) + ix;
    const e0 = eGrid[i00] + (eGrid[i00 + 1] - eGrid[i00]) * tx;
    const e1 = eGrid[i00 + G + 1] + (eGrid[i00 + G + 2] - eGrid[i00 + G + 1]) * tx;
    return e0 + (e1 - e0) * ty;
  };

  for (let py = 0; py < S; py++) {
    const v = py / (S - 1);
    const lat = LAT_MAX - v * (LAT_MAX - LAT_MIN);
    for (let px = 0; px < S; px++) {
      const u = px / (S - 1);
      const lon = LON_MIN + u * (LON_MAX - LON_MIN);
      const idx = (py * S + px) * 4;

      const e = sampleFast(u, v);
      const du = 1.6 / G, dv = 1.6 / G;
      const eL = sampleFast(u - du, v), eR = sampleFast(u + du, v);
      const eU = sampleFast(u, v - dv), eD = sampleFast(u, v + dv);
      const slope = Math.hypot(eR - eL, eD - eU) / 135.0;
      const curv = (e - 0.25 * (eL + eR + eU + eD)) / 36.0; // + = ridge crest, - = wadi gully!

      let inDead = false;
      let shoreD = 999;
      for (const poly of deadPolys) {
        if (pointInPoly(lat, lon, poly)) inDead = true;
        const d = distToPolyEdge(lat, lon, poly);
        if (d < shoreD) shoreD = d;
      }

      // Organic limestone & hand-worked plaster micro-texture (NO zebra contour stripes!)
      const clayBroad = (fbm(u * 18, v * 18, 3) - 0.5) * 2.0;
      const gougeFine = (fbm(u * 64, v * 64, 3) - 0.5) * 2.0;
      const mineralGrit = (noise2(u * 310, v * 310) - 0.5) * 2.0;
      const plasterPore = noise2(u * 195, v * 195) > 0.87 ? -0.42 : 0.0;

      let r, g, b;
      if (inDead) {
        // Sunken painted gypsum seabed visible THROUGH the poured translucent resin!
        const depthT = Math.min(1, shoreD / 0.044);
        // Bright translucent turquoise-gypsum shoal -> deep Prussian indigo-teal abyss
        r = THREE.MathUtils.lerp(182, 16, Math.pow(depthT, 0.65));
        g = THREE.MathUtils.lerp(212, 58, Math.pow(depthT, 0.72));
        b = THREE.MathUtils.lerp(204, 78, Math.pow(depthT, 0.78));
      } else {
        if (e < -250) {
          // Pale salty marl & gypsum shelves bordering the Dead Sea
          const t = THREE.MathUtils.clamp((e + 420) / 170, 0, 1);
          r = THREE.MathUtils.lerp(206, 182, t);
          g = THREE.MathUtils.lerp(194, 152, t);
          b = THREE.MathUtils.lerp(168, 114, t);
        } else if (e < 240) {
          // Parched Judean Wilderness escarpment (rich warm ochre-sienna clay)
          const t = THREE.MathUtils.clamp((e + 250) / 490, 0, 1);
          r = THREE.MathUtils.lerp(182, 178, t);
          g = THREE.MathUtils.lerp(152, 138, t);
          b = THREE.MathUtils.lerp(114, 94, t);
        } else {
          // Judean hill country around Jerusalem & Bethlehem (warm carved limestone + sage-olive dry-brush)
          const t = THREE.MathUtils.clamp((e - 240) / 600, 0, 1);
          r = THREE.MathUtils.lerp(178, 198, t);
          g = THREE.MathUtils.lerp(138, 178, t);
          b = THREE.MathUtils.lerp(94, 136, t);
          const olivePatch = THREE.MathUtils.smoothstep(fbm(u * 20, v * 20, 3), 0.42, 0.68) * (1 - Math.min(1, slope * 1.25)) * (lon < 35.30 ? 1 : 0.25);
          r = THREE.MathUtils.lerp(r, 98, olivePatch * 0.48);
          g = THREE.MathUtils.lerp(g, 114, olivePatch * 0.42);
          b = THREE.MathUtils.lerp(b, 72, olivePatch * 0.44);
        }

        // Rich frothy crystalline white salt-crust terrace hugging the Dead Sea waterline!
        if (shoreD < 0.015) {
          const saltNoise = fbm(u * 110, v * 110, 3);
          const saltT = THREE.MathUtils.clamp(1 - shoreD / (0.0085 + saltNoise * 0.007), 0, 1);
          r = THREE.MathUtils.lerp(r, 246, saltT * 0.92);
          g = THREE.MathUtils.lerp(g, 240, saltT * 0.92);
          b = THREE.MathUtils.lerp(b, 228, saltT * 0.92);
        }

        // 1) Deep burnt-umber artisan oil wash pooled in real wadis, valleys & steep carved slopes
        const valleyAO = THREE.MathUtils.clamp(-curv * 1.05 + slope * 0.56, 0, 1);
        const wash = valleyAO * 0.68;
        r = THREE.MathUtils.lerp(r, 56, wash);
        g = THREE.MathUtils.lerp(g, 34, wash);
        b = THREE.MathUtils.lerp(b, 18, wash);

        // 2) Dry-brushed warm ivory-chalk highlights on rubbed ridge crests
        const ridgeHL = THREE.MathUtils.clamp(curv * 0.92, 0, 1) * (0.45 + 0.55 * fbm(u * 38, v * 38, 2));
        r = THREE.MathUtils.lerp(r, 244, ridgeHL * 0.46);
        g = THREE.MathUtils.lerp(g, 232, ridgeHL * 0.44);
        b = THREE.MathUtils.lerp(b, 202, ridgeHL * 0.38);

        // 3) Warm rubbed terracotta edge wear along the outer 3% border
        const edgeD = Math.min(u, 1 - u, v, 1 - v);
        if (edgeD < 0.032) {
          const wear = THREE.MathUtils.clamp((0.032 - edgeD) / 0.032, 0, 1) * (0.35 + 0.65 * fbm(u * 35, v * 35, 2));
          r = THREE.MathUtils.lerp(r, 134, wear * 0.50);
          g = THREE.MathUtils.lerp(g, 84, wear * 0.50);
          b = THREE.MathUtils.lerp(b, 50, wear * 0.50);
        }
      }

      // Incised carved channel along the ancient Jerusalem-to-Jericho-Dead-Sea descent road
      const roadD = distToPolyline(lat, lon, ANCIENT_ROAD);
      let roadGroove = 0;
      if (!inDead && roadD < 0.0052) {
        roadGroove = 1 - roadD / 0.0052;
        r = THREE.MathUtils.lerp(r, 92, roadGroove * 0.52);
        g = THREE.MathUtils.lerp(g, 62, roadGroove * 0.52);
        b = THREE.MathUtils.lerp(b, 38, roadGroove * 0.52);
      }

      const micro = clayBroad * 6 + gougeFine * 6 + mineralGrit * 5;
      aD[idx] = Math.max(0, Math.min(255, r + micro));
      aD[idx + 1] = Math.max(0, Math.min(255, g + micro * 0.92));
      aD[idx + 2] = Math.max(0, Math.min(255, b + micro * 0.84));
      aD[idx + 3] = 255;

      // Base plaster & mineral grit bump (directional hand-chisel gouge strokes are drawn on top via Canvas2D!)
      let bmp = 128 + clayBroad * 14 + gougeFine * 22 + mineralGrit * 14 + plasterPore * 48 - roadGroove * 54;
      if (!inDead && shoreD < 0.013) bmp += Math.abs(mineralGrit) * 32; // crusty micro-crystalline salt rim
      if (inDead) bmp = 128 + mineralGrit * 5;
      const bVal = Math.max(0, Math.min(255, bmp));
      bD[idx] = bD[idx + 1] = bD[idx + 2] = bVal;
      bD[idx + 3] = 255;

      // Roughness map: matte crevices & salt crust, satin hand-rubbed ridge crests
      let rgh = 238 - THREE.MathUtils.clamp(curv * 0.60, 0, 1) * 62 + gougeFine * 10;
      if (!inDead && shoreD < 0.014) rgh = 252;
      const rVal = Math.max(150, Math.min(252, rgh));
      rD[idx] = rD[idx + 1] = rD[idx + 2] = rVal;
      rD[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  // AUTHENTIC HAND-CARVED CHISEL / GOUGE TOOL MARKS painted directly onto the bump & albedo canvases!
  // Short overlapping curved concave scoop strokes following the local slope contour (like a real wood/plaster gouge!)
  const rng = seeded(2026);
  for (let k = 0; k < 5400; k++) {
    const u = 0.03 + rng() * 0.94;
    const v = 0.03 + rng() * 0.94;
    const lat = LAT_MAX - v * (LAT_MAX - LAT_MIN);
    const lon = LON_MIN + u * (LON_MAX - LON_MIN);

    // Skip Dead Sea water & flat dial recess
    let skip = false;
    for (const poly of deadPolys) {
      if (pointInPoly(lat, lon, poly)) { skip = true; break; }
    }
    const tx = (u - 0.5) * TILE, tz = (v - 0.5) * TILE;
    if (skip || Math.hypot(tx - DIAL_POS.x, tz - DIAL_POS.z) < 0.125) continue;

    // Orient gouge stroke roughly perpendicular to local elevation gradient (how a sculptor carves contour facets!)
    const eL = sampleFast(u - 0.008, v), eR = sampleFast(u + 0.008, v);
    const eU = sampleFast(u, v - 0.008), eD = sampleFast(u, v + 0.008);
    const gradAng = Math.atan2(eD - eU, eR - eL) + Math.PI * 0.5 + (rng() - 0.5) * 0.45;

    const px = u * S, py = v * S;
    const len = 10 + rng() * 24;
    const lw = 2.0 + rng() * 3.8;
    const bend = (rng() - 0.5) * 6;
    const dx = Math.cos(gradAng) * len * 0.5;
    const dy = Math.sin(gradAng) * len * 0.5;
    const nx = -Math.sin(gradAng), ny = Math.cos(gradAng);

    // Concave scoop trough (dark) + crisp carved ridge lip (bright) on bump map
    bCtx.save();
    bCtx.lineCap = 'round';
    bCtx.strokeStyle = `rgba(62, 62, 62, ${0.18 + rng() * 0.24})`;
    bCtx.lineWidth = lw;
    bCtx.beginPath();
    bCtx.moveTo(px - dx, py - dy);
    bCtx.quadraticCurveTo(px + nx * bend, py + ny * bend, px + dx, py + dy);
    bCtx.stroke();

    bCtx.strokeStyle = `rgba(224, 224, 224, ${0.14 + rng() * 0.18})`;
    bCtx.lineWidth = lw * 0.55;
    bCtx.beginPath();
    bCtx.moveTo(px - dx + nx * lw * 0.55, py - dy + ny * lw * 0.55);
    bCtx.quadraticCurveTo(px + nx * (bend + lw * 0.55), py + ny * (bend + lw * 0.55), px + dx + nx * lw * 0.55, py + dy + ny * lw * 0.55);
    bCtx.stroke();
    bCtx.restore();

    // Faint dry-brush highlight / sepia catch on albedo for 30% of strokes
    if (k % 3 === 0) {
      aCtx.save();
      aCtx.lineCap = 'round';
      aCtx.strokeStyle = k % 6 === 0 ? 'rgba(248, 238, 212, 0.08)' : 'rgba(68, 44, 26, 0.09)';
      aCtx.lineWidth = lw * 0.75;
      aCtx.beginPath();
      aCtx.moveTo(px - dx, py - dy);
      aCtx.quadraticCurveTo(px + nx * bend, py + ny * bend, px + dx, py + dy);
      aCtx.stroke();
      aCtx.restore();
    }
  }

  // Hand-inked sepia cartographic annotations painted directly onto DRY plaster (NEVER on the sunken seabed!)
  aCtx.save();
  aCtx.strokeStyle = 'rgba(54, 34, 20, 0.44)';
  aCtx.lineWidth = 2.2;

  // Engraved hairline border ticks inside the tile perimeter
  const pad = 42;
  aCtx.strokeRect(pad, pad, S - pad * 2, S - pad * 2);
  for (let i = 1; i < 12; i++) {
    const p = pad + (i / 12) * (S - pad * 2);
    aCtx.beginPath();
    aCtx.moveTo(p, pad); aCtx.lineTo(p, pad + 11);
    aCtx.moveTo(p, S - pad); aCtx.lineTo(p, S - pad - 11);
    aCtx.moveTo(pad, p); aCtx.lineTo(pad + 11, p);
    aCtx.moveTo(S - pad, p); aCtx.lineTo(S - pad - 11, p);
    aCtx.stroke();
  }

  const labelAt = (lat, lon, text, font, angle = 0, color = 'rgba(46, 26, 14, 0.84)') => {
    const p = projectTile(lat, lon);
    const cx = p.u * S, cy = p.v * S;
    aCtx.save();
    aCtx.translate(cx, cy);
    aCtx.rotate(angle);
    aCtx.font = font;
    aCtx.textAlign = 'center';
    aCtx.fillStyle = color;
    aCtx.fillText(text, 0, 0);
    aCtx.restore();
  };

  labelAt(31.724, 35.192, 'JERUSALEM', '700 34px Georgia, serif', 0.02, 'rgba(42, 22, 12, 0.88)');
  labelAt(31.704, 35.192, '+780 m', 'italic 600 22px Georgia, serif', 0.02, 'rgba(72, 44, 24, 0.72)');
  labelAt(31.662, 35.330, 'JUDEAN WILDERNESS', 'italic 600 24px Georgia, serif', 0.30, 'rgba(64, 38, 20, 0.66)');
  labelAt(31.868, 35.448, 'JERICHO', '700 22px Georgia, serif', 0.0, 'rgba(54, 32, 16, 0.74)');
  // Place "SALT SEA" cleanly on the pale dry western marl bench (NO refractive double-ghosting under resin!)
  labelAt(31.545, 35.365, 'SALT SEA', 'italic 700 26px Georgia, serif', -0.04, 'rgba(54, 38, 26, 0.76)');
  labelAt(31.525, 35.365, '-415 m', 'italic 600 20px Georgia, serif', -0.04, 'rgba(72, 50, 32, 0.66)');

  aCtx.restore();

  const albedoMap = new THREE.CanvasTexture(albCv);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = 16;

  const bumpMap = new THREE.CanvasTexture(bmpCv);
  bumpMap.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(rghCv);
  roughnessMap.anisotropy = 8;

  return { albedoMap, bumpMap, roughnessMap };
}

/**
 * Builds the 30x30 cm sculpted relief terrain block with smooth Dead Sea basin & terracotta side walls.
 */
function buildReliefSlab(deadPolys, { albedoMap, bumpMap, roughnessMap }) {
  const grp = new THREE.Group();
  grp.name = 'Carved relief tile (30x30cm)';

  const N = 180; // crisp high-detail relief (~64k tris)
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let j = 0; j < N; j++) {
    const v = j / (N - 1);
    const lat = LAT_MAX - v * (LAT_MAX - LAT_MIN);
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1);
      const lon = LON_MIN + u * (LON_MAX - LON_MIN);
      const x = (u - 0.5) * TILE;
      const z = (v - 0.5) * TILE;
      const y = sampleCraftHeight(lat, lon, u, v, deadPolys);

      positions.push(x, y, z);
      uvs.push(u, 1 - v);
      if (j < N - 1 && i < N - 1) {
        const a = j * N + i;
        indices.push(a, a + N, a + 1, a + 1, a + N, a + N + 1);
      }
    }
  }

  const topGeo = new THREE.BufferGeometry();
  topGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  topGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  topGeo.setIndex(indices);
  topGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    map: albedoMap,
    bumpMap,
    bumpScale: 0.025,
    roughnessMap,
    roughness: 1.0,
    metalness: 0.0,
  });
  const topMesh = new THREE.Mesh(topGeo, terrainMat);
  topMesh.castShadow = true;
  topMesh.receiveShadow = true;
  grp.add(topMesh);

  // Solid terracotta-clay & plaster cross-section side walls down to y = 0
  const wPos = [];
  const wIdx = [];
  const pushStrip = (list) => {
    for (let k = 0; k < list.length - 1; k++) {
      const a = list[k], b = list[k + 1];
      const ax = positions[a * 3], ay = positions[a * 3 + 1], az = positions[a * 3 + 2];
      const bx = positions[b * 3], by = positions[b * 3 + 1], bz = positions[b * 3 + 2];
      const base = wPos.length / 3;
      wPos.push(ax, ay, az, bx, by, bz, ax, 0.0, az, bx, 0.0, bz);
      wIdx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  };
  const topEdge = [], rightEdge = [], botEdge = [], leftEdge = [];
  for (let i = 0; i < N; i++) topEdge.push(i);
  for (let j = 0; j < N; j++) rightEdge.push(j * N + (N - 1));
  for (let i = N - 1; i >= 0; i--) botEdge.push((N - 1) * N + i);
  for (let j = N - 1; j >= 0; j--) leftEdge.push(j * N);
  pushStrip(topEdge); pushStrip(rightEdge); pushStrip(botEdge); pushStrip(leftEdge);

  const wallGeo = new THREE.BufferGeometry();
  wallGeo.setAttribute('position', new THREE.Float32BufferAttribute(wPos, 3));
  wallGeo.setIndex(wIdx);
  wallGeo.computeVertexNormals();
  const clayEdgeMat = mat('terracotta').clone();
  clayEdgeMat.color.set('#a87952');
  clayEdgeMat.roughness = 0.94;
  const wallMesh = new THREE.Mesh(wallGeo, clayEdgeMat);
  wallMesh.castShadow = wallMesh.receiveShadow = true;
  grp.add(wallMesh);

  return grp;
}

/**
 * Builds the poured glossy translucent resin Dead Sea + continuous fine crystalline salt crust along the waterline!
 */
function buildTactileDeadSea(deadPolys) {
  const g = new THREE.Group();
  g.name = 'Poured resin Dead Sea & salt crust';
  const waterY = elevToTileY(DEAD_SEA_ELEV) + 0.0028;

  // High-res 1024x1024 poured-resin fluid heightfield -> true RGB tangent-space normalMap (for BOTH normalMap & clearcoatNormalMap!)
  const W = 1024;
  const hField = new Float32Array(W * W);
  const cc = document.createElement('canvas'); cc.width = W; cc.height = W;
  const cctx = cc.getContext('2d');
  const cimg = cctx.createImageData(W, W);

  for (let y = 0; y < W; y++) {
    const v = y / W;
    const lat = LAT_MAX - v * (LAT_MAX - LAT_MIN);
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const lon = LON_MIN + u * (LON_MAX - LON_MIN);
      const idx = (y * W + x) * 4;

      let shoreD = 999;
      for (const poly of deadPolys) {
        const d = distToPolyEdge(lat, lon, poly);
        if (d < shoreD) shoreD = d;
      }

      // Concentric shoreline resin meniscus rings + delicate poured-liquid swells & ripples
      const meniscus = Math.sin(shoreD * 620.0 + fbm(u * 22, v * 22, 3) * 3.2) * Math.exp(-shoreD * 34.0) * 0.85;
      const swell = Math.sin(u * 82 + v * 36 + fbm(u * 14, v * 14, 3) * 5.0) * 0.45
                  + Math.sin(u * 155 - v * 92 + fbm(u * 28, v * 28, 2) * 3.2) * 0.28
                  + (fbm(u * 48, v * 48, 3) - 0.5) * 0.55;
      hField[y * W + x] = meniscus + swell;

      // Layered poured-resin bathymetry: milky-turquoise mineral shoal rim -> rich jewel teal -> deep Prussian indigo abyss
      const dT = Math.min(1, shoreD / 0.052);
      const swirl = (fbm(u * 18, v * 18, 3) - 0.5) * 0.14;
      const t = THREE.MathUtils.clamp(Math.pow(dT, 0.58) + swirl, 0, 1);
      const foam = THREE.MathUtils.clamp(1 - shoreD / 0.0045, 0, 1) * (0.55 + 0.45 * fbm(u * 90, v * 90, 2));
      let cr = THREE.MathUtils.lerp(106, 12, t);
      let cg = THREE.MathUtils.lerp(182, 48, t);
      let cb = THREE.MathUtils.lerp(176, 66, t);
      cr = THREE.MathUtils.lerp(cr, 232, foam * 0.78);
      cg = THREE.MathUtils.lerp(cg, 238, foam * 0.78);
      cb = THREE.MathUtils.lerp(cb, 230, foam * 0.78);

      cimg.data[idx] = Math.max(0, Math.min(255, cr));
      cimg.data[idx + 1] = Math.max(0, Math.min(255, cg));
      cimg.data[idx + 2] = Math.max(0, Math.min(255, cb));
      cimg.data[idx + 3] = 255;
    }
  }
  cctx.putImageData(cimg, 0, 0);

  // Convert fluid heightfield into true RGB tangent-space normal map so clearcoat shimmers across liquid ripples!
  const rc = document.createElement('canvas'); rc.width = W; rc.height = W;
  const rctx = rc.getContext('2d');
  const rimg = rctx.createImageData(W, W);
  const strength = 2.6;
  for (let y = 0; y < W; y++) {
    const ym = Math.max(0, y - 1), yp = Math.min(W - 1, y + 1);
    for (let x = 0; x < W; x++) {
      const xm = Math.max(0, x - 1), xp = Math.min(W - 1, x + 1);
      const dx = (hField[y * W + xp] - hField[y * W + xm]) * strength;
      const dy = (hField[yp * W + x] - hField[ym * W + x]) * strength;
      const invLen = 1.0 / Math.hypot(dx, dy, 1.0);
      const idx = (y * W + x) * 4;
      rimg.data[idx] = Math.round(((-dx * invLen) * 0.5 + 0.5) * 255);
      rimg.data[idx + 1] = Math.round(((-dy * invLen) * 0.5 + 0.5) * 255);
      rimg.data[idx + 2] = Math.round(((1.0 * invLen) * 0.5 + 0.5) * 255);
      rimg.data[idx + 3] = 255;
    }
  }
  rctx.putImageData(rimg, 0, 0);

  const rippleNormalMap = new THREE.CanvasTexture(rc);
  rippleNormalMap.anisotropy = 8;
  const depthColorMap = new THREE.CanvasTexture(cc);
  depthColorMap.colorSpace = THREE.SRGBColorSpace;
  depthColorMap.anisotropy = 16;

  // Glossy poured tinted resin material — clearcoatNormalMap shatters specular reflection into liquid ripples!
  const resinMat = new THREE.MeshPhysicalMaterial({
    map: depthColorMap,
    roughness: 0.08,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    normalMap: rippleNormalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    clearcoatNormalMap: rippleNormalMap,
    clearcoatNormalScale: new THREE.Vector2(0.42, 0.42),
    transmission: 0.30,
    opacity: 0.92,
    transparent: true,
    ior: 1.49,
    thickness: 0.18,
  });

  // Delicate bright chalk-white fine salt crystals
  const saltMat = new THREE.MeshStandardMaterial({
    color: '#f6f1e6',
    roughness: 0.92,
    metalness: 0.0,
  });
  const rng = seeded(415);

  for (const pts of deadPolys) {
    const clipped = pts.map(([la, lo]) => [
      Math.max(LAT_MIN, Math.min(LAT_MAX, la)),
      Math.max(LON_MIN, Math.min(LON_MAX, lo)),
    ]);

    // Organically subdivide every shoreline segment so the Dead Sea coast curves naturally (zero straight polygon chords!)
    const dense = [];
    for (let i = 0; i < clipped.length; i++) {
      const a = clipped[i], b = clipped[(i + 1) % clipped.length];
      const onEdge = (la, lo) => la <= LAT_MIN + 0.002 || la >= LAT_MAX - 0.002 || lo >= LON_MAX - 0.002 || lo <= LON_MIN + 0.002;
      const segs = 6;
      for (let s = 0; s < segs; s++) {
        const t = s / segs;
        let la = a[0] + (b[0] - a[0]) * t;
        let lo = a[1] + (b[1] - a[1]) * t;
        if (!onEdge(la, lo) && s > 0) {
          const jitter = (fbm(lo * 45, la * 45, 2) - 0.5) * 0.0075;
          lo += jitter;
        }
        dense.push([la, lo]);
      }
    }

    const shape = new THREE.Shape();
    dense.forEach(([la, lo], i) => {
      const p = projectTile(la, lo);
      if (i === 0) shape.moveTo(p.x, -p.z); else shape.lineTo(p.x, -p.z);
    });
    shape.closePath();
    const geo = new THREE.ShapeGeometry(shape, 1);
    // Normalize ShapeGeometry UVs directly to tile [0..1] space so bathymetry & ripples align pixel-perfectly!
    const pos = geo.attributes.position;
    const uvAttr = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const pz = -pos.getY(i);
      const u = px / TILE + 0.5;
      const v = pz / TILE + 0.5;
      uvAttr.setXY(i, u, 1 - v);
    }
    uvAttr.needsUpdate = true;
    geo.rotateX(-Math.PI / 2);

    const mesh = new THREE.Mesh(geo, resinMat);
    mesh.position.y = waterY;
    mesh.receiveShadow = true;
    g.add(mesh);

    // Continuous fine frothy salt-crust crystals hugging EVERY segment of the carved shoreline!
    for (let i = 0; i < dense.length; i++) {
      const [la, lo] = dense[i];
      if (la <= LAT_MIN + 0.008 || la >= LAT_MAX - 0.008 || lo >= LON_MAX - 0.008) continue;
      const p = projectTile(la, lo);
      const count = 2 + Math.floor(rng() * 2);
      for (let k = 0; k < count; k++) {
        const r = 0.0018 + rng() * 0.0022;
        const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(r, 0), saltMat);
        crystal.scale.set(1.5 + rng() * 0.5, 0.25, 1.3 + rng() * 0.5);
        crystal.position.set(
          p.x + (rng() - 0.5) * 0.008,
          waterY + 0.0005,
          p.z + (rng() - 0.5) * 0.008
        );
        crystal.rotation.y = rng() * Math.PI * 2;
        g.add(crystal);
      }
    }
  }

  // Jordan River entering the north shore of the Dead Sea (subtle recessed deep-teal resin channel)
  const rivMat = new THREE.MeshPhysicalMaterial({
    color: '#1b5866',
    roughness: 0.16,
    clearcoat: 0.8,
    opacity: 0.88,
    transparent: true,
  });
  for (const rv of LEVANT_WATER.rivers) {
    if (!rv.pts || rv.pts.length < 2) continue;
    const midLat = rv.pts[Math.floor(rv.pts.length / 2)][0];
    if (midLat > 31.31 && midLat < 31.765) continue;
    const inside = rv.pts.filter(([la, lo]) => la >= 31.755 && la <= LAT_MAX && lo >= LON_MIN && lo <= LON_MAX);
    if (inside.length < 2) continue;
    const cPts = inside.map(([la, lo]) => {
      const p = projectTile(la, lo);
      return new THREE.Vector3(p.x, sampleCraftHeight(la, lo, p.u, p.v, deadPolys) + 0.0008, p.z);
    });
    const curve = new THREE.CatmullRomCurve3(cPts);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(12, inside.length * 3), 0.0042, 8, false), rivMat));
  }

  return g;
}

/**
 * Tiny hand-sculpted miniature walled city of Jerusalem:
 * EVERY block softly bevelled with RoundedBoxGeometry (zero sharp CG cubes, zero smooth cylinder pancake!),
 * vaulted miniature domes, eastern Kidron Gate, gold-leafed Temple Sanctuary & twin bronze pillars.
 */
function buildSculptedJerusalem(deadPolys) {
  const g = new THREE.Group();
  g.name = 'Sculpted miniature Jerusalem';
  const jLat = 31.7767, jLon = 35.2345;
  const p = projectTile(jLat, jLon);
  const y0 = sampleCraftHeight(jLat, jLon, p.u, p.v, deadPolys);
  g.position.set(p.x, y0 - 0.008, p.z);

  const ivoryStone = mat('ashlar').clone();
  ivoryStone.color.set('#ecddc0');
  ivoryStone.roughness = 0.84;

  const warmWall = mat('limestone').clone();
  warmWall.color.set('#d8c298');
  warmWall.roughness = 0.88;

  const ochreHouse = mat('terracotta_pale').clone();
  ochreHouse.color.set('#cea072');
  ochreHouse.roughness = 0.86;

  const clayRoof = mat('terracotta').clone();
  clayRoof.color.set('#ba8458');
  clayRoof.roughness = 0.88;

  const goldMat = mat('gold').clone();
  goldMat.color.set('#ecc052');
  goldMat.roughness = 0.28;
  goldMat.metalness = 0.78;

  const bronzeMat = mat('bronze').clone();
  bronzeMat.color.set('#8f6838');
  bronzeMat.roughness = 0.36;
  bronzeMat.metalness = 0.72;

  const darkRecess = new THREE.MeshStandardMaterial({ color: '#38261a', roughness: 0.94 });

  // Organic stepped bedrock foundation blocks embedded deeply into the carved ridge (NO octagonal pancake!)
  const terraceBlocks = [
    [0.135, 0.036, 0.155, 0.0, -0.004, 0.0, 0.08],
    [0.105, 0.032, 0.115, 0.024, -0.001, -0.018, -0.05],
    [0.095, 0.030, 0.105, -0.028, -0.003, 0.026, 0.14],
    [0.075, 0.028, 0.082, -0.022, -0.002, -0.036, -0.10],
  ];
  for (const [w, h, d, x, y, z, ry] of terraceBlocks) {
    const b = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, 0.006), warmWall);
    b.position.set(x, y, z);
    b.rotation.y = ry;
    b.castShadow = b.receiveShadow = true;
    g.add(b);
  }

  // Bevelled crenellated perimeter wall + corner bastion towers
  const wallR = 0.072;
  const segs = 8;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    const x0 = Math.cos(a0) * wallR * 0.92, z0 = Math.sin(a0) * wallR * 1.12;
    const x1 = Math.cos(a1) * wallR * 0.92, z1 = Math.sin(a1) * wallR * 1.12;
    const len = Math.hypot(x1 - x0, z1 - z0);

    const w = new THREE.Mesh(new RoundedBoxGeometry(len + 0.005, 0.024, 0.013, 2, 0.0028), warmWall);
    w.position.set((x0 + x1) * 0.5, 0.024, (z0 + z1) * 0.5);
    w.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
    w.castShadow = w.receiveShadow = true;
    g.add(w);

    // Corner bastion tower with bevelled parapet cap
    const tw = new THREE.Mesh(new RoundedBoxGeometry(0.019, 0.035, 0.019, 2, 0.0032), ivoryStone);
    tw.position.set(x0, 0.030, z0);
    tw.castShadow = tw.receiveShadow = true;
    g.add(tw);

    const cap = new THREE.Mesh(new RoundedBoxGeometry(0.021, 0.005, 0.021, 2, 0.0018), warmWall);
    cap.position.set(x0, 0.048, z0);
    g.add(cap);
  }

  // Eastern Kidron Gate arched recess
  const gateArch = new THREE.Mesh(new RoundedBoxGeometry(0.014, 0.015, 0.013, 2, 0.003), darkRecess);
  gateArch.position.set(wallR * 0.92, 0.020, 0.0);
  g.add(gateArch);

  // Temple Mount raised eastern court + bevelled Sanctuary + burnished gold roof!
  const mount = new THREE.Mesh(new RoundedBoxGeometry(0.058, 0.026, 0.074, 3, 0.004), ivoryStone);
  mount.position.set(0.018, 0.027, -0.010);
  mount.castShadow = mount.receiveShadow = true;
  g.add(mount);

  const sanct = new THREE.Mesh(new RoundedBoxGeometry(0.027, 0.027, 0.042, 3, 0.0038), ivoryStone);
  sanct.position.set(0.018, 0.051, -0.010);
  sanct.castShadow = sanct.receiveShadow = true;
  g.add(sanct);

  // Burnished gold sanctuary roof & cornice catching the raking sunset light
  const goldRoof = new THREE.Mesh(new RoundedBoxGeometry(0.030, 0.0075, 0.045, 3, 0.0025), goldMat);
  goldRoof.position.set(0.018, 0.066, -0.010);
  goldRoof.castShadow = true;
  g.add(goldRoof);

  // Tiny twin bronze pillars (Jachin & Boaz) flanking the eastern porch
  for (const dz of [-0.009, 0.009]) {
    const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.0024, 0.0027, 0.023, 10), bronzeMat);
    pil.position.set(0.035, 0.050, -0.010 + dz);
    g.add(pil);
  }

  // Clustered hand-carved bevelled Judean houses + miniature vaulted clay domes
  const rng = seeded(1000);
  const houseMats = [ivoryStone, warmWall, ochreHouse, clayRoof];
  const houseSpots = [
    [-0.032, -0.038], [-0.044, -0.012], [-0.028, 0.012], [-0.046, 0.022],
    [-0.022, 0.038], [-0.004, 0.046], [0.016, 0.044], [0.032, 0.032],
    [-0.038, 0.046], [-0.014, -0.052], [0.006, -0.056], [-0.016, -0.016],
    [-0.012, 0.016], [-0.034, -0.002], [-0.046, -0.028], [0.002, 0.028],
  ];
  houseSpots.forEach(([hx, hz], idx) => {
    const hw = 0.014 + rng() * 0.010;
    const hd = 0.014 + rng() * 0.010;
    const hh = 0.015 + rng() * 0.014;
    const hMat = houseMats[idx % houseMats.length];
    const house = new THREE.Mesh(new RoundedBoxGeometry(hw, hh, hd, 2, 0.0026), hMat);
    house.position.set(hx, 0.017 + hh * 0.5, hz);
    house.rotation.y = (rng() - 0.5) * 0.40;
    house.castShadow = house.receiveShadow = true;
    g.add(house);

    // Add a sculpted shallow limestone dome on ~40% of houses for authentic Judean skyline!
    if (idx % 3 === 0) {
      const domeR = Math.min(hw, hd) * 0.42;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(domeR, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52), ivoryStone);
      dome.scale.y = 0.72;
      dome.position.set(hx, 0.017 + hh - 0.001, hz);
      dome.castShadow = true;
      g.add(dome);
    }
  });

  return g;
}

/**
 * Inlaid hair-thin hammered gold wire tracing the ancient road from Jerusalem down to Jericho & the Dead Sea.
 */
function buildInlaidRoadWire(deadPolys) {
  const pts = ANCIENT_ROAD.map(([la, lo]) => {
    const p = projectTile(la, lo);
    return new THREE.Vector3(p.x, sampleCraftHeight(la, lo, p.u, p.v, deadPolys) + 0.0040, p.z);
  });
  const curve = new THREE.CatmullRomCurve3(pts);
  const goldWireMat = mat('gold').clone();
  goldWireMat.color.set('#e2b34a');
  goldWireMat.roughness = 0.30;
  goldWireMat.metalness = 0.72;
  const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 72, 0.0034, 8, false), goldWireMat);
  wire.name = 'Inlaid gold descent road';
  wire.castShadow = true;
  return wire;
}

/**
 * "No New Thing" channel signature: recessed hammered-brass solar dial & 3D gnomon
 * seated cleanly inside its carved flat circular limestone bed ("UNDER THE SUN" — Ecclesiastes 1:9).
 */
function buildSolarDialInlay() {
  const g = new THREE.Group();
  g.name = 'No New Thing brass solar dial inlay';
  g.position.set(DIAL_POS.x, DIAL_SEAT_Y + 0.002, DIAL_POS.z);

  const brassMat = mat('gold').clone();
  brassMat.color.set('#d4a442');
  brassMat.roughness = 0.30;
  brassMat.metalness = 0.78;

  const darkBrass = mat('bronze').clone();
  darkBrass.color.set('#7a572c');
  darkBrass.roughness = 0.44;
  darkBrass.metalness = 0.70;

  const collarStone = mat('limestone').clone();
  collarStone.color.set('#cfc09f');
  collarStone.roughness = 0.90;

  // Carved bevelled stone mortar collar anchoring the dial into the flat recessed seat
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.104, 0.112, 0.012, 36), collarStone);
  collar.position.y = -0.004;
  collar.receiveShadow = true;
  g.add(collar);

  // Engraved slate dial plate with crisp radial hour ticks & "NO NEW THING" arc inscription!
  const dc = document.createElement('canvas'); dc.width = 512; dc.height = 512;
  const ctx = dc.getContext('2d');
  ctx.fillStyle = '#251e18';
  ctx.fillRect(0, 0, 512, 512);
  // Subtle slate brushed rings
  ctx.strokeStyle = 'rgba(218, 174, 82, 0.32)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(256, 256, 224, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(256, 256, 152, 0, Math.PI * 2); ctx.stroke();
  // 24 engraved radial degree ticks
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const r0 = i % 3 === 0 ? 196 : 208;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(232, 188, 92, 0.80)' : 'rgba(212, 168, 80, 0.45)';
    ctx.lineWidth = i % 3 === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0);
    ctx.lineTo(256 + Math.cos(a) * 224, 256 + Math.sin(a) * 224);
    ctx.stroke();
  }
  // Curved "NO NEW THING" & "UNDER THE SUN" gold-leaf lettering
  const drawArcText = (str, radius, startAngle, step, flip = false) => {
    ctx.save();
    ctx.fillStyle = 'rgba(236, 196, 104, 0.88)';
    ctx.font = '700 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < str.length; i++) {
      const a = startAngle + (i - (str.length - 1) / 2) * step;
      ctx.save();
      ctx.translate(256 + Math.cos(a) * radius, 256 + Math.sin(a) * radius);
      ctx.rotate(a + (flip ? -Math.PI * 0.5 : Math.PI * 0.5));
      ctx.fillText(str[i], 0, 0);
      ctx.restore();
    }
    ctx.restore();
  };
  drawArcText('NO NEW THING', 178, -Math.PI * 0.5, 0.135, false);
  drawArcText('UNDER THE SUN', 178, Math.PI * 0.5, -0.125, true);

  const dialTex = new THREE.CanvasTexture(dc);
  dialTex.colorSpace = THREE.SRGBColorSpace;
  dialTex.anisotropy = 8;

  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088, 0.088, 0.005, 40),
    new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.68, metalness: 0.18 })
  );
  plate.position.y = 0.001;
  plate.receiveShadow = true;
  g.add(plate);

  // Hammered outer brass bezel ring
  const outer = new THREE.Mesh(new THREE.TorusGeometry(0.090, 0.006, 12, 42), brassMat);
  outer.rotation.x = Math.PI / 2;
  outer.position.y = 0.004;
  outer.castShadow = true;
  g.add(outer);

  const inner = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.0032, 10, 32), darkBrass);
  inner.rotation.x = Math.PI / 2;
  inner.position.y = 0.004;
  g.add(inner);

  // 8 bevelled hammered-brass sun rays radiating from center
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const isCard = i % 2 === 0;
    const ray = new THREE.Mesh(
      new RoundedBoxGeometry(isCard ? 0.0055 : 0.0032, 0.0032, isCard ? 0.048 : 0.036, 2, 0.001),
      brassMat
    );
    ray.position.set(Math.sin(a) * (isCard ? 0.028 : 0.024), 0.0045, Math.cos(a) * (isCard ? 0.028 : 0.024));
    ray.rotation.y = a;
    g.add(ray);
  }

  // Triangular 3D brass sundial gnomon casting a real raking shadow across the engraved slate face!
  const gnShape = new THREE.Shape();
  gnShape.moveTo(0, 0);
  gnShape.lineTo(0.054, 0);
  gnShape.lineTo(0, 0.058);
  gnShape.closePath();
  const gnGeo = new THREE.ExtrudeGeometry(gnShape, {
    depth: 0.0042,
    bevelEnabled: true,
    bevelThickness: 0.0012,
    bevelSize: 0.0012,
    bevelSegments: 2,
  });
  gnGeo.translate(-0.014, 0, -0.0021);
  const gnomon = new THREE.Mesh(gnGeo, brassMat);
  gnomon.rotation.y = Math.PI * 0.5;
  gnomon.position.y = 0.004;
  gnomon.castShadow = true;
  g.add(gnomon);

  return g;
}

/**
 * Hand-rubbed dark walnut museum tray framing the 30x30 cm tile with softly bevelled rails & hammered brass corners.
 */
function buildCraftTray() {
  const g = new THREE.Group();
  g.name = 'Dark walnut craft tray';

  // Procedural rich dark walnut woodgrain texture
  const wc = document.createElement('canvas'); wc.width = 512; wc.height = 512;
  const wctx = wc.getContext('2d');
  const wimg = wctx.createImageData(512, 512);
  for (let y = 0; y < 512; y++) {
    for (let x = 0; x < 512; x++) {
      const u = x / 512, v = y / 512;
      const grain = Math.sin(v * 68 + fbm(u * 4, v * 12, 3) * 6.0) * 0.5 + 0.5;
      const idx = (y * 512 + x) * 4;
      wimg.data[idx] = Math.round(48 + grain * 26);
      wimg.data[idx + 1] = Math.round(28 + grain * 16);
      wimg.data[idx + 2] = Math.round(16 + grain * 10);
      wimg.data[idx + 3] = 255;
    }
  }
  wctx.putImageData(wimg, 0, 0);
  const walnutTex = new THREE.CanvasTexture(wc);
  walnutTex.colorSpace = THREE.SRGBColorSpace;
  walnutTex.wrapS = walnutTex.wrapT = THREE.RepeatWrapping;

  const walnut = new THREE.MeshStandardMaterial({
    map: walnutTex,
    roughness: 0.56,
    metalness: 0.02,
  });
  const brass = mat('bronze').clone();
  brass.color.set('#c49340');
  brass.roughness = 0.34;
  brass.metalness = 0.78;

  const rimW = 0.095;
  const rimH = 0.215; // tall museum shadow-box frame cleanly cradling the 30x30 cm relief slab!
  const outer = TILE + rimW * 2;

  const base = new THREE.Mesh(new RoundedBoxGeometry(outer, 0.042, outer, 2, 0.008), walnut);
  base.position.y = -0.018;
  base.receiveShadow = true;
  g.add(base);

  const rails = [
    [outer, rimH, rimW, 0, rimH * 0.5 - 0.012, -(HALF + rimW * 0.48)],
    [outer, rimH, rimW, 0, rimH * 0.5 - 0.012, +(HALF + rimW * 0.48)],
    [rimW, rimH, TILE + 0.02, -(HALF + rimW * 0.48), rimH * 0.5 - 0.012, 0],
    [rimW, rimH, TILE + 0.02, +(HALF + rimW * 0.48), rimH * 0.5 - 0.012, 0],
  ];
  for (const [w, h, d, x, y, z] of rails) {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, 0.012), walnut);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  }

  // Hammered brass L-corner brackets with domed rivets
  const co = HALF + rimW * 0.48;
  const topY = rimH - 0.010;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const b1 = new THREE.Mesh(new RoundedBoxGeometry(0.15, 0.009, 0.070, 2, 0.002), brass);
      b1.position.set(sx * (co - 0.032), topY, sz * co);
      const b2 = new THREE.Mesh(new RoundedBoxGeometry(0.070, 0.009, 0.15, 2, 0.002), brass);
      b2.position.set(sx * co, topY, sz * (co - 0.032));
      b1.castShadow = b2.castShadow = true;
      g.add(b1, b2);
      for (const [rx, rz] of [[co - 0.075, co], [co, co - 0.075], [co, co]]) {
        const riv = new THREE.Mesh(new THREE.SphereGeometry(0.0072, 12, 8), brass);
        riv.scale.y = 0.45;
        riv.position.set(sx * rx, topY + 0.004, sz * rz);
        g.add(riv);
      }
    }
  }

  return g;
}

export function build({ aspect = 16 / 9 } = {}) {
  const root = new THREE.Group();
  root.name = '30x30cm Jerusalem to Dead Sea Craft Study';

  const deadPolys = getDeadSeaPolys();
  const textures = buildCraftTextures(deadPolys);

  root.add(buildCraftTray());
  root.add(buildReliefSlab(deadPolys, textures));
  root.add(buildTactileDeadSea(deadPolys));
  root.add(buildSculptedJerusalem(deadPolys));
  root.add(buildInlaidRoadWire(deadPolys));
  root.add(buildSolarDialInlay());

  const isWide = aspect > 1.2;
  const camStart = isWide
    ? { pos: [-0.26, 1.52, 2.02], tgt: [0.04, 0.12, 0.03] }
    : { pos: [-0.22, 1.78, 2.05], tgt: [0.04, 0.12, 0.03] };

  return {
    group: root,
    camera: { position: camStart.pos, target: camStart.tgt, fov: isWide ? 32 : 38 },
    duration: 4.0,
    seek() {},
  };
}
