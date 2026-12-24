// A08 (v2): Three cover presets built strictly from our real sets & cast
// (world/hall.js, kit/people.js, kit/cast_rehoboam.js) — 1 to 2 bold words, legible at 160 px wide.
import * as THREE from 'three';
import { build as buildHall } from '../world/hall.js';
import { buildPerson, pose } from '../kit/people.js';
import * as HOLD from '../kit/hold.js';
import { CAST } from '../kit/cast_rehoboam.js';
import { mat } from '../world/materials.js';

export const SPEC = {
  name: 'Thumbnail cover presets v2 (1 Kings 12)',
  source: 'Real 3D sets & cast: world/hall.js, kit/people.js, kit/cast_rehoboam.js',
  by: 'antigravity',
};

export const PRESETS = {
  torn: {
    label: 'Two voices (old hand vs ringed young hand)',
    words: ['TWO', 'VOICES'],
    ideas: ['TWO VOICES', 'WRONG SIDE', 'HE LISTENED.'],
    accent: '#e0a943',
  },
  verdict: {
    label: 'Turned away (tight crown & jaw profile)',
    words: ['HE', 'REFUSED.'],
    ideas: ['HE REFUSED.', 'ONE WORD.', 'BIG MISTAKE.'],
    accent: '#d9483b',
  },
  face: {
    label: 'Shouting split light',
    words: ['SCORPIONS.'],
    ideas: ['SCORPIONS.', 'NO MERCY.', 'TOO FAR.'],
    accent: '#e04f43',
  },
  diorama: {
    label: 'In-video hall diorama (not for small cover)',
    words: ['TEN', 'GONE'],
    accent: '#c84b3e',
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

/**
 * Builds a chunky sculpted clay forearm + hand resting firmly ON the top curve of the king's shoulder.
 * side = -1 (left shoulder, old elder hand) | +1 (right shoulder, young friend hand with gold signet ring!)
 */
function buildShoulderHand({ skinColor, sleeveColor, trimColor, side = -1, hasRing = false }) {
  const g = new THREE.Group();
  const skinMat = mat('plaster').clone();
  skinMat.color.set(skinColor);
  skinMat.roughness = 0.72;
  const sleeveMat = mat('wool_cream').clone();
  sleeveMat.color.set(sleeveColor);
  sleeveMat.roughness = 0.92;
  const trimMat = mat('ochre').clone();
  trimMat.color.set(trimColor);
  trimMat.roughness = 0.85;

  // Forearm curving naturally in from slightly behind & outward (no straight pool-cue bars!)
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.095, 0.66, 16), sleeveMat);
  arm.rotation.z = side * Math.PI * 0.42;
  arm.rotation.y = -side * 0.24;
  arm.position.set(side * 0.36, 0.07, -0.05);
  arm.castShadow = arm.receiveShadow = true;
  g.add(arm);

  // Rolled sleeve cuff overlapping forearm seamlessly into wrist
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.070, 0.016, 10, 18), trimMat);
  cuff.rotation.y = Math.PI * 0.5 - side * 0.24;
  cuff.rotation.x = side * -0.22;
  cuff.position.set(side * 0.095, 0.02, 0.015);
  g.add(cuff);

  // Slightly larger wrist + palm cupping squarely over the shoulder cap
  const wrist = new THREE.Mesh(new THREE.SphereGeometry(0.052, 16, 12), skinMat);
  wrist.position.set(side * 0.07, 0.018, 0.025);
  g.add(wrist);

  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.072, 18, 14), skinMat);
  palm.scale.set(1.12, 0.64, 1.06);
  palm.position.set(0.0, 0.015, 0.055);
  palm.castShadow = palm.receiveShadow = true;
  g.add(palm);

  // Four chunky clay fingers draping down over front edge of shoulder
  for (let i = 0; i < 4; i++) {
    const fx = (i - 1.5) * 0.032;
    const fLen = i === 1 || i === 2 ? 0.105 : 0.088;
    const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, fLen, 6, 10), skinMat);
    finger.rotation.x = 1.24;
    finger.rotation.z = -side * 0.08;
    finger.position.set(fx, -0.026, 0.118);
    finger.castShadow = finger.receiveShadow = true;
    g.add(finger);

    // Bold gleaming gold signet ring with crimson stone on young friend's hand!
    if (hasRing && i === 2) {
      const ringBand = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0085, 10, 20), mat('gold'));
      ringBand.rotation.x = 0.25;
      ringBand.position.set(fx, -0.004, 0.102);
      g.add(ringBand);

      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.018, 14, 12), mat('crimson'));
      gem.scale.set(0.95, 0.72, 1.15);
      gem.position.set(fx, 0.018, 0.110);
      g.add(gem);
    }
  }

  return g;
}

export function buildCover(scene, preset = 'torn', aspect = 16 / 9) {
  const isWide = aspect > 1.2;
  scene.background = new THREE.Color(preset === 'diorama' ? '#0e0a08' : '#140e0a');
  scene.fog = new THREE.Fog('#140e0a', preset === 'diorama' ? 9 : 5.5, 22);

  const hall = buildHall({ rich: true, bays: 5, width: 10, h: 4.8, aisle: 2.2, roof: preset !== 'diorama' });
  scene.add(hall);
  const A = hall.userData.anchor;
  const FL = A.floor;
  const f = A.front;
  const kf = CAST.rehoboam.tall;

  const kingFace = preset === 'face'
    ? { lid: 0.14, angry: 0.96, open: 0.80, smile: 0, raise: 0, look: [0.0, -0.02] }
    : preset === 'torn'
      ? { lid: 0.22, angry: 0.45, open: 0.20, smile: 0, raise: 0.10, look: [-0.28, -0.04] }
      : preset === 'verdict'
        ? { lid: 0.28, angry: 0.88, open: 0.0, smile: 0, raise: 0, look: [0.36, -0.08] }
        : { lid: 0.28, angry: 0.22, look: [-0.35, -0.08] };

  const kingHead = preset === 'face'
    ? { turn: -0.08, nod: -0.08, tilt: 0.03 }
    : preset === 'torn'
      ? { turn: -0.06, nod: -0.03, tilt: 0.02 }
      : preset === 'verdict'
        ? { turn: 0.42, nod: -0.08, tilt: -0.04 }
        : { turn: -0.22, tilt: 0.04 };

  const king = put(scene, 'rehoboam', 0, A.seat[1] - 0.55 * kf + 0.012, A.seat[2] + 0.02, 0, {
    seated: true,
    pose: {
      L: { fwd: -0.05, out: 0.30, bend: 1.5, curl: 0.6 },
      R: { fwd: -0.05, out: 0.30, bend: 1.5, curl: 0.6 },
    },
    f: kingFace,
    h: kingHead,
  });

  if (preset === 'face') king.root.rotation.x = 0.08;

  hall.updateMatrixWorld(true);
  hall.traverse(m => {
    if (!m.userData.rest) return;
    const b = new THREE.Box3().setFromObject(m);
    const q = new THREE.Vector3((b.min.x + b.max.x) / 2, b.max.y + 0.05, b.max.z - 0.16);
    HOLD.reach(king, m.userData.rest < 0 ? 'L' : 'R', q, { fwd: 0, out: 0.35, bend: 1.4, wrist: -0.3, curl: 0.55 });
  });

  const kingHeadY = A.seat[1] + 0.92;
  const kingZ = A.seat[2] + 0.05;

  if (preset === 'torn') {
    // Seated cleanly ON TOP of Rehoboam's shoulders (y=-0.23, z=-0.04) so they grip his mantle instead of floating at chest!
    const oldHand = buildShoulderHand({
      skinColor: '#b9744f',
      sleeveColor: '#dfd3b8',
      trimColor: '#7a5a34',
      side: -1,
      hasRing: false,
    });
    oldHand.position.set(-0.27, kingHeadY - 0.22, kingZ + 0.02);
    oldHand.rotation.set(0.18, 0.20, -0.14);
    scene.add(oldHand);

    const youngHand = buildShoulderHand({
      skinColor: '#bd6f45',
      sleeveColor: '#9e3828',
      trimColor: '#e0b252',
      side: 1,
      hasRing: true,
    });
    youngHand.position.set(0.27, kingHeadY - 0.22, kingZ + 0.02);
    youngHand.rotation.set(0.18, -0.20, 0.14);
    scene.add(youngHand);
  } else if (preset === 'verdict') {
    // Elder placed cleanly beside/behind left side in widescreen only (no stray dark blob at bottom edge of 9:16!)
    if (isWide) {
      put(scene, 'elder_tall', -0.92, FL, kingZ + 0.32, 1.55, {
        h: { turn: 0.18, nod: -0.02 },
        f: { lid: 0.22, sad: 0.85, soft: 0.9 },
      });
    }
  } else if (preset === 'diorama') {
    put(scene, 'elder_tall', -2.25, FL, f + 0.75, 2.15);
    put(scene, 'elder_round', -1.65, FL, f + 1.65, 2.45);
    put(scene, 'elder_bent', -2.50, FL, f + 2.05, 2.25);
    put(scene, 'friend_broad', 2.05, FL, f + 0.65, -2.15);
    put(scene, 'friend_sly', 2.35, FL, f + 1.55, -2.35);
    put(scene, 'friend_copy', 1.65, FL, f + 1.95, -2.45);
  }

  scene.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });

  if (preset === 'torn') {
    // Rich moody split lighting (NO blown-out chalk-white skin!)
    scene.add(new THREE.HemisphereLight('#4c3d3c', '#140f16', 0.18));
    const warm = new THREE.DirectionalLight('#ffb962', 2.85);
    warm.position.set(-3.2, kingHeadY + 0.75, kingZ + 2.1);
    warm.target.position.set(-0.15, kingHeadY - 0.10, kingZ + 0.05);
    warm.castShadow = true;
    warm.shadow.mapSize.set(2048, 2048);
    warm.shadow.normalBias = 0.025;
    scene.add(warm, warm.target);

    const cool = new THREE.DirectionalLight('#5f98f2', 2.45);
    cool.position.set(3.2, kingHeadY + 0.55, kingZ + 1.6);
    cool.target.position.set(0.15, kingHeadY - 0.10, kingZ + 0.05);
    scene.add(cool, cool.target);

    const halo = new THREE.PointLight('#ffbb66', 4.5, 4.0, 2.0);
    halo.position.set(-0.15, kingHeadY + 0.65, kingZ - 0.75);
    scene.add(halo);
  } else if (preset === 'verdict') {
    scene.add(new THREE.HemisphereLight('#443c44', '#120e12', 0.22));
    const warm = new THREE.SpotLight('#ffc878', 155, 16, 0.52, 0.60, 1.5);
    warm.position.set(-3.4, kingHeadY + 0.9, kingZ + 2.4);
    warm.target.position.set(-0.4, kingHeadY - 0.05, kingZ + 0.15);
    warm.castShadow = true;
    warm.shadow.mapSize.set(2048, 2048);
    warm.shadow.normalBias = 0.03;
    scene.add(warm, warm.target);

    const cool = new THREE.DirectionalLight('#6496e0', 2.2);
    cool.position.set(3.8, kingHeadY + 0.35, kingZ + 1.2);
    cool.target.position.set(0.1, kingHeadY, kingZ);
    scene.add(cool, cool.target);
  } else if (preset === 'diorama') {
    scene.add(new THREE.HemisphereLight('#7887a6', '#18110c', 0.28));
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
    scene.add(new THREE.HemisphereLight('#544248', '#140e12', 0.26));
    const keyL = new THREE.DirectionalLight('#ffc978', 3.1);
    keyL.position.set(-3.4, kingHeadY + 0.55, kingZ + 2.4);
    keyL.target.position.set(0, kingHeadY, kingZ);
    keyL.castShadow = true;
    keyL.shadow.mapSize.set(2048, 2048);
    keyL.shadow.normalBias = 0.025;
    scene.add(keyL, keyL.target);

    const rimR = new THREE.DirectionalLight('#6b9ee6', 2.1);
    rimR.position.set(3.5, kingHeadY + 0.25, kingZ + 1.0);
    rimR.target.position.set(0, kingHeadY, kingZ);
    scene.add(rimR, rimR.target);

    const mouthFill = new THREE.PointLight('#ffdfba', 2.2, 3.0, 2.0);
    mouthFill.position.set(0.0, kingHeadY - 0.05, kingZ + 0.95);
    scene.add(mouthFill);
  }

  let camera;
  if (preset === 'torn') {
    // Full crown cleanly below title text + large centered face + both shoulder hands clearly readable!
    camera = isWide
      ? { pos: [0.0, kingHeadY + 0.06, kingZ + 2.25], tgt: [0.0, kingHeadY + 0.08, kingZ + 0.02], fov: 36 }
      : { pos: [0.0, kingHeadY + 0.06, kingZ + 2.95], tgt: [0.0, kingHeadY + 0.16, kingZ + 0.02], fov: 40 };
  } else if (preset === 'verdict') {
    camera = isWide
      ? { pos: [0.35, kingHeadY + 0.06, kingZ + 2.42], tgt: [-0.42, kingHeadY + 0.05, kingZ + 0.06], fov: 36 }
      : { pos: [0.22, kingHeadY + 0.08, kingZ + 2.90], tgt: [-0.14, kingHeadY + 0.16, kingZ + 0.06], fov: 40 };
  } else if (preset === 'diorama') {
    camera = isWide
      ? { pos: [1.55, 5.15, f + 6.45], tgt: [-0.20, FL + 1.48, f - 0.15], fov: 44 }
      : { pos: [1.05, 6.10, f + 8.35], tgt: [-0.05, FL + 2.55, f - 0.10], fov: 46 };
  } else {
    // Shouting face with full crown inside frame in BOTH 16:9 and 9:16!
    camera = isWide
      ? { pos: [0.06, kingHeadY + 0.08, kingZ + 1.98], tgt: [-0.46, kingHeadY + 0.09, kingZ + 0.04], fov: 35 }
      : { pos: [0.08, kingHeadY + 0.08, kingZ + 2.28], tgt: [0.0, kingHeadY + 0.24, kingZ + 0.04], fov: 38 };
  }

  function drawOverlay(ctx, W, H, _cam) {
    const info = PRESETS[preset] || PRESETS.torn;
    const isPortrait = H > W;

    const vg = ctx.createRadialGradient(W * 0.5, H * 0.48, Math.min(W, H) * 0.24, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(10,7,6,0.58)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.92)';
    ctx.shadowBlur = Math.round(H * 0.032);
    ctx.shadowOffsetY = Math.round(H * 0.006);

    if (preset === 'torn') {
      const fs = Math.round(isPortrait ? W * 0.168 : H * 0.145);
      ctx.font = `900 ${fs}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = Math.max(3, Math.round(fs * 0.065));
      ctx.strokeStyle = 'rgba(16, 10, 6, 0.88)';
      if (isPortrait) {
        ctx.strokeText('TWO', W * 0.5, H * 0.145);
        ctx.fillStyle = '#f8f1e1';
        ctx.fillText('TWO', W * 0.5, H * 0.145);
        ctx.strokeText('VOICES', W * 0.5, H * 0.145 + fs * 0.90);
        ctx.fillStyle = info.accent;
        ctx.fillText('VOICES', W * 0.5, H * 0.145 + fs * 0.90);
      } else {
        ctx.strokeText('TWO VOICES', W * 0.5, H * 0.145);
        ctx.fillStyle = '#f8f1e1';
        ctx.fillText('TWO VOICES', W * 0.5, H * 0.145);
      }
    } else if (preset === 'verdict') {
      const fs = Math.round(isPortrait ? W * 0.162 : H * 0.155);
      ctx.font = `900 ${fs}px Georgia, serif`;
      ctx.textAlign = isPortrait ? 'center' : 'left';
      const x = isPortrait ? W * 0.5 : W * 0.048;
      const y = isPortrait ? H * 0.18 : H * 0.44;
      ctx.lineWidth = Math.max(3, Math.round(fs * 0.065));
      ctx.strokeStyle = 'rgba(20, 8, 8, 0.88)';
      ctx.strokeText('HE', x, y);
      ctx.fillStyle = '#f8f1e1';
      ctx.fillText('HE', x, y);
      ctx.strokeText('REFUSED.', x, y + fs * 0.92);
      ctx.fillStyle = info.accent;
      ctx.fillText('REFUSED.', x, y + fs * 0.92);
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
      const y = isPortrait ? H * 0.18 : H * 0.55;
      ctx.lineWidth = Math.max(3, Math.round(fs * 0.065));
      ctx.strokeStyle = 'rgba(26, 10, 8, 0.88)';
      ctx.strokeText('SCORPIONS.', x, y);
      ctx.fillStyle = '#d93d32';
      ctx.fillText('SCORPIONS.', x, y);
    }
    ctx.restore();
  }

  return { camera, drawOverlay, hall, king };
}
