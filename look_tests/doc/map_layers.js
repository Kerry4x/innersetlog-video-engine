import * as THREE from 'three';
import { mat } from '../world/materials.js';
import { build as buildLevant } from './map_levant.js';

export const SPEC = {
  name: 'Levant story map layers (Jerusalem to Shechem, Ten Tribes)',
  source: 'TEXT: 1 Kings 12:1, 16-20 (KJV). Real terrain from AWS Terrarium DEM + Natural Earth 10m. Kingdom borders are approximate (GUESS), drawn soft and dashed.',
  by: 'antigravity',
};

// Brass/wax push-pins ONLY on land cities (never inside lakes/seas!)
const CITIES = [
  { id: 'jerusalem', label: 'JERUSALEM', sub: 'House of David', lat: 31.7767, lon: 35.2345, color: '#d6a640', showAt: 0.35, dx: 20, dy: 28 },
  { id: 'shechem', label: 'SHECHEM', sub: 'All Israel met', lat: 32.2139, lon: 35.2819, color: '#8b2c3a', showAt: 1.05, dx: 22, dy: -22 },
  { id: 'damascus', label: 'DAMASCUS', sub: '', lat: 33.5138, lon: 36.2765, color: '#a88c5c', showAt: 0.2, subtle: true, dx: 0, dy: -16 },
];

// Quiet water labels painted over the water with zero pins
const WATER_LABELS = [
  { id: 'dead_sea', label: 'Dead Sea', sub: '415 m below sea', lat: 31.42, lon: 35.56 },
  { id: 'galilee', label: 'Sea of Galilee', sub: '212 m below sea', lat: 32.98, lon: 35.88 },
];

// Approximate Iron Age borders (explicitly GUESS — kept on land, drawn soft/translucent with dashed outline!)
const ISRAEL_NORTH_GUESS = [
  [33.10, 35.34], [33.18, 35.58], [32.78, 35.60], [32.45, 35.55],
  [32.10, 35.52], [31.90, 35.36], [31.88, 35.14], [31.92, 34.92],
  [32.18, 34.96], [32.55, 35.06], [32.84, 35.18],
];

const JUDAH_SOUTH_GUESS = [
  [31.88, 35.14], [31.90, 35.36], [31.82, 35.48], [31.46, 35.40],
  [31.20, 35.32], [31.12, 35.02], [31.20, 34.76], [31.48, 34.72],
  [31.76, 34.86],
];

const clamp01 = x => Math.max(0, Math.min(1, x));
const eIO = t => { t = clamp01(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const eOut = t => { t = clamp01(t); return 1 - Math.pow(1 - t, 3); };

function makePin(colorHex, isHero) {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.004, isHero ? 0.14 : 0.09, 10), mat('bronze'));
  stem.position.y = isHero ? 0.07 : 0.045;
  stem.castShadow = true;
  g.add(stem);

  const headMat = mat('ivory').clone();
  headMat.color.set(colorHex);
  headMat.roughness = 0.42;
  const head = new THREE.Mesh(new THREE.SphereGeometry(isHero ? 0.044 : 0.026, 16, 12), headMat);
  head.position.y = isHero ? 0.155 : 0.095;
  head.castShadow = true;
  g.add(head);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(isHero ? 0.064 : 0.036, 0.008, 8, 20), mat('gold'));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.012;
  g.add(ring);

  return g;
}

function makeRegionOverlay(latLonPts, colorHex, helpers, opacityMax) {
  const { project, surfaceY } = helpers;
  const grp = new THREE.Group();

  const borderPts = latLonPts.map(([la, lo]) => {
    const p = project(la, lo);
    return new THREE.Vector3(p.x, surfaceY(la, lo) + 0.020, p.z);
  });
  borderPts.push(borderPts[0].clone());
  const curve = new THREE.CatmullRomCurve3(borderPts, true);
  const len = curve.getLength();
  const dashes = Math.max(18, Math.floor(len / 0.10));

  const dashMat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0, depthWrite: false });
  for (let i = 0; i < dashes; i += 2) {
    const t0 = i / dashes;
    const t1 = Math.min(1, (i + 1.05) / dashes);
    const sub = new THREE.CatmullRomCurve3([curve.getPoint(t0), curve.getPoint((t0 + t1) / 2), curve.getPoint(t1)]);
    const seg = new THREE.Mesh(new THREE.TubeGeometry(sub, 4, 0.013, 6, false), dashMat);
    grp.add(seg);
  }

  const shape = new THREE.Shape();
  latLonPts.forEach(([la, lo], i) => {
    const p = project(la, lo);
    if (i === 0) shape.moveTo(p.x, -p.z);
    else shape.lineTo(p.x, -p.z);
  });
  shape.closePath();
  const fillGeo = new THREE.ShapeGeometry(shape, 6);
  fillGeo.rotateX(-Math.PI / 2);
  const fp = fillGeo.attributes.position;
  for (let i = 0; i < fp.count; i++) {
    const vx = fp.getX(i), vz = fp.getZ(i);
    const lon = 34.0 + (vx / helpers.MAP_W + 0.5) * (36.8 - 34.0);
    const lat = 33.75 - (vz / helpers.MAP_H + 0.5) * (33.75 - 29.35);
    fp.setY(i, surfaceY(lat, lon) + 0.017);
  }
  fillGeo.computeVertexNormals();
  const fillMat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  grp.add(new THREE.Mesh(fillGeo, fillMat));

  return {
    group: grp,
    setAlpha(a) {
      dashMat.opacity = clamp01(a) * 0.95;
      fillMat.opacity = clamp01(a) * opacityMax;
      grp.visible = a > 0.01;
    },
  };
}

export function build({ aspect = 9 / 16, exaggeration = 4.0 } = {}) {
  const base = buildLevant({ aspect, exaggeration });
  const root = base.group;
  const H = base.helpers;

  const pins = CITIES.map(pl => {
    const p = H.project(pl.lat, pl.lon);
    const y = H.surfaceY(pl.lat, pl.lon);
    const isHero = !pl.subtle;
    const pin = makePin(pl.color, isHero);
    pin.position.set(p.x, y, p.z);
    pin.name = `Pin ${pl.label}`;
    root.add(pin);
    return { ...pl, mesh: pin, worldAnchor: new THREE.Vector3(p.x, y + (isHero ? 0.22 : 0.14), p.z) };
  });

  const routeLatLon = [
    [31.7767, 35.2345], // Jerusalem
    [31.928, 35.222],   // Bethel
    [32.055, 35.290],   // Shiloh
    [32.2139, 35.2819], // Shechem
  ];
  const routePts = routeLatLon.map(([la, lo]) => {
    const p = H.project(la, lo);
    return new THREE.Vector3(p.x, H.surfaceY(la, lo) + 0.028, p.z);
  });
  const routeCurve = new THREE.CatmullRomCurve3(routePts);
  const fullGeo = new THREE.TubeGeometry(routeCurve, 48, 0.019, 8, false);
  const threadMat = mat('crimson').clone();
  threadMat.emissive = new THREE.Color('#3d0a12');
  threadMat.emissiveIntensity = 0.30;
  const routeMesh = new THREE.Mesh(fullGeo, threadMat);
  routeMesh.name = 'Route thread Jerusalem to Shechem';
  root.add(routeMesh);

  const north = makeRegionOverlay(ISRAEL_NORTH_GUESS, '#2c538c', H, 0.42);
  const south = makeRegionOverlay(JUDAH_SOUTH_GUESS, '#a83344', H, 0.36);
  root.add(north.group, south.group);

  // Region badges spaced cleanly over open ground/sea on both 9:16 & 16:9!
  const regions = [
    { label: 'ISRAEL', sub: '10 tribes · approx.', lat: 32.78, lon: 34.72, color: '#e6eef9', bg: 'rgba(44,83,140,0.94)', showAt: 4.5 },
    { label: 'JUDAH', sub: 'house of David · approx.', lat: 31.32, lon: 34.86, color: '#fff3d6', bg: 'rgba(139,44,58,0.94)', showAt: 4.5 },
  ];
  const sourceLine = 'SRTM / NATURAL EARTH (PUBLIC DOMAIN) · BORDERS: APPROX. (GUESS) · 1 KINGS 12:19-20';

  const isWide = aspect > 1.2;
  const camStart = isWide ? { pos: [2.25, 2.85, 3.05], tgt: [0.05, 0.16, 0.05] } : { pos: [1.30, 4.35, 4.35], tgt: [0.02, 0.16, -0.02] };
  const camEnd = isWide ? { pos: [1.35, 2.35, 2.35], tgt: [0.05, 0.18, -0.18] } : { pos: [0.95, 3.70, 3.65], tgt: [0.02, 0.18, -0.12] };

  function seek(t, cam) {
    t = Math.max(0, Math.min(8.0, t));
    const u = eIO(t / 8.0);
    if (cam) {
      cam.position.set(
        THREE.MathUtils.lerp(camStart.pos[0], camEnd.pos[0], u),
        THREE.MathUtils.lerp(camStart.pos[1], camEnd.pos[1], u),
        THREE.MathUtils.lerp(camStart.pos[2], camEnd.pos[2], u)
      );
      cam.lookAt(
        THREE.MathUtils.lerp(camStart.tgt[0], camEnd.tgt[0], u),
        THREE.MathUtils.lerp(camStart.tgt[1], camEnd.tgt[1], u),
        THREE.MathUtils.lerp(camStart.tgt[2], camEnd.tgt[2], u)
      );
    }

    for (const pl of pins) {
      const a = eOut((t - pl.showAt) / 0.45);
      pl.mesh.scale.setScalar(Math.max(0.001, a));
      pl.mesh.visible = a > 0.02;
    }

    const rProg = eIO((t - 1.8) / 2.4);
    const totalIdx = fullGeo.index.count;
    fullGeo.setDrawRange(0, Math.floor((totalIdx * rProg) / 3) * 3);
    routeMesh.visible = rProg > 0.01;

    const splitA = eIO((t - 4.4) / 1.4);
    north.setAlpha(splitA);
    south.setAlpha(splitA);
  }

  function drawOverlay(ctx, W, H2, cam, t) {
    const v = new THREE.Vector3();
    const minDim = Math.min(W, H2);
    const isPortrait = H2 > W;
    const padX = W * 0.045;
    const topSafe = isPortrait ? H2 * 0.13 : H2 * 0.06;
    const botSafe = isPortrait ? H2 * 0.23 : H2 * 0.09;
    const fontBig = Math.round(isPortrait ? H2 * 0.025 : H2 * 0.036);
    const fontSmall = Math.round(isPortrait ? H2 * 0.0165 : H2 * 0.023);
    const clampBoxX = (bx, bw) => THREE.MathUtils.clamp(bx, padX, W - padX - bw);
    const clampBoxY = (by, bh) => THREE.MathUtils.clamp(by, topSafe, H2 - botSafe - bh);

    // Header badge strictly below top 12% in 9:16
    const headA = eOut((t - 0.1) / 0.5);
    if (headA > 0.02) {
      ctx.save();
      ctx.globalAlpha = headA;
      ctx.font = `700 ${fontBig}px Georgia, serif`;
      const tW1 = ctx.measureText('1 KINGS 12').width;
      ctx.font = `600 ${fontSmall}px system-ui, sans-serif`;
      const tW2 = ctx.measureText('JERUSALEM TO SHECHEM').width;
      const bw = Math.max(tW1, tW2) + 46;
      const bh = fontBig * 2.55;
      ctx.fillStyle = 'rgba(20, 16, 13, 0.86)';
      ctx.fillRect(padX, topSafe, bw, bh);
      ctx.fillStyle = '#8b2c3a';
      ctx.fillRect(padX, topSafe, 6, bh);
      ctx.fillStyle = '#efe3c6';
      ctx.font = `700 ${fontBig}px Georgia, serif`;
      ctx.fillText('1 KINGS 12', padX + 20, topSafe + fontBig * 1.15);
      ctx.fillStyle = '#d6a640';
      ctx.font = `600 ${fontSmall}px system-ui, sans-serif`;
      ctx.fillText(t < 4.5 ? 'JERUSALEM TO SHECHEM' : 'THE KINGDOM SPLITS', padX + 20, topSafe + fontBig * 2.02);
      ctx.restore();
    }

    // Quiet italic water labels (no pins inside water bodies!)
    const waterA = eOut((t - 0.25) / 0.5);
    if (waterA > 0.02) {
      for (const wl of WATER_LABELS) {
        const wp = H.project(wl.lat, wl.lon);
        v.set(wp.x, H.surfaceY(wl.lat, wl.lon) + 0.02, wp.z).project(cam);
        if (v.z > 1) continue;
        const sx = (v.x * 0.5 + 0.5) * W;
        const sy = (-v.y * 0.5 + 0.5) * H2;
        if (sy > H2 - botSafe || sx < 10 || sx > W - 10) continue;
        ctx.save();
        ctx.globalAlpha = waterA * 0.90;
        ctx.font = `italic 600 ${Math.round(fontSmall * 0.92)}px Georgia, serif`;
        const w1 = ctx.measureText(wl.label).width;
        ctx.font = `500 ${Math.round(fontSmall * 0.72)}px system-ui, sans-serif`;
        const w2 = ctx.measureText(wl.sub).width;
        const bw = Math.max(w1, w2) + 16;
        const bh = fontSmall * 1.95;
        const bx = clampBoxX(sx - 4, bw);
        const by = clampBoxY(sy - fontSmall * 0.85, bh);
        ctx.fillStyle = 'rgba(15, 22, 26, 0.66)';
        ctx.fillRect(bx, by, bw, bh);
        ctx.font = `italic 600 ${Math.round(fontSmall * 0.92)}px Georgia, serif`;
        ctx.fillStyle = '#c8e4eb';
        ctx.fillText(wl.label, bx + 8, by + fontSmall * 0.85);
        ctx.font = `500 ${Math.round(fontSmall * 0.72)}px system-ui, sans-serif`;
        ctx.fillStyle = '#a4c2cb';
        ctx.fillText(wl.sub, bx + 8, by + fontSmall * 1.65);
        ctx.restore();
      }
    }

    // City pin labels with exact measured box width & safe-zone clamping!
    for (const pl of pins) {
      const a = eOut((t - pl.showAt - 0.1) / 0.4);
      if (a < 0.04) continue;
      v.copy(pl.worldAnchor).project(cam);
      if (v.z > 1) continue;
      const sx = (v.x * 0.5 + 0.5) * W;
      const sy = (-v.y * 0.5 + 0.5) * H2;
      if (sx < 10 || sx > W - 10 || sy < topSafe * 0.6 || sy > H2 - botSafe * 0.85) continue;

      const tFont = pl.subtle ? `700 ${Math.round(fontSmall * 0.92)}px system-ui, sans-serif` : `700 ${Math.round(fontBig * 0.82)}px system-ui, sans-serif`;
      const sFont = `500 ${Math.round(fontSmall * 0.74)}px system-ui, sans-serif`;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = tFont;
      const w1 = ctx.measureText(pl.label).width;
      ctx.font = sFont;
      const w2 = pl.sub ? ctx.measureText(pl.sub).width : 0;
      const bw = Math.max(w1, w2) + 22;
      const bh = fontSmall * (pl.sub ? 2.25 : 1.42);
      const px = clampBoxX(pl.subtle ? sx - bw * 0.5 : sx + pl.dx, bw);
      const pyTop = clampBoxY(sy + pl.dy - fontSmall * 0.95, bh);

      // Short crisp leader line connecting pin to card
      if (!pl.subtle) {
        ctx.strokeStyle = pl.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(px, pyTop + bh * 0.5);
        ctx.stroke();
      }

      ctx.fillStyle = pl.subtle ? 'rgba(20, 17, 14, 0.72)' : 'rgba(20, 17, 14, 0.92)';
      ctx.fillRect(px, pyTop, bw, bh);
      ctx.fillStyle = pl.color;
      ctx.fillRect(px, pyTop, 4, bh);
      ctx.font = tFont;
      ctx.fillStyle = '#efe6d2';
      ctx.fillText(pl.label, px + 11, pyTop + fontSmall * 0.98);
      if (pl.sub) {
        ctx.font = sFont;
        ctx.fillStyle = '#d6c6a8';
        ctx.fillText(pl.sub, px + 11, pyTop + fontSmall * 1.92);
      }
      ctx.restore();
    }

    // Region badges clamped cleanly inside phone-safe margins (never clipped!)
    for (const rg of regions) {
      const a = eIO((t - rg.showAt) / 0.8);
      if (a < 0.04) continue;
      const wp = H.project(rg.lat, rg.lon);
      v.set(wp.x, H.surfaceY(rg.lat, rg.lon) + 0.12, wp.z).project(cam);
      const sx = (v.x * 0.5 + 0.5) * W;
      const sy = (-v.y * 0.5 + 0.5) * H2;
      const f1 = `700 ${Math.round(fontBig * 0.96)}px Georgia, serif`;
      const f2 = `500 ${Math.round(fontSmall * 0.76)}px system-ui, sans-serif`;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = f1;
      const w1 = ctx.measureText(rg.label).width;
      ctx.font = f2;
      const w2 = ctx.measureText(rg.sub).width;
      const bw = Math.max(w1, w2) + 30;
      const bh = fontBig * 1.98;
      const bx = clampBoxX(sx - bw * 0.5, bw);
      const by = clampBoxY(sy - fontBig * 0.95, bh);
      ctx.fillStyle = rg.bg;
      ctx.fillRect(bx, by, bw, bh);
      ctx.font = f1;
      ctx.fillStyle = rg.color;
      ctx.fillText(rg.label, bx + 15, by + fontBig * 0.92);
      ctx.font = f2;
      ctx.fillStyle = rg.color;
      ctx.fillText(rg.sub, bx + 15, by + fontBig * 1.62);
      ctx.restore();
    }

    // Source / GUESS attribution line strictly inside safe margin (above bottom 22% in 9:16!)
    ctx.save();
    ctx.globalAlpha = 0.80;
    const srcSize = Math.max(12, Math.round(minDim * (isPortrait ? 0.017 : 0.016)));
    ctx.font = `500 ${srcSize}px system-ui, sans-serif`;
    ctx.fillStyle = '#efe3c6';
    const srcW = ctx.measureText(sourceLine).width;
    ctx.fillText(sourceLine, Math.max(padX, (W - srcW) * 0.5), H2 - botSafe + srcSize * 0.25);
    ctx.restore();
  }

  return {
    group: root,
    camera: { position: camStart.pos, target: camStart.tgt, fov: isWide ? 36 : 42 },
    duration: 8.0,
    seek,
    drawOverlay,
  };
}
