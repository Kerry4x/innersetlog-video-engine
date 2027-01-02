// Independent clay figures for the Tell Balata cast. Dimensions are in metres.
import { buildCharacter, clay, knit, poleAt } from '../kit/claychar.js';
import { sandalFoot } from '../kit/feet.js';
import { hold } from '../kit/hold.js';
import { bodyOf, carry } from '../kit/cloth.js';
import { dressHead } from './codex_hair.js';
import { menderEar, unifyMenderTunic } from './codex_mender.js';
import { ridge } from '../kit/ridge.js';
import { timber, WOOD } from '../kit/craft.js';
export const DESIGNS = {
  loomkeeper: {
    title: 'The loom keeper', story: 'A small, older dyer who can tell whose cloth is coming by its footsteps.',
    height: 1.61, neck: [0.035, 0.066, 0.051, 0.048], hem: 0.185, shoulder: 0.136, hip: 0.191, reach: 0.42, stance: 0.077,
    skull: [0.174, 0.220, 0.148], jaw: -0.23, crown: 0.08, slope: 0.093,
    nose: [-0.044, 0.043, 0.081, 0.070], eye: [0.077, 0.023, 0.058, 0.033],
    ear: [0.033, 0.058, 0.030], mouth: 0.117, pose: [0.128, 0.064],
    skin: '#ad7254', garment: '#666948', trim: '#b48e5e', mantle: '#a38a68', hair: '#554849',
    coiffure: 'wrap', finished: true,
  },
  runner: {
    title: 'The steps runner', story: 'A narrow, rangy messenger who listens with her head already turning toward the stairs.',
    height: 1.87, neck: [0.052, 0.057, 0.045, 0.043], hem: 0.445, shoulder: 0.152, hip: 0.142, reach: 0.49, stance: 0.067,
    skull: [0.149, 0.236, 0.151], jaw: -0.17, crown: 0.20, slope: -0.045,
    nose: [-0.005, 0.036, 0.070, 0.075], eye: [0.061, 0.038, 0.053, 0.042],
    ear: [0.031, 0.059, 0.028], mouth: 0.099, pose: [-0.026, 0.067],
    skin: '#b88061', garment: '#a28c4f', trim: '#747753', mantle: '#617470', hair: '#3d2c28',
    coiffure: 'swept', finished: true,
  },
  basketmender: {
    title: 'The basket mender', story: 'A stooped older woman carries repaired baskets home to the households they came from.',
    height: 1.56, neck: [0.039, 0.078, 0.052, 0.058], hem: 0.195, shoulder: 0.194, hip: 0.268, reach: 0.435, stance: 0.112,
    skull: [0.205, 0.178, 0.153], jaw: 0.19, crown: -0.23, slope: 0.13,
    nose: [-0.043, 0.047, 0.075, 0.082], eye: [0.089, 0.035, 0.050, 0.030],
    ear: [0.033, 0.052, 0.034], mouth: 0.107, pose: [0.105, -0.09],
    skin: '#985f46', garment: '#645872', trim: '#9c775e', mantle: '#a79a83', hair: '#c5b8a4',
    coiffure: 'cropped', finished: true,
  },
  storekeeper: {
    title: 'The oil counter', story: 'An exacting storekeeper with heavy eyelids and a chin that leads every argument.',
    height: 1.78, hem: 0.11, shoulder: 0.176, hip: 0.178, reach: 0.48, stance: 0.090,
    skull: [0.184, 0.206, 0.179], jaw: 0.30, crown: -0.18, slope: 0.049,
    nose: [-0.031, 0.032, 0.108, 0.092], eye: [0.075, 0.028, 0.050, 0.029],
    ear: [0.040, 0.060, 0.033], mouth: 0.114, pose: [0.043, -0.048],
    skin: '#c28a5f', garment: '#81845e', trim: '#c0a16d', mantle: '#9b886d', hair: '#635043',
    coiffure: 'fringe',
  },
  watercarrier: {
    title: 'The cistern keeper', story: 'A quiet, round-faced neighbour who knows which household needs water first.',
    height: 1.69, hem: 0.15, shoulder: 0.159, hip: 0.225, reach: 0.435, stance: 0.103,
    skull: [0.211, 0.186, 0.152], jaw: -0.04, crown: 0.14, slope: -0.027,
    nose: [-0.031, 0.050, 0.048, 0.054], eye: [0.098, 0.016, 0.057, 0.041],
    ear: [0.030, 0.042, 0.024], mouth: 0.128, pose: [0.006, 0.026],
    skin: '#8a553c', garment: '#827482', trim: '#bb9b77', mantle: '#a99173', hair: '#352d2a',
    coiffure: 'coils',
  },
  boundaryman: {
    title: 'The hillside surveyor', story: 'An old stone setter who remembers the former edge of every terrace.',
    height: 1.86, hem: 0.30, shoulder: 0.203, hip: 0.134, reach: 0.52, stance: 0.105,
    skull: [0.168, 0.217, 0.158], jaw: -0.08, crown: -0.23, slope: 0.105,
    nose: [-0.011, 0.029, 0.096, 0.091], eye: [0.067, 0.031, 0.050, 0.030],
    ear: [0.047, 0.063, 0.036], mouth: 0.103, pose: [0.079, -0.035],
    skin: '#a46a4c', garment: '#8a7962', trim: '#b59880', mantle: '#727767', hair: '#766b61',
    coiffure: 'bald',
  },
};

export const WHO = Object.keys(DESIGNS);

export function build(who, { THREE: T }) {
  const d = DESIGNS[who];
  if (!d) throw new RangeError('Unknown Codex character: ' + who);
  const root = new T.Group();
  const body = new T.Group();
  const head = new T.Group();
  root.add(body);
  body.add(head);
  const material = (color, roughness = 0.88) => new T.MeshStandardMaterial({ color, roughness });
  const finished = Boolean(d.finished);
  const skin = finished ? clay(d.skin, { roughness: 0.72, bumpScale: 0.44 }) : material(d.skin, 0.93);
  const earInside = material(new T.Color(d.skin).lerp(new T.Color('#73463b'), 0.18));
  const hair = finished ? clay(d.hair, { roughness: 0.76, bumpScale: 0.38 }) : material(d.hair, 0.90);
  const woven = (tone, repeat, bump) => {
    const surface = knit(tone, repeat).clone();
    surface.roughness = 0.84;
    surface.sheen = 0.09;
    surface.bumpScale = bump;
    return surface;
  };
  const cloth = woven(d.garment, [4.4, 6.2], 0.064);
  const trim = woven(d.trim, [5, 1], 0.052);
  const wrap = woven(d.mantle, [5.6, 3.1], 0.054);
  const white = material('#eee7d7', 0.86);
  const dark = material('#26221d', 0.90);
  // The kit's hand constructor is private. Take only its two hand rigs and mount them on this sculpt.
  const kitHands = buildCharacter({ skin: d.skin, tunic: d.garment }).arms.map(arm => arm.hand);
  const [sx, sy, sz] = d.skull;
  const lightLip = material(new T.Color(d.skin).lerp(new T.Color('#93624e'), 0.19));
  const span = d.height - sy * 2 - 0.09;
  const neckY = span + (d.neck?.[0] ?? -0.02);
  const backCurve = y => {
    const t = T.MathUtils.smoothstep(y, 0.47, span);
    return who === 'basketmender' ? -0.032 * Math.sin(Math.PI * t) + 0.027 * t * t : 0;
  };
  const bodyDepth = y => d.pose[0] * Math.max(0, (y - d.hem) / (span - d.hem)) * 0.62 + backCurve(y);
  const headCenter = sy - 0.032;
  head.position.set(0, neckY, d.pose[0] + backCurve(neckY));
  const sphere = new T.SphereGeometry(1, 30, 22);
  const small = new T.SphereGeometry(1, 20, 14);
  const ellipsoid = (group, scales, center, surface, geom = sphere) => {
    const m = new T.Mesh(geom, surface);
    m.scale.fromArray(scales);
    m.position.fromArray(center);
    group.add(m);
    return m;
  };

  // The surface function is used for the face attachments as well as the skull itself.
  const width = v => sx * (1 + d.jaw * Math.max(0, -v) + d.crown * Math.max(0, v));
  const depthShift = v => d.slope * v * 0.32;
  const front = (x, y) => {
    const v = (y - headCenter) / sy;
    return depthShift(v) + sz * Math.sqrt(Math.max(0, 1 - v * v - (x / width(v)) ** 2));
  };
  const skullShape = sphere.clone();
  const sp = skullShape.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const v = sp.getY(i);
    sp.setXYZ(i, sp.getX(i) * width(v), headCenter + sy * v, sp.getZ(i) * sz + depthShift(v));
  }
  skullShape.computeVertexNormals();
  head.add(new T.Mesh(skullShape, skin));
  const [, neckBase, neckThroat, neckDepth] = d.neck ?? [0, sx * 0.42, sx * 0.35, sz * 0.49];
  const neckRows = [[span - 0.087, 0, 0], [span - 0.073, neckBase, 0],
    [span - 0.030, neckBase * 0.96, 0.12], [span + 0.006, neckThroat, 0.40],
    [Math.max(span + 0.013, neckY + 0.024), neckThroat * 0.98, 0.76], [neckY + 0.052, neckThroat * 1.11, 1],
    [neckY + 0.062, 0, 1]];
  const neckGeometry = new T.LatheGeometry(neckRows.map(([y, radius]) => new T.Vector2(radius, y)), 48);
  const neckPoints = neckGeometry.attributes.position;
  const neckRoot = bodyDepth(span);
  const underJaw = head.position.z + depthShift(-0.80) - 0.013;
  for (let i = 0; i < neckPoints.count; i++) {
    const [, , t] = neckRows[i % neckRows.length];
    const radialDepth = neckPoints.getZ(i);
    const depth = radialDepth * neckDepth / neckBase;
    neckPoints.setZ(i, T.MathUtils.lerp(neckRoot, underJaw, t) + depth);
  }
  neckGeometry.computeVertexNormals();
  const neck = new T.Mesh(neckGeometry, skin);
  neck.name = 'neck';
  body.add(neck);

  // A solid, elliptical tunic with integrated shoulder and hem forms.
  function tunic(rows, surface, part) {
    const profile = rows.map(([y, rx]) => new T.Vector2(rx, y));
    const meshGeometry = new T.LatheGeometry(profile, 52);
    const p = meshGeometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      const row = rows[i % rows.length];
      const theta = Math.atan2(p.getX(i), p.getZ(i));
      const hemFold = y <= d.hem + 0.16 ? Math.sin(theta * 3 + 0.4) * 0.017 : 0;
      const rx = p.getX(i), rz = p.getZ(i);
      const beltPull = part === 'closed tunic' && y < waist
        ? Math.exp(-((((y - waist) + 0.09) / 0.074) ** 2)) * Math.cos(theta * 3 - 0.9) * 0.085 : 0;
      const folds = finished && part === 'closed tunic'
        ? (Math.cos(4 * theta + 0.65 + 4 * y) * 0.048 + Math.cos(7 * theta - 0.8 - 5 * y) * 0.026)
          * (1 - T.MathUtils.smoothstep(y, waist - 0.09, waist + 0.02)) : 0;
      const fullness = who === 'basketmender' && rz > 0 && row[1] > 0
        ? 0.055 * (rz / row[1]) * Math.exp(-(((y - breast) / 0.23) ** 2)) : 0;
      const beltStand = who === 'basketmender' && part === 'woven sash' && row[1] > 0
        ? 0.014 * rz / row[1] : 0;
      const depth = rz * row[2] * (1 + beltPull + folds) + bodyDepth(y) + fullness + beltStand;
      const frontOpening = finished && row[1] > 0
        && (part === 'closed tunic' || part === 'closed bound collar')
        ? Math.max(0, rz / row[1]) * T.MathUtils.smoothstep(y, span - 0.082, span - 0.008)
          * (who === 'basketmender' ? 0.026 : who === 'loomkeeper' ? 0.019 : 0.013)
        : 0;
      p.setXYZ(i, rx * (1 + hemFold + beltPull + folds), y + hemFold * rz - frontOpening, depth);
    }
    meshGeometry.computeVertexNormals();
    const mesh = new T.Mesh(meshGeometry, surface);
    mesh.name = part;
    body.add(mesh);
    return mesh;
  }
  const waist = span * 0.69;
  const breast = span * 0.84;
  const girdle = d.hip * 0.84;
  const garmentRows = [[d.hem, 0, 0.62], [d.hem, d.hip * 1.04, 0.81],
    [d.hem + 0.006, d.hip * 1.065, 0.81], [d.hem + 0.033, d.hip * 1.087, 0.84],
    [d.hem + 0.055, d.hip * 1.09, 0.81], [waist - 0.16, d.hip * 1.035, 0.76],
    [waist - 0.12, d.hip, 0.75], [waist - 0.065, d.hip * 0.94, 0.76],
    [waist, girdle, 0.80], [breast, d.shoulder * 1.04, 0.81],
    [span * 0.915, d.shoulder * 1.14, 0.73], [span - 0.053, d.shoulder * 1.03, 0.74],
    [span - 0.030, d.shoulder * 0.78, 0.79], [span - 0.011, sx * 0.45, 0.92],
    [span, sx * 0.34, 0.90], [span, 0, 0.8]];
  const garment = tunic(garmentRows, [cloth, wrap, trim], 'closed tunic');
  // The undersurface and rolled edge belong to the tunic's own closed profile.
  // No separate band can sink into the fold or end before either corner.
  const hemSegments = 3;
  const segmentCount = garmentRows.length - 1;
  const indices = garment.geometry.index.array;
  const lowerIndices = [], clothIndices = [], collarIndices = [];
  const collarStart = who === 'basketmender' ? segmentCount - 3 : segmentCount;
  for (let base = 0; base < indices.length; base += segmentCount * 6) {
    lowerIndices.push(...indices.subarray(base, base + hemSegments * 6));
    clothIndices.push(...indices.subarray(base + hemSegments * 6, base + collarStart * 6));
    collarIndices.push(...indices.subarray(base + collarStart * 6, base + segmentCount * 6));
  }
  garment.geometry.setIndex([...lowerIndices, ...clothIndices, ...collarIndices]);
  garment.geometry.addGroup(0, lowerIndices.length, 1);
  garment.geometry.addGroup(lowerIndices.length, clothIndices.length, 0);
  if (collarIndices.length) garment.geometry.addGroup(lowerIndices.length + clothIndices.length, collarIndices.length, 2);
  const seamMaterial = material(new T.Color(d.garment).lerp(new T.Color(d.trim), 0.42));
  const caster = new T.Raycaster();
  garment.updateMatrixWorld(true);
  const onTunic = (point, normal) => {
    caster.set(new T.Vector3(point.x, point.y, 1), new T.Vector3(0, 0, -1));
    const hit = caster.intersectObject(garment, false)[0];
    if (!hit) throw new Error('Sewn seam went beyond tunic');
    point.copy(hit.point);
    normal.copy(hit.normal);
  };
  const seamPoints = [[0.043, waist - 0.102], [0.052, waist + 0.009], [0.060, breast],
    [0.048, span * 0.922]].map(([x, y]) => new T.Vector3(x, y, 0));
  const seam = new T.Mesh(ridge(seamPoints, { on: onTunic, r: 0.008, sink: 0.5,
    flat: 0.68, taper: [0.58, 0.3], N: 22, S: 10 }), seamMaterial);
  seam.name = 'lapped linen seam';
  body.add(seam);
  const sash = tunic([[waist - 0.025, 0, 0.79], [waist - 0.025, girdle * 1.04, 0.79],
    [waist - 0.006, girdle * 1.07, 0.81], [waist + 0.032, girdle * 1.08, 0.78],
    [waist + 0.043, girdle * 1.025, 0.77], [waist + 0.043, 0, 0.77]], trim, 'woven sash');
  sash.userData.part = 'belt';
  let collar;
  if (finished && who !== 'basketmender') {
    collar = tunic([[span - 0.048, 0, 0.86], [span - 0.046, sx * 0.56, 1.06],
      [span - 0.031, sx * 0.57, 1.16], [span - 0.016, sx * 0.53, 1.12],
      [span - 0.009, sx * 0.46, 1.10], [span - 0.009, 0, 1]], trim, 'closed bound collar');
    collar.userData.part = 'collar';
  }
  if (finished) {
    const knotX = who === 'loomkeeper' ? -0.075 : 0.065;
    const knotZ = bodyDepth(waist) + girdle * 0.79
      + (who === 'basketmender' ? 0.055 * Math.exp(-(((waist - breast) / 0.23) ** 2)) : 0);
    ellipsoid(body, [0.037, 0.023, 0.025], [knotX, waist + 0.008, knotZ], trim, small);
    for (const side of [-1, 1]) {
      const tail = ellipsoid(body, [0.014, 0.060, 0.016],
        [knotX + side * 0.015, waist - 0.056, knotZ + 0.018], trim, small);
      tail.rotation.z = side * 0.16;
    }
  }
  const garmentFit = who === 'basketmender' ? garment.clone() : garment;
  if (garmentFit !== garment) {
    garmentFit.visible = false;
    garmentFit.name = 'Mender tunic fitting surface';
    body.add(garmentFit);
  }
  const restCloth = garment.geometry.attributes.position.array.slice();
  function followStride(phase, strength) {
    if (who !== 'runner') return;
    // Ease the back and front of the hem out together. Keep the belt and upper seam stationary.
    const push = Math.abs(Math.sin(phase)) * 0.21 * strength;
    const geometry = garment.geometry;
    const p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const offset = i * 3, y = restCloth[offset + 1], z = restCloth[offset + 2];
      const give = 1 - T.MathUtils.smoothstep(y, d.hem, d.hem + 0.165);
      p.setZ(i, z * (1 + give * (z < 0 ? 0.12 + push : push * 0.47)));
    }
    p.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
  }

  const arms = [];
  const legs = [];
  for (const sign of [-1, 1]) {
    const shoulder = new T.Group();
    body.add(shoulder);
    const shoulderY = span * (finished ? 0.951 : 0.913);
    shoulder.position.set(sign * d.shoulder, shoulderY, bodyDepth(shoulderY));
    const upper = d.reach * 0.50;
    const lower = d.reach * 0.50;
    const handScale = finished ? 0.94 : d.coiffure === 'wrap' ? 0.78 : 0.87;
    const armR = 0.080 * handScale;
    const forearmR = 0.072 * handScale;
    const sleeveGeometry = new T.CylinderGeometry(1, 1, 1, 21, 16);
    const sleeve = new T.Mesh(sleeveGeometry, cloth);
    sleeve.name = sign < 0 ? 'left sleeve' : 'right sleeve';
    shoulder.add(sleeve);
    const meshSource = sleeveGeometry.attributes.position.array.slice();
    const elbow = new T.Group();
    elbow.position.y = -upper;
    shoulder.add(elbow);
    ellipsoid(elbow, [forearmR * 0.88, 0.033, forearmR * 0.91], [0, -lower + 0.038, 0], wrap, small);
    const hand = kitHands[sign < 0 ? 0 : 1];
    hand.g.position.set(0, -lower, 0);
    hand.g.scale.setScalar(handScale);
    elbow.add(hand.g);
    arms.push({ shoulder, elbow, hand, sign, s: sign, upper, lower, armR, forearmR, sleeve, sleeveGeometry, meshSource });

    const leg = new T.Group();
    root.add(leg);
    const hipY = Math.max(0.51, waist - 0.12);
    const stepStance = who === 'basketmender' ? sign * 0.024 : 0;
    leg.position.set(sign * d.stance, hipY, (who === 'runner' ? 0.016 : -0.022) + stepStance);
    const footScale = d.coiffure === 'wrap' ? 0.82 : 0.91;
    const foot = sandalFoot(d.skin, { side: sign, leg: (d.hem + 0.095) / footScale, wrap: d.coiffure === 'swept' });
    foot.scale.setScalar(footScale);
    foot.position.set(0, -hipY, 0);
    leg.add(foot);
    legs.push({ g: leg, foot, hipY, sign });
  }

  const fitMenderTunic = who === 'basketmender'
    ? unifyMenderTunic(T, body, garmentFit, arms, { hem: d.hem, span, shoulderDepth: bodyDepth, cloth, wrap, trim })
    : null;
  if (fitMenderTunic) {
    for (const arm of arms) arm.sleeve.visible = false;
  }

  function updateMenderTunic() {
    const fitted = fitMenderTunic?.();
    if (fitted) {
      if (garment.geometry !== garmentFit.geometry) garment.geometry.dispose();
      garment.geometry = fitted.geometry;
      garment.material = fitted.surface;
    }
  }

  const props = new Map();
  const suspended = [];
  let lastClothTime = null;
  function hangProp(side, bag, name, strap, length, neck) {
    bag.name = name;
    bag.userData.role = 'held by';
    bag.userData.heldThing = true;
    const arm = arms[side === 'L' ? 0 : 1];
    const [x, y] = poleAt(0.0128);
    const grip = new T.Vector3(-arm.s * x, y, 0);
    const half = 0.073;
    const bridge = new T.Mesh(new T.CapsuleGeometry(0.0058, (2 * half - 0.012) / arm.hand.g.scale.x, 6, 14)
      .rotateX(Math.PI / 2), strap);
    bridge.name = name + ' grip cord';
    bridge.position.copy(grip);
    bridge.userData.heldThing = true;
    arm.hand.g.add(bridge);
    const layer = new T.Group();
    layer.matrixAutoUpdate = false;
    root.add(layer);
    layer.add(bag);
    // The cloth solver emits world coordinates. An inverse root layer keeps those
    // coordinates valid while its bag and ropes still belong to the character.
    const adapter = {
      root: { parent: layer, matrixWorld: root.matrixWorld, worldToLocal: v => root.worldToLocal(v) },
      arms: arms.map(a => ({ ...a, el: a.elbow })),
    };
    const gripSurfaces = new Set();
    arm.hand.g.traverse(o => {
      if (o.isMesh && !o.userData.heldThing) gripSurfaces.add(o);
    });
    const B = bodyOf({ root }, { every: 3, skip: o => o !== garment && o !== sash
      && !o.name.endsWith('sleeve') && !gripSurfaces.has(o) });
    let solver;
    function resetCarry() {
      for (const rope of solver?.cords ?? []) {
        rope.geometry.dispose();
        rope.removeFromParent();
      }
      solver = carry(adapter, side, bag, { length, half, neck, grip, strap, B,
        along: 0.28, across: 0.15, middle: () => root.getWorldPosition(new T.Vector3()), follow: 0.25 });
      for (const rope of solver.cords) {
        rope.name = name + ' drop cord';
        rope.userData.heldThing = true;
      }
    }
    props.set(side, bag);
    suspended.push({ step(elapsed) {
      root.updateWorldMatrix(true, true);
      layer.matrix.copy(root.matrixWorld).invert();
      layer.updateMatrixWorld(true);
      B.step();
      const fresh = !solver || elapsed <= 0 || elapsed > 0.21;
      if (fresh) resetCarry();
      const dt = fresh ? 1 / 24 : elapsed;
      const steps = Math.max(1, Math.round(dt * 24));
      for (let i = 0; i < steps; i++) solver.step(dt / steps);
    } });
  }

  function bindProp(side, object, name) {
    object.name = name;
    object.userData.role = 'held by';
    object.userData.heldThing = true;
    hold({ arms }, side, object, { grip: 'pole' });
    props.set(side, object);
  }
  const leather = material('#7e5137', 0.91);
  if (who === 'runner') {
    const pouch = new T.Group();
    const sewnHide = clay('#855c3b', { roughness: 0.79, bumpScale: 0.33 });
    const drawstring = material('#aa885d');
    const rows = [[0, 0], [0.038, 0.005], [0.067, 0.025], [0.078, 0.058],
      [0.074, 0.087], [0.053, 0.113], [0.028, 0.139], [0.032, 0.158], [0, 0.154]];
    const leatherBody = new T.LatheGeometry(rows.map(([r, y]) => new T.Vector2(r, y)), 52);
    const points = leatherBody.attributes.position;
    for (let i = 0; i < points.count; i++) {
      const x = points.getX(i), y = points.getY(i), z = points.getZ(i);
      const gathers = 1 + 0.16 * Math.cos(8 * Math.atan2(x, z)) * T.MathUtils.smoothstep(y, 0.082, 0.146);
      points.setXYZ(i, x * gathers, y, 0.70 * z * gathers);
    }
    leatherBody.computeVertexNormals();
    const flask = new T.Mesh(leatherBody, sewnHide);
    flask.position.y = -0.145;
    pouch.add(flask);
    const tie = new T.Mesh(new T.TorusGeometry(0.026, 0.006, 10, 36).rotateX(-Math.PI / 2), drawstring);
    tie.scale.z = 0.80;
    pouch.add(tie);
    hangProp('R', pouch, 'Drawstring messenger pouch', drawstring, 0.123, 0.020);
  }
  if (who === 'loomkeeper') {
    const shuttle = new T.Group();
    const cedar = WOOD('#795138');
    const shaft = new T.Mesh(timber(0.0184, 0.154, 0.016, { seed: 12, depth: 0.0007, fine: false }), cedar);
    shuttle.add(shaft);
    for (const sign of [-1, 1]) {
      const end = ellipsoid(shuttle, [0.023, 0.049, 0.014],
        [0, sign * 0.115, 0], material('#8c6548'), small);
      end.rotation.z = sign * 0.10;
    }
    const thread = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.046, 18), woven('#bd935b', [2.2, 1], 0.07));
    thread.position.set(0, 0.109, 0.012);
    shuttle.add(thread);
    bindProp('R', shuttle, 'Cedar weaving shuttle');

    const yarn = new T.Group();
    const ochre = woven('#c7995b', [5, 4], 0.018);
    const wound = ellipsoid(yarn, [0.063, 0.059, 0.067], [0, -0.048, 0], ochre);
    for (const angle of [-0.64, 0.24, 0.95]) {
      const geometry = new T.TorusGeometry(0.059, 0.0044, 8, 44);
      const winding = new T.Mesh(geometry, ochre);
      winding.rotation.set(Math.PI * 0.48, angle, angle * 0.7);
      winding.position.copy(wound.position);
      yarn.add(winding);
    }
    const knot = ellipsoid(yarn, [0.021, 0.012, 0.024], [0, 0, 0], ochre, small);
    knot.name = 'Wool tie';
    hangProp('L', yarn, 'Tied ball of dyed wool', ochre, 0.099, 0.019);
  }
  let fitHarness;
  if (who === 'basketmender') {
    const reeds = woven('#b68a56', [7, 3], 0.024);
    const bindings = material('#886441');
    const load = new T.Group();
    load.name = 'Nest of three repaired baskets';
    load.userData.role = 'worn';
    load.position.set(0.030, 0.43, -0.398);
    load.rotation.set(-0.31, 0.018, -0.067);
    body.add(load);
    for (const [height, radius, offset] of [[0.38, 0.373, 0], [0.37, 0.337, 0.145], [0.32, 0.303, 0.282]]) {
      const profile = [[0, 0], [0.61, 0], [0.68, 0.08], [0.84, 0.43], [1, 0.96],
        [0.98, 1], [0.94, 0.98], [0.78, 0.47], [0.61, 0.10], [0, 0.075]]
        .map(([r, h]) => new T.Vector2(r * radius, h * height));
      const bowl = new T.Mesh(new T.LatheGeometry(profile, 56), reeds);
      bowl.position.y = offset;
      load.add(bowl);
      for (const h of [0.47, 0.64, 0.80, 0.965]) {
        const boundR = radius * (0.84 + (h - 0.43) / (0.96 - 0.43) * 0.16);
        const rim = new T.Mesh(new T.TorusGeometry(boundR, h > 0.9 ? 0.016 : 0.009, 10, 56), bindings);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = offset + height * h;
        load.add(rim);
      }
    }
    // Translate the whole stack forward until its closest surface meets the tunic.
    garment.updateMatrixWorld(true);
    load.updateMatrixWorld(true);
    const point = new T.Vector3();
    const back = new T.Vector3(0, 0, 1);
    let clearance = Infinity;
    load.traverse(mesh => {
      if (!mesh.isMesh) return;
      const positions = mesh.geometry.attributes.position;
      for (let i = 0; i < positions.count; i += 2) {
        point.fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld);
        caster.set(new T.Vector3(point.x, point.y, -1), back);
        const hit = caster.intersectObject(garmentFit, false)[0];
        if (hit) clearance = Math.min(clearance, hit.point.z - point.z);
      }
    });
    if (Number.isFinite(clearance)) load.position.z += clearance - 0.0015;
    // Flexible wicker beds into the back of the tunic across the lower basket's side.
    // Deform the wall and its bindings with the same function so they stay together.
    load.updateMatrixWorld(true);
    for (const mesh of load.children.slice(0, 5)) {
      const positions = mesh.geometry.attributes.position;
      for (let i = 0; i < positions.count; i++) {
        point.fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld);
        const facing = T.MathUtils.smoothstep(point.z - load.position.z, 0.072, 0.228);
        const center = 1 - T.MathUtils.smoothstep(Math.abs(point.x - load.position.x), 0.105, 0.218);
        const fade = T.MathUtils.smoothstep(point.y, 0.48, 0.57)
          * (1 - T.MathUtils.smoothstep(point.y, 0.84, 0.98));
        if (facing * center * fade === 0) continue;
        caster.set(new T.Vector3(point.x, point.y, -1), back);
        const hit = caster.intersectObject(garmentFit, false)[0];
        if (!hit) continue;
        point.z += Math.max(0, hit.point.z - point.z - 0.002) * facing * center * fade;
        mesh.worldToLocal(point);
        positions.setXYZ(i, point.x, point.y, point.z);
      }
      mesh.geometry.computeVertexNormals();
      mesh.geometry.computeBoundingSphere();
    }
    const straps = [-1, 1].map(() => {
      const mesh = new T.Mesh(undefined, leather);
      mesh.name = 'Basket harness';
      body.add(mesh);
      return mesh;
    });
    const junction = new T.Mesh(new T.TorusGeometry(0.022, 0.005, 10, 28), leather);
    junction.name = 'Harness front clasp';
    body.add(junction);
    let fittedHand;
    fitHarness = () => {
      const left = arms[0].hand.g;
      const [gripX, gripY] = poleAt(0.0128);
      const gripPoint = z => body.worldToLocal(left.localToWorld(new T.Vector3(gripX, gripY, z)));
      const grip = gripPoint(0);
      const gripEnds = [gripPoint(-0.077), gripPoint(0.077)].sort((a, b) => a.y - b.y);
      if (fittedHand && gripEnds.every((point, i) => point.distanceToSquared(fittedHand[i]) < 1e-10)) return;
      fittedHand = gripEnds;
      const gripAxis = gripEnds[1].clone().sub(gripEnds[0]).normalize();
      const torso = [garmentFit, sash, collar, neck].filter(Boolean);
      body.updateWorldMatrix(true, true);
      const world = new T.Vector3(), direction = new T.Vector3(), from = new T.Vector3();
      for (const [index, sign] of [-1, 1].entries()) {
        const x = sign * (sign < 0 ? 0.087 : 0.073);
        const shoulderY = span + (sign < 0 ? -0.007 : 0.004);
        const surface = bodyDepth(shoulderY);
        const upper = new T.Vector3(x, load.position.y + 0.29, load.position.z + 0.225);
        const overShoulder = new T.Vector3(x, shoulderY, surface - 0.024);
        const shoulderRoute = [upper, new T.Vector3(x, shoulderY - 0.058, surface - 0.095),
          overShoulder, new T.Vector3(x, shoulderY - 0.058, surface + 0.070)];
        const fastenerY = waist + 0.031;
        const fastener = new T.Vector3(sign * 0.022, fastenerY, bodyDepth(fastenerY) + 0.226);
        const radiusAt = p => index === 0
          ? 0.0049 + 0.0104 * T.MathUtils.smoothstep(p.distanceTo(grip), 0.048, 0.115) : 0.0153;
        let route;
        if (index === 0) {
          route = new T.CurvePath();
          route.add(new T.CatmullRomCurve3([...shoulderRoute,
            gripEnds[1].clone().addScaledVector(gripAxis, 0.018), gripEnds[1]]));
          route.add(new T.LineCurve3(gripEnds[1], gripEnds[0]));
          route.add(new T.CatmullRomCurve3([gripEnds[0],
            gripEnds[0].clone().addScaledVector(gripAxis, -0.018), fastener]));
        } else {
          route = new T.CatmullRomCurve3([...shoulderRoute, fastener]);
        }
        const keepOutside = (point, margin) => {
          const z = bodyDepth(point.y);
          direction.set(point.x, 0, point.z - z).normalize();
          from.set(0, point.y, z).addScaledVector(direction, 0.72);
          body.localToWorld(from);
          body.localToWorld(world.copy(point));
          caster.set(from, direction.transformDirection(body.matrixWorld).negate());
          const hit = caster.intersectObjects(torso, false)[0];
          if (hit) {
            const distance = world.clone().sub(from).dot(caster.ray.direction);
            world.addScaledVector(caster.ray.direction, -Math.max(0, distance - hit.distance + margin));
            point.copy(body.worldToLocal(world));
          }
        };
        // Fit the strap outside the sewn tunic and belt before and after smoothing.
        const centerline = route.getSpacedPoints(94);
        for (const point of centerline) keepOutside(point, 0.005);
        if (index === 1) {
          junction.position.copy(centerline.at(-1));
          junction.position.x = 0;
          keepOutside(junction.position, 0.011);
        }
        const curve = new T.CatmullRomCurve3(centerline);
        const geometry = new T.TubeGeometry(curve, 96, 0.019, 12);
        const vertices = geometry.attributes.position;
        const axis = new T.Vector3(), position = new T.Vector3();
        const outward = new T.Vector3(), tangent = new T.Vector3();
        for (let row = 0; row <= 96; row++) {
          const u = row / 96;
          curve.getPointAt(u, axis);
          curve.getTangentAt(u, tangent);
          const over = T.MathUtils.smoothstep(axis.y, span - 0.097, span);
          outward.set(axis.x, over * 0.27, (axis.z - bodyDepth(axis.y)) * (1 - 0.76 * over));
          outward.addScaledVector(tangent, -outward.dot(tangent)).normalize();
          for (let col = 0; col <= 12; col++) {
            const i = row * 13 + col;
            const size = radiusAt(axis);
            position.fromBufferAttribute(vertices, i).sub(axis).multiplyScalar(size / 0.019);
            if (size > 0.007) {
              position.addScaledVector(outward, -position.dot(outward) * (1 - 0.003 / size));
            }
            position.add(axis);
            keepOutside(position, 0.0015);
            vertices.setXYZ(i, position.x, position.y, position.z);
          }
        }
        const indices = Array.from(geometry.index.array);
        for (let col = 1; col < 11; col++) {
          indices.push(0, col + 1, col, 96 * 13, 96 * 13 + col, 96 * 13 + col + 1);
        }
        geometry.setIndex(indices);
        geometry.computeVertexNormals();
        straps[index].geometry.dispose();
        straps[index].geometry = geometry;
      }
    };
  }

  for (const sign of [-1, 1]) {
    const [ex, ey, ez] = d.ear;
    const x = sign * (sx + ex * 0.03);
    const y = headCenter - 0.022 + (d.coiffure === 'bald' ? 0.018 : 0);
    const z = d.coiffure === 'swept' ? 0.013 : -0.008;
    if (who === 'basketmender') {
      head.add(menderEar(T, skin, sign, [sign * (sx - 0.015), y - 0.003, z]));
      continue;
    }
    if (!finished) {
      const ear = ellipsoid(head, [ex, ey, ez], [x, y, z], skin);
      ear.name = 'ear';
      ear.rotation.z = -sign * 0.24;
      ellipsoid(ear, [0.43, 0.55, 0.33], [sign * 0.16, -0.01, 0.82], earInside, small);
      continue;
    }
    // Roll the helix inward around a recessed bowl. The front root and
    // smaller lower lobe sit inside the head, where the auricle is attached.
    const outline = [], triangles = [];
    const sections = 40, rings = [[0, 0.34], [0.24, 0.24], [0.51, 0.32],
      [0.69, 0.54], [0.84, 0.91], [0.93, 1.03], [1, 0.73], [0.88, 0.04], [0, -0.82]];
    for (const [j, [r, lift]] of rings.entries()) {
      for (let i = 0; i < sections; i++) {
        const a = i * Math.PI * 2 / sections;
        const v = Math.cos(a), u = Math.sin(a);
        const lobe = T.MathUtils.smoothstep(-v, 0.39, 1);
        const root = T.MathUtils.smoothstep(u, 0.35, 1) * (1 - 0.78 * lobe);
        const rounded = 0.52 + 0.48 * Math.sqrt(Math.max(0, 1 - v * v));
        const rim = lift * rounded * (1 - root * 0.59) + lobe * 0.11;
        outline.push(sign * (rim * ex - 0.008 * root), r * v * ey, r * u * ez * (1 - 0.32 * lobe) - 0.13 * v * ey);
        if (j < rings.length - 1) {
          const q = j * sections + i, k = j * sections + (i + 1) % sections;
          const tri = [q, k, q + sections, k, k + sections, q + sections];
          if (sign > 0) triangles.push(...tri);
          else triangles.push(tri[0], tri[2], tri[1], tri[3], tri[5], tri[4]);
        }
      }
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(outline, 3));
    geometry.setIndex(triangles);
    geometry.computeVertexNormals();
    const ear = new T.Mesh(geometry, skin);
    ear.name = 'ear';
    ear.position.set(x - sign * 0.007, y, z);
    ear.rotation.z = -sign * 0.19;
    head.add(ear);
  }

  const [ny, nw, nh, nd] = d.nose;
  const noseY = headCenter + ny;
  let noseSurface = sphere;
  if (who === 'loomkeeper' || who === 'runner') {
    noseSurface = new T.SphereGeometry(1, 48, 32);
    const points = noseSurface.attributes.position;
    for (let i = 0; i < points.count; i++) {
      const x = points.getX(i), y = points.getY(i), z = points.getZ(i);
      // A light crease between the bridge and the wing, inside the existing profile.
      const wing = Math.exp(-(((Math.abs(x) - 0.61) / 0.21) ** 2 + ((y + 0.22) / 0.24) ** 2));
      points.setZ(i, z - Math.max(0, z) * wing * 0.055);
    }
    noseSurface.computeVertexNormals();
  }
  const nose = ellipsoid(head, [nw, nh, nd], [0, noseY, front(0, noseY) - nd * 0.24], skin, noseSurface);
  nose.rotation.x = d.coiffure === 'fringe' || d.coiffure === 'bald' ? -0.41 : -0.17;
  const eyelids = [];
  const brows = [];
  for (const sign of [-1, 1]) {
    const [ex, ey, ew, eh] = d.eye;
    const x = ex * sign;
    const y = headCenter + ey;
    const z = front(x, y);
    const socket = new T.Group();
    socket.position.set(x, y, z - 0.023);
    socket.rotation.y = sign * 0.14;
    head.add(socket);
    ellipsoid(socket, [ew + 0.011, eh + 0.010, 0.026], [0, 0, 0.001], skin);
    const eyeDepth = 0.025;
    const eye = ellipsoid(socket, [ew, eh, eyeDepth], [0, -0.001, 0.010], white);
    const pupil = ellipsoid(socket, [ew * 0.24, eh * 0.44, 0.005],
      [0.004 * sign, 0, 0.034], dark, small);
    const lid = () => {
      const mesh = new T.Mesh(new T.SphereGeometry(1, 96, 20), skin);
      mesh.scale.set(ew * 1.026, eh * 1.035, eyeDepth + 0.0035);
      mesh.position.copy(eye.position);
      socket.add(mesh);
      return mesh;
    };
    eyelids.push({ pupil, upper: lid(), lower: lid(), ew, eh, eyeDepth });
    const browY = y + eh + 0.024;
    const eyebrow = new T.Mesh(small.clone(), hair);
    head.add(eyebrow);
    brows.push({ eyebrow, x, y: browY, sign, width: ew });

  }

  const mouthY = headCenter - sy * (who === 'basketmender' ? 0.64 : 0.57);
  const mouthLayers = [dark, lightLip].map(surface => {
    const geometry = small.clone();
    const mesh = new T.Mesh(geometry, surface);
    head.add(mesh);
    return mesh;
  });

  // Shape a closed hair shell directly over this head's surface. Each style has its own hairline.
  function proposalHairCap(style, surface) {
    const columns = 96;
    const rings = 19;
    const points = [];
    const indices = [];
    const hairSurface = (angle, row) => {
      const along = Math.cos(angle);
      const across = Math.sin(angle);
      const earLimit = Math.exp(-((Math.abs(along) / 0.32) ** 2));
      const frontLine = style === 'cropped' ? 0.76 : style === 'wrap' ? 0.62 : 0.57;
      const line = frontLine * Math.max(0, along)
        + (style === 'cropped' ? 0.065 * T.MathUtils.smoothstep(along, 0.49, 0.83) : 0)
        - (style === 'swept' ? 0.56 : 0.69) * Math.max(0, -along)
        + 0.47 * earLimit + (style === 'swept' ? 0.11 * across : 0);
      const polar = Math.acos(T.MathUtils.clamp(line, -0.80, 0.84)) * row;
      const v = Math.cos(polar);
      const bulge = style === 'swept'
        ? 0.046 * Math.max(0, v) ** 3 * (0.67 + 0.45 * across * Math.sin(polar))
        : style === 'wrap' ? 0.013 + 0.007 * Math.cos(angle * 5) * Math.sin(polar)
        : 0.006 * (1 + Math.cos(angle * (style === 'coils' ? 10 : 6))) * Math.sin(polar);
      const taper = T.MathUtils.smoothstep(row, 0.80, 1);
      const parting = finished && style !== 'wrap'
        ? 0.017 * Math.pow(0.5 + 0.5 * Math.cos(angle * (style === 'swept' ? 7 : 9) - 4.9 * row), 2)
          * Math.sin(Math.PI * row) : 0;
      const thick = (0.021 + bulge + parting) * (1 - taper) - 0.0045 * taper;
      return new T.Vector3(across * (width(v) + thick) * Math.sin(polar),
        headCenter + (sy + thick) * v, depthShift(v) + along * (sz + thick) * Math.sin(polar));
    };
    for (let j = 0; j <= rings; j++) {
      for (let i = 0; i <= columns; i++) {
        const p = hairSurface(i / columns * Math.PI * 2, j / rings);
        points.push(p.x, p.y, p.z);
        if (i && j) {
          const k = j * (columns + 1) + i;
          indices.push(k - columns - 2, k - columns - 1, k, k - columns - 2, k, k - 1);
        }
      }
    }
    const cap = points.length / 3;
    points.push(0, headCenter, -0.008);
    for (let i = 0; i < columns; i++) indices.push(cap, rings * (columns + 1) + i + 1, rings * (columns + 1) + i);
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3));
    // The ring indexing above winds the visible shell inward.
    for (let i = 0; i < indices.length; i += 3) [indices[i + 1], indices[i + 2]] = [indices[i + 2], indices[i + 1]];
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const piece = new T.Mesh(geometry, surface);
    piece.userData.hair = style !== 'wrap';
    if (style === 'wrap') piece.userData.part = 'headcloth';
    head.add(piece);
    if (style === 'swept' || style === 'wrap') {
      const bands = style === 'swept'
        ? [[-0.43, 0.58, 1.70], [-0.10, 0.45, 1.84], [0.28, 0.37, 1.97]]
        : [[-1.22, 0.61, 1.42], [-1.45, 0.77, 1.15]];
      const accent = material(new T.Color(style === 'wrap' ? d.mantle : d.hair).multiplyScalar(1.17));
      const trace = new T.Raycaster();
      const origin = new T.Vector3(0, headCenter, 0);
      const onCap = (p, n) => {
        const ray = p.clone().sub(origin).normalize();
        trace.set(origin.clone().addScaledVector(ray, 0.50), ray.negate());
        const hit = trace.intersectObject(piece, false)[0];
        if (!hit) throw new Error('Hair lock went outside its cap');
        p.copy(hit.point);
        n.copy(hit.normal);
      };
      for (const [from, row, to] of bands) {
        const path = [0, 0.22, 0.49, 0.75, 1].map(t =>
          hairSurface(T.MathUtils.lerp(from, to, t), row - 0.16 * Math.sin(Math.PI * t) + 0.19 * t));
        const strand = new T.Mesh(ridge(path, { on: onCap, r: style === 'swept' ? 0.014 : 0.013,
          sink: 0.48, flat: 0.70, taper: [0.4, 0.72], N: 22, S: 10 }), accent);
        strand.userData.hair = style === 'swept';
        if (style === 'wrap') strand.userData.part = 'headcloth';
        head.add(strand);
      }
    }
  }
  if (finished) dressHead(T, head, d.coiffure, { sx, sy, sz, width, depthShift, center: headCenter, hair, wrap });
  else if (d.coiffure !== 'bald') proposalHairCap(d.coiffure, d.coiffure === 'wrap' ? wrap : hair);
  if (!finished && d.coiffure === 'wrap') {
    const knot = ellipsoid(head, [0.061, 0.038, 0.054],
      [-sx * 0.67, headCenter - 0.080, -0.112], wrap);
    knot.rotation.z = 0.28;
    knot.userData.part = 'headcloth';
    for (const [dx, dy, tilt] of [[-0.018, -0.124, -0.23], [0.026, -0.106, 0.29]]) {
      const tail = ellipsoid(head, [0.031, 0.057, 0.021],
        [-sx * 0.67 + dx, headCenter + dy, -0.144], wrap);
      tail.rotation.z = tilt;
      tail.userData.part = 'headcloth';
    }
  }
  if (!finished && (d.coiffure === 'cropped' || d.coiffure === 'coils')) {
    const count = d.coiffure === 'coils' ? 9 : 6;
    for (let i = 0; i < count; i++) {
      const theta = 2.2 + i / (count - 1) * 1.95;
      const coil = ellipsoid(head, [0.045, 0.044, 0.045],
        [0.116 * Math.sin(theta), headCenter + sy * (0.69 + 0.09 * Math.cos(i * 2.1)), -0.026 + 0.080 * Math.cos(theta)], hair, small);
      coil.userData.hair = true;
    }
  }
  if (d.coiffure === 'bald' || d.coiffure === 'fringe') {
    const beard = ellipsoid(head, [sx * 0.56, 0.075, 0.055],
      [0, headCenter - sy * 0.74, 0.082], hair);
    beard.name = 'beard';
  }
  function shapeLid(lid, upper, limit) {
    const p = lid.geometry.attributes.position;
    const uv = lid.geometry.attributes.uv;
    const stop = Math.acos(T.MathUtils.clamp(limit, -0.97, 0.97));
    for (let i = 0; i < p.count; i++) {
      const azimuth = uv.getX(i) * Math.PI * 2;
      const v = 1 - uv.getY(i);
      const polar = upper ? stop * v : stop + (Math.PI - stop) * v;
      const flat = Math.sin(polar);
      p.setXYZ(i, -Math.cos(azimuth) * flat, Math.cos(polar), Math.sin(azimuth) * flat);
    }
    p.needsUpdate = true;
    lid.geometry.computeVertexNormals();
    lid.geometry.computeBoundingSphere();
  }

  function setFace(f = {}) {
    const { lid = 0, raise = 0, sad = 0, angry = 0, joy = 0, open = 0, look = [0, 0] } = f;
    for (const a of eyelids) {
      const upperCut = T.MathUtils.clamp((who === 'basketmender' ? 0.40 : 0.54) + 0.36 * raise - 0.68 * lid - 0.30 * angry, -0.78, 0.94);
      const lowerCut = -0.77 + 0.13 * joy;
      shapeLid(a.upper, true, Math.max(lowerCut, upperCut));
      shapeLid(a.lower, false, lowerCut);
      const opening = Math.max(0, (upperCut - lowerCut) * a.eh);
      const pupilHeight = Math.min(a.eh * 0.44, opening * 0.44);
      const px = a.ew * (0.06 + 0.40 * T.MathUtils.clamp(look[0], -1, 1));
      const py = T.MathUtils.clamp(a.eh * look[1] * 0.37,
        lowerCut * a.eh + pupilHeight, Math.max(lowerCut, upperCut) * a.eh - pupilHeight);
      a.pupil.position.set(px, py, 0.010 + a.eyeDepth *
        Math.sqrt(Math.max(0, 1 - (px / a.ew) ** 2 - ((py + 0.001) / a.eh) ** 2)) + 0.0016);
      a.pupil.scale.y = pupilHeight;
      a.pupil.visible = opening > 0.005;
    }
    for (const { eyebrow, x, y, sign, width } of brows) {
      const p = eyebrow.geometry.attributes.position;
      const unit = small.attributes.position;
      const height = y + raise * 0.026 + sad * 0.011 - angry * 0.015;
      for (let i = 0; i < p.count; i++) {
        const u = unit.getX(i);
        const xx = x + u * width * 0.89;
        const yy = height + unit.getY(i) * 0.012
          + sign * u * (0.002 - sad * 0.017 + angry * 0.019 - joy * 0.005) - u * u * 0.010;
        p.setXYZ(i, xx, yy, front(xx, yy) + unit.getZ(i) * 0.009 - 0.001);
      }
      p.needsUpdate = true;
      eyebrow.geometry.computeVertexNormals();
      eyebrow.geometry.computeBoundingSphere();
    }
    const opening = 0.004 + open * 0.048;
    const emotion = 0.030 * joy - 0.025 * sad - 0.006 * angry;
    const unit = small.attributes.position;
    for (const [index, mesh] of mouthLayers.entries()) {
      const p = mesh.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const u = unit.getX(i);
        const x = u * d.mouth * (index ? 0.41 : 0.50);
        const y = mouthY + (emotion * u * u + (joy ? 0.003 * u : 0))
          + unit.getY(i) * (index ? 0.008 : opening) - (index ? opening + 0.004 : 0);
        const z = front(x, y) + (who === 'basketmender' ? 0.006 : 0.003) + unit.getZ(i) * (index ? 0.009 : 0.006);
        p.setXYZ(i, x, y, z);
      }
      p.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
      mesh.geometry.computeBoundingSphere();
    }
  }

  function setArm(side, pose = {}) {
    const a = arms[side === 'L' ? 0 : 1];
    const carried = props.has(side);
    const strapHand = who === 'basketmender' && side === 'L';
    const { fwd = strapHand ? -0.20 : carried ? 0.11 : 0.025,
      out = who === 'loomkeeper' && side === 'L' ? 0.40
        : who === 'basketmender' && side === 'R' ? 0.34 : 0.22,
      bend = strapHand ? 2.48 : carried ? 0.18 : 0.27,
      twist = strapHand ? 0.52 : 0, curl = carried || strapHand ? 'pole' : 0.30 } = pose;
    const safeOut = Math.max(d.hip > d.shoulder ? 0.27 : 0.20, out);
    a.hand.set(curl);
    a.shoulder.rotation.set(-fwd, twist, a.sign * safeOut);
    const flex = bend * 0.68;
    a.elbow.rotation.x = -flex;
    const end = a.lower - 0.034;
    const curve = new T.CatmullRomCurve3([
      new T.Vector3(-a.sign * 0.060, 0.021, -0.004),
      new T.Vector3(-a.sign * 0.014, -0.040, 0),
      new T.Vector3(0, -a.upper * 0.60, 0),
      new T.Vector3(0, -a.upper, 0),
      new T.Vector3(0, -a.upper - end * Math.cos(flex), end * Math.sin(flex)),
    ]);
    const p = a.sleeveGeometry.attributes.position;
    const down = new T.Vector3(0, -1, 0);
    const turn = new T.Quaternion();
    const v = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = a.meshSource.subarray(i * 3, i * 3 + 3);
      const t = 0.5 - y;
      const shoulderRound = 0.64 + 0.36 * T.MathUtils.smoothstep(t, 0.018, 0.19);
      const elbowFold = 0.045 * Math.cos(30 * (t - 0.47)) * Math.exp(-(((t - 0.47) / 0.15) ** 2));
      const radius = T.MathUtils.lerp(a.armR, a.forearmR, T.MathUtils.smoothstep(t, 0.38, 0.64))
        * shoulderRound * (1 + elbowFold - 0.25 * T.MathUtils.smoothstep(t, 0.70, 1));
      turn.setFromUnitVectors(down, curve.getTangent(t));
      v.set(x * radius, 0, z * radius).applyQuaternion(turn).add(curve.getPoint(t));
      p.setXYZ(i, v.x, v.y, v.z);
    }
    p.needsUpdate = true;
    a.sleeveGeometry.computeVertexNormals();
    a.sleeveGeometry.computeBoundingSphere();
    if (strapHand) fitHarness();
  }

  function setHead({ nod = 0, turn = 0, tilt = 0 } = {}) {
    head.rotation.set(nod + (who === 'basketmender' ? -0.026 : d.pose[0] * 0.29), turn, tilt + d.pose[1], 'YXZ');
  }

  function setBody({ lean = 0, sway = 0, twist = 0, bob = 0, dt = 1 / 24 } = {}) {
    body.position.set(sway * 0.12, bob, 0);
    const pitch = who === 'basketmender' ? lean * 0.32 : lean * 0.84;
    body.rotation.set(pitch, twist * 0.28, sway * 0.57);
    updateMenderTunic();
    if (lastClothTime === null) for (const prop of suspended) prop.step(dt);
  }

  function stepCloth(time) {
    const dt = lastClothTime === null ? 0 : time - lastClothTime;
    lastClothTime = time;
    for (const prop of suspended) prop.step(dt);
  }

  function stride(dist, strength = 1, step = 0.5) {
    const phase = dist / step * Math.PI * 2;
    followStride(phase, strength);
    for (const leg of legs) {
      const u = Math.sin(phase + (leg.sign > 0 ? Math.PI : 0));
      leg.g.rotation.x = -u * strength * (who === 'runner' ? 0.079 : d.hem > 0.25 ? 0.113 : 0.071);
      leg.foot.rotation.x = -leg.g.rotation.x * 0.77;
      leg.g.position.y = leg.hipY;
      const floor = root.getWorldPosition(new T.Vector3()).y;
      leg.g.updateWorldMatrix(true, true);
      const soleY = new T.Box3().setFromObject(leg.foot, true).min.y;
      leg.g.position.y += floor - soleY + Math.max(0, u) * 0.029 * strength;
    }
    const swing = Math.sin(phase) * 0.145 * strength;
    const armSwing = (side, direction) => ({
      fwd: who === 'basketmender' ? side === 'L' ? -0.20 : 0.025 + swing * direction * 0.14
        : props.has(side) ? 0.11 + swing * direction * 0.40 : 0.025 + swing * direction,
    });
    return { swing, armL: armSwing('L', 1), armR: armSwing('R', -1),
      sway: Math.cos(phase) * 0.021, twist: Math.sin(phase) * 0.067,
      bob: Math.abs(Math.sin(phase)) * 0.010 };
  }

  setArm('L'); setArm('R'); setFace(); setHead(); setBody();
  followStride(0, 0);
  return { root, head, body, arms, feet: legs.map(l => l.foot), robeParts: { up: garment },
    setFace, setArm, stride, setHead, setBody, cloth: stepCloth,
    ...(fitMenderTunic && { updateRobe: updateMenderTunic }) };
}
