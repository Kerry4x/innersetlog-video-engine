// A04 (CHANGE): Thick deckled parchment KJV scripture card on a warm lit cedar table.
// - In 9:16: ONLY the exact spoken words, ~3x larger, with handwritten ink reference ("1 Kings 12:14 · KJV").
// - In 16:9: full verbatim KJV verse.
// - No app-style red bar or "Scripture" label.
// - Uneven multi-pass hand-brushed crimson wash with dry-brush bristle taper sweeping left-to-right.
// - Lit cedar wood table slab + warm candle pool so lower half of 9:16 is warm carved wood, never black void.
import * as THREE from 'three';
import { mat, seeded } from '../world/materials.js';

export const SPEC = {
  name: 'Scripture parchment card (KJV)',
  source: 'KJV: 1 Kings 12:8, 1 Kings 12:14, 2 Samuel 12:7 (exact word-for-word)',
  by: 'antigravity',
};

// Verified exact King James Version texts (never paraphrased!)
export const VERSES = {
  '1ki12_8': {
    ref: '1 Kings 12:8 · KJV',
    text: 'But he forsook the counsel of the old men, which they had given him, and consulted with the young men that were grown up with him, and which stood before him:',
    shortText: 'But he forsook the counsel of the old men…',
    highlight: 'forsook the counsel of the old men',
    shortHighlight: 'forsook the counsel of the old men',
    accent: '#8b2c3a',
  },
  '1ki12_14': {
    ref: '1 Kings 12:14 · KJV',
    text: 'And spake to them after the counsel of the young men, saying, My father made your yoke heavy, and I will add to your yoke: my father also chastised you with whips, but I will chastise you with scorpions.',
    shortText: '…but I will chastise you with scorpions.',
    highlight: 'I will chastise you with scorpions.',
    shortHighlight: 'I will chastise you with scorpions.',
    accent: '#8b2c3a',
  },
  '2sa12_7': {
    ref: '2 Samuel 12:7 · KJV',
    text: 'And Nathan said to David, Thou art the man.',
    shortText: 'Thou art the man.',
    highlight: 'Thou art the man.',
    shortHighlight: 'Thou art the man.',
    accent: '#8b2c3a',
  },
};

const clamp01 = x => Math.max(0, Math.min(1, x));
const eIO = t => { t = clamp01(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const eOut = t => { t = clamp01(t); return 1 - Math.pow(1 - t, 3); };

/**
 * Draws an organic hand-brushed watercolor/crimson ink stroke with uneven upper/lower spline edges
 * and subtle dry-brush bristle streaks (never a rigid digital rectangle!).
 */
function drawBrushStroke(ctx, x0, x1, yBase, h, prog, seedNum) {
  const rng = seeded(seedNum);
  const fullW = x1 - x0;
  const drawW = fullW * clamp01(prog);
  if (drawW < 4) return;
  const steps = Math.max(12, Math.floor(fullW / 18));

  ctx.save();
  ctx.beginPath();
  ctx.rect(x0 - 8, yBase - h * 1.15, drawW + 12, h * 1.65);
  ctx.clip();

  // Main body wash: irregular wavy top & bottom edges
  const topPts = [];
  const botPts = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const x = x0 + u * fullW;
    // Slight brush entry/exit vertical taper
    const taper = Math.sin(Math.min(1, u * 6) * Math.PI * 0.5) * Math.sin(Math.min(1, (1 - u) * 5) * Math.PI * 0.5);
    const waveT = (Math.sin(u * 13.7 + seedNum) * 0.055 + (rng() - 0.5) * 0.065) * h;
    const waveB = (Math.cos(u * 11.3 + seedNum * 0.7) * 0.06 + (rng() - 0.5) * 0.07) * h;
    const yT = yBase - h * (0.76 + 0.08 * taper) + waveT;
    const yB = yBase + h * (0.20 + 0.08 * taper) + waveB;
    topPts.push([x, yT]);
    botPts.push([x, yB]);
  }

  ctx.fillStyle = 'rgba(116, 26, 38, 0.90)';
  ctx.beginPath();
  ctx.moveTo(topPts[0][0] - 4, topPts[0][1] + 5);
  for (let i = 0; i < topPts.length; i++) ctx.lineTo(topPts[i][0], topPts[i][1]);
  // Tapered wet tail
  ctx.lineTo(x1 + 6, yBase - h * 0.24);
  for (let i = botPts.length - 1; i >= 0; i--) ctx.lineTo(botPts[i][0], botPts[i][1]);
  ctx.lineTo(x0 - 6, yBase - h * 0.22);
  ctx.closePath();
  ctx.fill();

  // Secondary darker bristle pass for real handmade pigment density variation
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = '#5c1822';
  for (let b = 0; b < 5; b++) {
    const by = yBase - h * (0.64 - b * 0.16) + (rng() - 0.5) * 6;
    const bh = 5 + rng() * 9;
    ctx.beginPath();
    ctx.moveTo(x0 - 2, by);
    for (let i = 1; i <= 8; i++) {
      const u = i / 8;
      ctx.lineTo(x0 + u * fullW, by + Math.sin(u * 9 + b * 2) * 3.5);
    }
    ctx.lineTo(x1 + 2, by + bh);
    ctx.lineTo(x0 - 2, by + bh);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function paintCardCanvas(canvas, { ref, text, shortText, highlight, shortHighlight, markProg, isPortrait, narrow = false }) {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext('2d');
  const rng = seeded(1214);

  // Use short exact spoken excerpt in 9:16 (3x larger!), full verbatim verse in 16:9
  const displayText = isPortrait ? (shortText || text) : text;
  const displayHl = isPortrait ? (shortHighlight || highlight) : highlight;

  // Warm handmade cotton-rag parchment background
  const bg = ctx.createRadialGradient(W * 0.45, H * 0.42, W * 0.08, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
  bg.addColorStop(0, '#f5ecda');
  bg.addColorStop(0.62, '#e8d7b4');
  bg.addColorStop(1, '#d1b98e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle cotton paper fibres
  ctx.save();
  ctx.globalAlpha = 0.14;
  for (let i = 0; i < 180; i++) {
    const x = rng() * W, y = rng() * H, len = 18 + rng() * 58, ang = (rng() - 0.5) * 0.5;
    ctx.strokeStyle = i % 2 ? '#9c7c52' : '#fffaf0';
    ctx.lineWidth = 1.2 + rng() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.restore();

  const pad = Math.round(W * 0.075);
  // Subtle pressed inner parchment crease rule
  ctx.strokeStyle = 'rgba(110, 82, 48, 0.25)';
  ctx.lineWidth = 3;
  ctx.strokeRect(pad * 0.62, pad * 0.62, W - pad * 1.24, H - pad * 1.24);

  // Compute crisp wrap for body verse (never stretched; narrow mode sizes to W for phone-width match cuts!)
  const bodySize = Math.round(
    narrow
      ? W * 0.132
      : isPortrait
        ? (displayText.length > 48 ? H * 0.095 : (displayText.length > 34 ? H * 0.112 : H * 0.132))
        : (displayText.length > 180 ? H * 0.066 : (displayText.length > 90 ? H * 0.074 : H * 0.112))
  );
  const lineH = bodySize * 1.32;
  const maxW = W - pad * 2;
  ctx.font = `600 ${bodySize}px Georgia, serif`;

  const words = displayText.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    // Keep "I will" together so lone "I" never strands at end of line!
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && cur) {
      if (cur.endsWith(' I')) {
        const idx = cur.lastIndexOf(' I');
        lines.push(cur.slice(0, idx));
        cur = 'I ' + w;
      } else {
        lines.push(cur);
        cur = w;
      }
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);

  const hlStart = displayText.toLowerCase().indexOf((displayHl || '').toLowerCase());
  const hlEnd = hlStart >= 0 ? hlStart + displayHl.length : -1;
  const totalBlockH = lines.length * lineH;
  const refAreaH = isPortrait ? H * 0.16 : H * 0.14;
  const startY = (H - refAreaH - totalBlockH) * 0.48 + bodySize * 0.85;

  // Measure highlight spans per line
  const spans = [];
  let charCursor = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const ly = startY + i * lineH;
    const lStart = charCursor;
    const lEnd = charCursor + line.length;
    if (hlStart >= 0 && lEnd > hlStart && lStart < hlEnd) {
      const a = Math.max(0, hlStart - lStart);
      const b = Math.min(line.length, hlEnd - lStart);
      const x0 = pad + ctx.measureText(line.slice(0, a)).width;
      const x1 = pad + ctx.measureText(line.slice(0, b)).width;
      spans.push({ x0: x0 - 4, x1: x1 + 4, y: ly, h: bodySize * 1.12, seed: 300 + i * 37 });
    }
    charCursor += line.length + 1;
  }

  // First pass: organic hand-brushed crimson wash sweeping left-to-right
  const totalSpanLen = spans.reduce((s, p) => s + (p.x1 - p.x0), 0);
  let remaining = totalSpanLen * clamp01(markProg);
  for (const sp of spans) {
    if (remaining <= 0) break;
    const fullW = sp.x1 - sp.x0;
    const localProg = Math.min(1, remaining / fullW);
    remaining -= fullW;
    drawBrushStroke(ctx, sp.x0, sp.x1, sp.y, sp.h, localProg, sp.seed);
  }

  // Second pass: crisp serif ink (flips to warm cream over brushed stroke!)
  charCursor = 0;
  let remInk = totalSpanLen * clamp01(markProg);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const ly = startY + i * lineH;
    const lStart = charCursor;
    const lEnd = charCursor + line.length;

    ctx.fillStyle = '#241910';
    ctx.fillText(line, pad, ly);

    if (hlStart >= 0 && lEnd > hlStart && lStart < hlEnd && remInk > 0) {
      const a = Math.max(0, hlStart - lStart);
      const b = Math.min(line.length, hlEnd - lStart);
      const x0 = pad + ctx.measureText(line.slice(0, a)).width;
      const x1 = pad + ctx.measureText(line.slice(0, b)).width;
      const fullW = (x1 + 4) - (x0 - 4);
      const clipW = Math.min(fullW, remInk);
      remInk -= fullW;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0 - 4, ly - bodySize * 1.1, clipW, bodySize * 1.5);
      ctx.clip();
      ctx.fillStyle = '#fcf4e3';
      ctx.fillText(line, pad, ly);
      ctx.restore();
    }
    charCursor += line.length + 1;
  }

  // Handwritten-style ink verse reference directly in the same sepia ink (no red bar, no "Scripture"!)
  const refSize = Math.round(narrow ? W * 0.068 : (isPortrait ? H * 0.058 : H * 0.050));
  const refY = H - pad * (narrow ? 1.35 : 0.96);
  ctx.fillStyle = 'rgba(72, 48, 28, 0.50)';
  ctx.beginPath();
  ctx.moveTo(pad, refY - refSize * 1.25);
  ctx.lineTo(pad + Math.min(W * 0.34, 290), refY - refSize * 1.28);
  ctx.lineTo(pad + Math.min(W * 0.34, 290), refY - refSize * 1.22);
  ctx.lineTo(pad, refY - refSize * 1.20);
  ctx.closePath();
  ctx.fill();

  ctx.font = `italic 600 ${refSize}px Georgia, serif`;
  ctx.fillStyle = '#2d1f14';
  ctx.fillText(`— ${ref}`, pad, refY);
}

function buildParchmentMesh(cardW, cardH, texture) {
  const rng = seeded(404);
  const shape = new THREE.Shape();
  const hw = cardW * 0.5, hh = cardH * 0.5;
  const stepsX = 16, stepsY = 12;

  for (let i = 0; i <= stepsX; i++) {
    const x = THREE.MathUtils.lerp(-hw, hw, i / stepsX);
    const n = i === 0 || i === stepsX ? 0 : (rng() - 0.5) * 0.022;
    if (i === 0) shape.moveTo(x, -hh + n); else shape.lineTo(x, -hh + n);
  }
  for (let i = 1; i <= stepsY; i++) {
    const y = THREE.MathUtils.lerp(-hh, hh, i / stepsY);
    const n = i === stepsY ? 0 : (rng() - 0.5) * 0.022;
    shape.lineTo(hw + n, y);
  }
  for (let i = 1; i <= stepsX; i++) {
    const x = THREE.MathUtils.lerp(hw, -hw, i / stepsX);
    const n = i === stepsX ? 0 : (rng() - 0.5) * 0.022;
    shape.lineTo(x, hh + n);
  }
  for (let i = 1; i < stepsY; i++) {
    const y = THREE.MathUtils.lerp(hh, -hh, i / stepsY);
    const n = (rng() - 0.5) * 0.022;
    shape.lineTo(-hw + n, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
    const edge = (px / hw) * (px / hw) + (py / hh) * (py / hh);
    pos.setZ(i, pz + 0.020 * Math.max(0, edge - 0.45) * (py > 0 ? 1 : 0.7));
    uv.setXY(i, (px + hw) / cardW, (py + hh) / cardH);
  }
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();

  const faceMat = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.90, metalness: 0.0 });
  const edgeMat = mat('wool_cream').clone();
  edgeMat.color.set('#c4ab80');
  edgeMat.roughness = 0.96;
  const mesh = new THREE.Mesh(geo, [faceMat, edgeMat]);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.name = 'Torn parchment scripture card';
  return mesh;
}

export function build({ verse = '1ki12_8', aspect = 9 / 16, narrow = false } = {}) {
  const vData = VERSES[verse] || VERSES['1ki12_8'];
  const isPortrait = aspect < 1.0;

  const root = new THREE.Group();
  root.name = `Scripture card (${vData.ref})`;

  // Calm dark walnut-cedar desk planks + soft warm candle pool so lower 9:16 is lit wood, never orange stripes or black void!
  const woodPlanks = new THREE.Group();
  const plankMatA = mat('cedar_dark').clone(); plankMatA.color.set('#4c3120'); plankMatA.roughness = 0.90;
  const plankMatB = mat('cedar_dark').clone(); plankMatB.color.set('#3f2819'); plankMatB.roughness = 0.93;
  for (let i = -5; i <= 5; i++) {
    const pl = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 6.2), i % 2 === 0 ? plankMatA : plankMatB);
    pl.position.set(i * 0.57, -0.04, 0.25);
    pl.receiveShadow = true;
    woodPlanks.add(pl);
  }
  woodPlanks.position.y = 0.002;
  root.add(woodPlanks);

  // Soft warm candle pool bathing both card and cedar table grain
  const deskLamp = new THREE.PointLight('#ffd29a', 6.5, 11, 1.45);
  deskLamp.position.set(-0.9, 2.2, 1.4);
  root.add(deskLamp);

  const lowerFill = new THREE.PointLight('#e8aa6d', 3.2, 9, 1.6);
  lowerFill.position.set(0.6, 1.6, 2.2);
  root.add(lowerFill);

  const texCanvas = document.createElement('canvas');
  texCanvas.width = narrow ? 720 : (isPortrait ? 1080 : 1280);
  texCanvas.height = narrow ? 1620 : (isPortrait ? 1120 : 680);
  const texture = new THREE.CanvasTexture(texCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const cardW = narrow ? 1.06 : (isPortrait ? 1.62 : 2.24);
  const cardH = narrow ? 2.38 : (isPortrait ? 1.68 : 1.19);
  const cardGroup = new THREE.Group();
  const card = buildParchmentMesh(cardW, cardH, texture);
  cardGroup.add(card);

  // Organic pressed dark-crimson wax signet seal (no target bullseye!) sitting cleanly inside the corner curl
  const sealX = cardW * (narrow ? 0.30 : 0.41);
  const sealZ = cardH * (narrow ? 0.425 : 0.43);
  const edge = (sealX / (cardW * 0.5)) ** 2 + (sealZ / (cardH * 0.5)) ** 2;
  const topY = 0.030 + 0.020 * Math.max(0, edge - 0.45) * 0.7;

  const waxMat = mat('crimson').clone();
  waxMat.color.set('#80212f');
  waxMat.roughness = 0.42;
  waxMat.metalness = 0.04;
  const waxDarkMat = waxMat.clone();
  waxDarkMat.color.set('#380a10');
  waxDarkMat.roughness = 0.65;

  // Slightly irregular hand-poured wax pool
  const sealShape = new THREE.Shape();
  const sealRng = seeded(1208);
  const segs = 32;
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const r = 0.104 + 0.011 * Math.sin(a * 3 + 0.4) + 0.008 * Math.cos(a * 5 - 0.7) + (sealRng() - 0.5) * 0.004;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) sealShape.moveTo(px, py); else sealShape.lineTo(px, py);
  }
  const sealGeo = new THREE.ExtrudeGeometry(sealShape, {
    depth: 0.020, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.008, bevelSegments: 3,
  });
  sealGeo.rotateX(-Math.PI / 2);
  const seal = new THREE.Mesh(sealGeo, waxMat);
  seal.position.set(sealX, topY + 0.002, sealZ);
  seal.castShadow = seal.receiveShadow = true;
  cardGroup.add(seal);

  // Subtle recessed stamp face + uneven outer ridge sitting cleanly on top of wax disc (topY + 0.028)
  const recess = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.076, 0.004, 24), waxDarkMat);
  recess.position.set(sealX, topY + 0.0285, sealZ);
  recess.receiveShadow = true;
  cardGroup.add(recess);

  // Pressed royal signet mark: crisp 3-point crown in raised crimson-wax relief
  const crownMat = waxMat.clone();
  crownMat.color.set('#9c3240');
  crownMat.roughness = 0.36;
  const crownShape = new THREE.Shape();
  crownShape.moveTo(-0.046, -0.022);
  crownShape.lineTo(0.046, -0.022);
  crownShape.lineTo(0.050, 0.024);
  crownShape.lineTo(0.023, 0.002);
  crownShape.lineTo(0.0, 0.038);
  crownShape.lineTo(-0.023, 0.002);
  crownShape.lineTo(-0.050, 0.024);
  crownShape.closePath();
  const crownGeo = new THREE.ExtrudeGeometry(crownShape, {
    depth: 0.008, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.0018, bevelSegments: 2,
  });
  crownGeo.rotateX(-Math.PI / 2);
  const crownSeal = new THREE.Mesh(crownGeo, crownMat);
  crownSeal.position.set(sealX, topY + 0.030, sealZ + 0.004);
  crownSeal.castShadow = crownSeal.receiveShadow = true;
  cardGroup.add(crownSeal);

  const baseBar = new THREE.Mesh(new THREE.BoxGeometry(0.094, 0.009, 0.012), crownMat);
  baseBar.position.set(sealX, topY + 0.034, sealZ + 0.036);
  baseBar.castShadow = true;
  cardGroup.add(baseBar);

  cardGroup.position.y = 0.012;
  cardGroup.rotation.y = -0.024;
  root.add(cardGroup);

  const camStart = isPortrait ? { pos: [0.05, 5.20, 0.72], tgt: [0, 0.03, 0.14] } : { pos: [0.05, 2.75, 0.44], tgt: [0, 0.03, 0.02] };
  const camEnd = isPortrait ? { pos: [0.02, 4.82, 0.58], tgt: [0, 0.03, 0.12] } : { pos: [0.02, 2.52, 0.36], tgt: [0, 0.03, 0.02] };

  let lastProg = -1;
  function seek(t, cam) {
    t = Math.max(0, Math.min(4.0, t));
    const u = eIO(t / 4.0);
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
    const markProg = eIO((t - 0.55) / 1.45);
    if (Math.abs(markProg - lastProg) > 0.002) {
      paintCardCanvas(texCanvas, { ...vData, markProg, isPortrait, narrow });
      texture.needsUpdate = true;
      lastProg = markProg;
    }
    const drop = eOut(t / 0.45);
    cardGroup.position.y = 0.012 + (1 - drop) * 0.08;
    cardGroup.rotation.y = THREE.MathUtils.lerp(-0.050, -0.020, drop);
  }

  paintCardCanvas(texCanvas, { ...vData, markProg: 0, isPortrait, narrow });
  texture.needsUpdate = true;

  return {
    group: root,
    camera: { position: camStart.pos, target: camStart.tgt, fov: isPortrait ? 38 : 34 },
    duration: 4.0,
    seek,
  };
}
