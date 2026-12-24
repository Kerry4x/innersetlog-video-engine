// A08: Three cover picture presets built strictly from our real sets and cast
// (world/hall.js, kit/people.js, kit/cast_rehoboam.js) — 0 to 3 words, legible at 160 px wide.
import * as THREE from 'three';
import { build as buildHall } from '../world/hall.js';
import { buildPerson, pose } from '../kit/people.js';
import * as HOLD from '../kit/hold.js';
import { CAST } from '../kit/cast_rehoboam.js';

export const SPEC = {
  name: 'Thumbnail cover presets (1 Kings 12)',
  source: 'Real 3D sets & cast: world/hall.js, kit/people.js, kit/cast_rehoboam.js',
  by: 'antigravity',
};

export const PRESETS = {
  torn: {
    label: 'Torn between counsel',
    words: ['WHO', 'WON?'],
    accent: '#d6a640',
    sub: '',
  },
  diorama: {
    label: 'Tilted spotlight diorama',
    words: ['TEN', 'GONE'],
    accent: '#c84b3e',
    sub: '',
  },
  face: {
    label: 'Close-up split light',
    words: ['SCORPIONS.'],
    accent: '#e04f43',
    sub: '',
  },
};

function put(scene, key, x, y, z, yaw, o = {}) {
  const c = { ...CAST[key], ...o };
  const R = buildPerson(c);
  R.root.position.set(x, y, z);
  R.root.rotation.y = yaw;
  scene.add(R.root);
  pose(R, { ...c, face: { ...c.face, ...(o.f || {}) }, head: { ...(c.head || {}), ...(o.h || {}) } }, HOLD);
  return R;
}

export function buildCover(scene, preset = 'torn', aspect = 16 / 9) {
  const isWide = aspect > 1.2;
  scene.background = new THREE.Color(preset === 'diorama' ? '#0e0a08' : '#18110c');
  scene.fog = new THREE.Fog('#16100c', preset === 'diorama' ? 9 : 7, 26);

  const hall = buildHall({ rich: true, bays: 5, width: 10, h: 4.8, aisle: 2.2, roof: preset !== 'diorama' });
  scene.add(hall);
  const A = hall.userData.anchor;
  const FL = A.floor;
  const f = A.front;
  const kf = CAST.rehoboam.tall;

  const king = put(scene, 'rehoboam', 0, A.seat[1] - 0.55 * kf + 0.012, A.seat[2] + 0.02, 0, {
    seated: true,
    pose: {
      L: { fwd: -0.05, out: 0.30, bend: 1.5, curl: 0.6 },
      R: { fwd: -0.05, out: 0.30, bend: 1.5, curl: 0.6 },
    },
    f: preset === 'face'
      ? { lid: 0.22, angry: 0.55, look: [-0.28, -0.05], open: 0.12 }
      : { lid: 0.28, angry: 0.22, look: [-0.35, -0.08] },
    h: preset === 'face'
      ? { turn: -0.14, nod: -0.04, tilt: 0.04 }
      : { turn: -0.22, tilt: 0.04 },
  });

  // Ground Rehoboam's hands cleanly on the throne armrests
  hall.updateMatrixWorld(true);
  hall.traverse(m => {
    if (!m.userData.rest) return;
    const b = new THREE.Box3().setFromObject(m);
    const q = new THREE.Vector3((b.min.x + b.max.x) / 2, b.max.y + 0.05, b.max.z - 0.16);
    HOLD.reach(king, m.userData.rest < 0 ? 'L' : 'R', q, { fwd: 0, out: 0.35, bend: 1.4, wrist: -0.3, curl: 0.55 });
  });

  // Flanking camps positioned differently per preset for crisp 160 px silhouette separation!
  if (preset === 'torn') {
    const flankX = isWide ? 1.45 : 1.05;
    const flankZ = isWide ? f + 0.20 : f + 0.35;
    put(scene, 'elder_tall', -flankX, FL, flankZ, 2.05, {
      h: { turn: 0.25, nod: 0.04 },
      f: { lid: 0.1, sad: 0.65, soft: 0.9 },
    });
    put(scene, 'friend_broad', flankX + (isWide ? 0.03 : 0.0), FL, flankZ + (isWide ? 0.05 : 0.0), -2.05, {
      h: { turn: -0.22, nod: -0.05 },
      f: { open: 0.72, raise: 0.65, lid: -0.1 },
    });
  } else if (preset === 'diorama') {
    // Two unmistakably opposed camps splitting away down the long shadowed stone hall
    put(scene, 'elder_tall', -2.25, FL, f + 0.75, 2.15);
    put(scene, 'elder_round', -1.65, FL, f + 1.65, 2.45);
    put(scene, 'elder_bent', -2.50, FL, f + 2.05, 2.25);

    put(scene, 'friend_broad', 2.05, FL, f + 0.65, -2.15);
    put(scene, 'friend_sly', 2.35, FL, f + 1.55, -2.35);
    put(scene, 'friend_copy', 1.65, FL, f + 1.95, -2.45);
  }
  // Preset 'face' keeps the king alone in tight dramatic portrait light!

  scene.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });

  // Strong single-idea lighting per preset (warm amber vs cool slate shadow contrast!)
  const kingHeadY = A.seat[1] + 0.92;
  const kingZ = A.seat[2] + 0.05;

  if (preset === 'torn') {
    scene.add(new THREE.HemisphereLight('#c8a880', '#241c24', 0.42));
    // Warm elder-side key light
    const warm = new THREE.SpotLight('#ffcb82', 195, 22, 0.56, 0.65, 1.5);
    warm.position.set(-4.2, kingHeadY + 1.8, kingZ + 3.4);
    warm.target.position.set(-0.3, kingHeadY - 0.1, kingZ + 0.6);
    warm.castShadow = true;
    warm.shadow.mapSize.set(2048, 2048);
    warm.shadow.normalBias = 0.04;
    scene.add(warm, warm.target);

    // Cool slate tension rim from the young friends' side
    const cool = new THREE.SpotLight('#82aff0', 120, 20, 0.60, 0.75, 1.5);
    cool.position.set(4.4, kingHeadY + 1.4, kingZ + 2.2);
    cool.target.position.set(0.4, kingHeadY, kingZ + 0.5);
    scene.add(cool, cool.target);

    // Dedicated cool-slate front fill aimed squarely at friend_broad so he never crushes black!
    const friendFill = new THREE.SpotLight('#96beff', 145, 16, 0.62, 0.80, 1.4);
    friendFill.position.set(0.85, kingHeadY + 1.55, f + 2.85);
    friendFill.target.position.set(isWide ? 1.45 : 1.05, 1.32, f + 0.25);
    scene.add(friendFill, friendFill.target);

    // Quiet warm glow behind the king's crown for instant silhouette pop at 160 px
    const halo = new THREE.PointLight('#ff9b42', 18, 6, 1.8);
    halo.position.set(0, kingHeadY + 0.55, kingZ - 0.95);
    scene.add(halo);
  } else if (preset === 'diorama') {
    scene.add(new THREE.HemisphereLight('#7887a6', '#18110c', 0.28));
    // Tight overhead theatrical spotlight isolating Rehoboam & casting dramatic long shadows!
    const spot = new THREE.SpotLight('#ffd699', 295, 28, 0.44, 0.55, 1.4);
    spot.position.set(-2.8, 8.2, f + 4.8);
    spot.target.position.set(0, FL + 0.4, f - 0.7);
    spot.castShadow = true;
    spot.shadow.mapSize.set(2048, 2048);
    spot.shadow.normalBias = 0.045;
    scene.add(spot, spot.target);

    const coolRim = new THREE.DirectionalLight('#7d9fd1', 0.72);
    coolRim.position.set(5, 5, -3);
    scene.add(coolRim);
  } else {
    // Extreme tight split-light face study (warm candle left, deep cobalt right!)
    scene.add(new THREE.HemisphereLight('#4c4048', '#140f12', 0.22));
    const keyL = new THREE.DirectionalLight('#ffc978', 3.4);
    keyL.position.set(-3.8, kingHeadY + 0.55, kingZ + 2.2);
    keyL.target.position.set(0, kingHeadY, kingZ);
    keyL.castShadow = true;
    keyL.shadow.mapSize.set(2048, 2048);
    keyL.shadow.normalBias = 0.025;
    scene.add(keyL, keyL.target);

    const rimR = new THREE.DirectionalLight('#6b9ee6', 2.05);
    rimR.position.set(3.6, kingHeadY + 0.25, kingZ + 0.8);
    rimR.target.position.set(0, kingHeadY, kingZ);
    scene.add(rimR, rimR.target);

    const crownK = new THREE.PointLight('#ffd27a', 6, 3.5, 2.0);
    crownK.position.set(-0.3, kingHeadY + 0.75, kingZ - 0.6);
    scene.add(crownK);
  }

  let camera;
  if (preset === 'torn') {
    camera = isWide
      ? { pos: [0.08, kingHeadY + 0.12, f + 3.55], tgt: [0, kingHeadY - 0.28, kingZ + 0.8], fov: 40 }
      : { pos: [0.05, kingHeadY + 0.16, f + 5.65], tgt: [0, kingHeadY - 0.30, kingZ + 0.8], fov: 44 };
  } else if (preset === 'diorama') {
    camera = isWide
      ? { pos: [1.55, 5.15, f + 6.45], tgt: [-0.20, FL + 1.48, f - 0.15], fov: 44 }
      : { pos: [1.05, 6.10, f + 8.35], tgt: [-0.05, FL + 2.55, f - 0.10], fov: 46 };
  } else {
    camera = isWide
      ? { pos: [0.08, kingHeadY + 0.08, kingZ + 1.65], tgt: [-0.48, kingHeadY + 0.04, kingZ], fov: 34 }
      : { pos: [0.12, kingHeadY + 0.12, kingZ + 2.38], tgt: [0.0, kingHeadY + 0.30, kingZ], fov: 38 };
  }

  function drawOverlay(ctx, W, H, _cam) {
    const info = PRESETS[preset] || PRESETS.torn;
    const isPortrait = H > W;

    // Subtle cinematic edge vignette so bold display type reads instantaneously at 160 px
    const vg = ctx.createRadialGradient(W * 0.5, H * 0.48, Math.min(W, H) * 0.22, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(10,7,6,0.58)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.92)';
    ctx.shadowBlur = Math.round(H * 0.032);
    ctx.shadowOffsetY = Math.round(H * 0.006);

    if (preset === 'torn') {
      const fs = Math.round(isPortrait ? W * 0.175 : H * 0.205);
      ctx.font = `900 ${fs}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f8f1e1';
      if (isPortrait) {
        ctx.fillText('WHO', W * 0.5, H * 0.21);
        ctx.fillStyle = info.accent;
        ctx.fillText('WON?', W * 0.5, H * 0.21 + fs * 0.94);
      } else {
        ctx.fillText('WHO WON?', W * 0.5, H * 0.24);
      }
    } else if (preset === 'diorama') {
      const fs = Math.round(isPortrait ? W * 0.165 : H * 0.148);
      ctx.font = `900 ${fs}px Georgia, serif`;
      ctx.textAlign = isPortrait ? 'center' : 'left';
      const x = isPortrait ? W * 0.5 : W * 0.045;
      const y = isPortrait ? H * 0.165 : H * 0.168;
      ctx.fillStyle = '#f8f1e1';
      ctx.fillText('TEN', x, y);
      ctx.fillStyle = info.accent;
      ctx.fillText('GONE', x, y + fs * 0.92);
    } else {
      const fs = Math.round(isPortrait ? W * 0.132 : H * 0.125);
      ctx.font = `900 ${fs}px Georgia, serif`;
      ctx.textAlign = isPortrait ? 'center' : 'left';
      const x = isPortrait ? W * 0.5 : W * 0.045;
      const y = isPortrait ? H * 0.21 : H * 0.55;
      ctx.lineWidth = Math.max(3, Math.round(fs * 0.065));
      ctx.strokeStyle = 'rgba(26, 10, 8, 0.85)';
      ctx.strokeText('SCORPIONS.', x, y);
      ctx.fillStyle = '#d93d32';
      ctx.fillText('SCORPIONS.', x, y);
    }
    ctx.restore();
  }

  return { camera, drawOverlay, hall, king };
}
