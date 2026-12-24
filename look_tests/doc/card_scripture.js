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
    ref: '1 KINGS 12:8 · KJV',
    text: 'But he forsook the counsel of the old men, which they had given him, and consulted with the young men that were grown up with him, and which stood before him:',
    highlight: 'forsook the counsel of the old men',
    accent: '#8b2c3a',
  },
  '1ki12_14': {
    ref: '1 KINGS 12:14 · KJV',
    text: 'And spake to them after the counsel of the young men, saying, My father made your yoke heavy, and I will add to your yoke: my father also chastised you with whips, but I will chastise you with scorpions.',
    highlight: 'I will chastise you with scorpions.',
    accent: '#8b2c3a',
  },
  '2sa12_7': {
    ref: '2 SAMUEL 12:7 · KJV',
    text: 'And Nathan said to David, Thou art the man.',
    highlight: 'Thou art the man.',
    accent: '#8b2c3a',
  },
};

const clamp01 = x => Math.max(0, Math.min(1, x));
const eIO = t => { t = clamp01(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const eOut = t => { t = clamp01(t); return 1 - Math.pow(1 - t, 3); };

/**
 * Generates a warm handmade parchment canvas texture (seeded fibres, deckled edges,
 * crisp KJV typography, and animated hand-drawn crimson highlighter brush under the key phrase!).
 */
function paintCardCanvas(canvas, { ref, text, highlight, accent, markProg, isPortrait }) {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext('2d');
  const rng = seeded(1214);

  // Base warm linen parchment tone matching world/materials.js
  const bg = ctx.createRadialGradient(W * 0.45, H * 0.42, W * 0.08, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
  bg.addColorStop(0, '#f3e9d2');
  bg.addColorStop(0.65, '#e8d8b7');
  bg.addColorStop(1, '#d3bc92');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Soft seeded paper fibres (subtle, never noisy specks!)
  ctx.save();
  ctx.globalAlpha = 0.14;
  for (let i = 0; i < 160; i++) {
    const x = rng() * W, y = rng() * H, len = 18 + rng() * 55, ang = (rng() - 0.5) * 0.5;
    ctx.strokeStyle = i % 2 ? '#9c7c52' : '#fffaf0';
    ctx.lineWidth = 1.2 + rng() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.restore();

  // Inner editorial double border rule
  const pad = Math.round(W * 0.065);
  ctx.strokeStyle = 'rgba(110, 82, 48, 0.28)';
  ctx.lineWidth = 3;
  ctx.strokeRect(pad * 0.68, pad * 0.68, W - pad * 1.36, H - pad * 1.36);

  // Reference badge bar (deep crimson + serif reference)
  const refSize = Math.round(isPortrait ? H * 0.044 : H * 0.058);
  const badgeY = pad * 1.25;
  ctx.font = `700 ${refSize}px system-ui, sans-serif`;
  const refW = ctx.measureText(ref).width;
  ctx.fillStyle = accent;
  ctx.fillRect(pad, badgeY - refSize * 0.88, refW + 34, refSize * 1.38);
  ctx.fillStyle = '#f8f0df';
  ctx.fillText(ref, pad + 17, badgeY + refSize * 0.12);

  // Right-side quiet "KING JAMES VERSION" mark
  ctx.font = `italic 500 ${Math.round(refSize * 0.72)}px Georgia, serif`;
  ctx.fillStyle = 'rgba(84, 62, 38, 0.62)';
  const tag = 'Scripture';
  ctx.fillText(tag, W - pad - ctx.measureText(tag).width, badgeY + refSize * 0.05);

  // Wrap body verse cleanly so every line reads fast on a phone
  const bodySize = Math.round(
    isPortrait
      ? (text.length > 180 ? H * 0.062 : (text.length > 90 ? H * 0.068 : (text.length > 55 ? H * 0.082 : H * 0.105)))
      : (text.length > 180 ? H * 0.065 : (text.length > 90 ? H * 0.072 : (text.length > 55 ? H * 0.088 : H * 0.115)))
  );
  const lineH = bodySize * 1.34;
  const maxW = W - pad * 2;
  ctx.font = `600 ${bodySize}px Georgia, serif`;

  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);

  // Track exact character indices so highlight sweeps strictly behind `highlight` words across line wraps!
  const hlStart = text.toLowerCase().indexOf((highlight || '').toLowerCase());
  const hlEnd = hlStart >= 0 ? hlStart + highlight.length : -1;
  const totalBlockH = lines.length * lineH;
  const textAreaTop = badgeY + refSize * 1.45;
  const textAreaH = H - textAreaTop - pad * 0.9;
  const startY = textAreaTop + (textAreaH - totalBlockH) * 0.45 + bodySize * 0.85;

  // First pass: measure highlight spans per line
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
      spans.push({ x0: x0 - 6, x1: x1 + 8, y: ly, h: bodySize * 1.12 });
    }
    charCursor += line.length + 1;
  }

  // Animated hand-brushed highlight stroke sweeping left-to-right across all matched spans
  const totalSpanLen = spans.reduce((s, p) => s + (p.x1 - p.x0), 0);
  let remaining = totalSpanLen * clamp01(markProg);
  for (const sp of spans) {
    if (remaining <= 0) break;
    const fullW = sp.x1 - sp.x0;
    const drawW = Math.min(fullW, remaining);
    remaining -= fullW;

    ctx.save();
    ctx.fillStyle = 'rgba(139, 44, 58, 0.82)'; // deep royal crimson wash
    ctx.beginPath();
    ctx.moveTo(sp.x0, sp.y - sp.h * 0.78);
    ctx.lineTo(sp.x0 + drawW, sp.y - sp.h * 0.82);
    ctx.lineTo(sp.x0 + drawW - 3, sp.y + sp.h * 0.22);
    ctx.lineTo(sp.x0 + 2, sp.y + sp.h * 0.26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Second pass: crisp serif ink text (highlighted words flip cream for maximum phone contrast!)
  charCursor = 0;
  let remInk = totalSpanLen * clamp01(markProg);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const ly = startY + i * lineH;
    const lStart = charCursor;
    const lEnd = charCursor + line.length;

    // Draw full line in deep sepia ink first
    ctx.fillStyle = '#241a12';
    ctx.fillText(line, pad, ly);

    // Overdraw highlighted slice in warm ivory once brush passes over it
    if (hlStart >= 0 && lEnd > hlStart && lStart < hlEnd && remInk > 0) {
      const a = Math.max(0, hlStart - lStart);
      const b = Math.min(line.length, hlEnd - lStart);
      const x0 = pad + ctx.measureText(line.slice(0, a)).width;
      const x1 = pad + ctx.measureText(line.slice(0, b)).width;
      const fullW = (x1 + 8) - (x0 - 6);
      const clipW = Math.min(fullW, remInk);
      remInk -= fullW;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0 - 6, ly - bodySize * 1.1, clipW, bodySize * 1.5);
      ctx.clip();
      ctx.fillStyle = '#fdf6e7';
      ctx.fillText(line, pad, ly);
      ctx.restore();
    }
    charCursor += line.length + 1;
  }

  // Quiet bottom brass divider flourish
  ctx.fillStyle = 'rgba(139, 44, 58, 0.35)';
  ctx.fillRect(pad, H - pad * 0.92, Math.min(W * 0.28, 220), 4);
}

/**
 * Builds a slightly curved, thick handmade deckled-edge parchment card mesh
 * (never a flat paper sheet — real thickness + subtle bevelled corner curl!).
 */
function buildParchmentMesh(cardW, cardH, texture) {
  const segX = 20, segY = 14;
  const rng = seeded(404);
  const shape = new THREE.Shape();
  const hw = cardW * 0.5, hh = cardH * 0.5;
  const stepsX = 16, stepsY = 12;

  // Deckled hand-torn perimeter outline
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
    depth: 0.024, // real thick cotton rag card edge!
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  // Normalize front-face UVs strictly to [0, 1] x [0, 1] so canvas text maps crisp edge-to-edge!
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
    // Subtle corner lift curl so evening raking light gives the card physical depth
    const edge = (px / hw) * (px / hw) + (py / hh) * (py / hh);
    pos.setZ(i, pz + 0.022 * Math.max(0, edge - 0.45) * (py > 0 ? 1 : 0.7));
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

export function build({ verse = '1ki12_8', aspect = 9 / 16 } = {}) {
  const vData = VERSES[verse] || VERSES['1ki12_8'];
  const isPortrait = aspect < 1.0;

  const root = new THREE.Group();
  root.name = `Scripture card (${vData.ref})`;

  const texCanvas = document.createElement('canvas');
  texCanvas.width = isPortrait ? 1080 : 1280;
  texCanvas.height = isPortrait ? 900 : 660;
  const texture = new THREE.CanvasTexture(texCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const cardW = isPortrait ? 1.66 : 2.24;
  const cardH = isPortrait ? 1.40 : 1.16;
  const cardGroup = new THREE.Group();
  const card = buildParchmentMesh(cardW, cardH, texture);
  cardGroup.add(card);

  // Small crimson wax seal attached squarely ON TOP of the corner (follows card drop/tilt, zero corner clipping!)
  const sealX = cardW * 0.42;
  const sealZ = cardH * 0.43;
  // Local parchment corner curl height at (sealX, sealZ)
  const edge = (sealX / (cardW * 0.5)) ** 2 + (sealZ / (cardH * 0.5)) ** 2;
  const topY = 0.030 + 0.022 * Math.max(0, edge - 0.45) * 0.7;
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.105, 0.028, 22), mat('crimson'));
  seal.position.set(sealX, topY + 0.014, sealZ);
  seal.castShadow = seal.receiveShadow = true;
  seal.name = 'Wax seal';
  cardGroup.add(seal);

  const sealRim = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.011, 8, 22), mat('crimson'));
  sealRim.rotation.x = Math.PI / 2;
  sealRim.position.set(sealX, topY + 0.029, sealZ);
  cardGroup.add(sealRim);

  const sealStamp = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.008, 16), mat('gold'));
  sealStamp.position.set(sealX, topY + 0.028, sealZ);
  cardGroup.add(sealStamp);

  cardGroup.position.y = 0.012;
  cardGroup.rotation.y = -0.026;
  root.add(cardGroup);

  // PerspectiveCamera FOV is vertical! In 9:16 (aspect=0.5625), hFOV is narrow so y=5.55 frames full 1.66m card cleanly.
  const camStart = isPortrait ? { pos: [0.06, 5.55, 0.72], tgt: [0, 0.03, 0.14] } : { pos: [0.05, 2.75, 0.44], tgt: [0, 0.03, 0.02] };
  const camEnd = isPortrait ? { pos: [0.02, 5.15, 0.58], tgt: [0, 0.03, 0.12] } : { pos: [0.02, 2.52, 0.36], tgt: [0, 0.03, 0.02] };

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
      paintCardCanvas(texCanvas, { ...vData, markProg, isPortrait });
      texture.needsUpdate = true;
      lastProg = markProg;
    }
    // Gentle drop-in slide during first 0.45 s
    const drop = eOut(t / 0.45);
    cardGroup.position.y = 0.012 + (1 - drop) * 0.08;
    cardGroup.rotation.y = THREE.MathUtils.lerp(-0.055, -0.022, drop);
  }

  // Initial paint
  paintCardCanvas(texCanvas, { ...vData, markProg: 0, isPortrait });
  texture.needsUpdate = true;

  return {
    group: root,
    camera: { position: camStart.pos, target: camStart.tgt, fov: isPortrait ? 38 : 34 },
    duration: 4.0,
    seek,
  };
}
