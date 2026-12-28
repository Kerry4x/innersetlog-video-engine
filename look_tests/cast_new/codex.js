// Independent clay figures for the Tell Balata cast. Dimensions are in metres.
export const DESIGNS = {
  loomkeeper: {
    title: 'The loom keeper', story: 'A small, older dyer who can tell whose cloth is coming by its footsteps.',
    height: 1.57, hem: 0.18, shoulder: 0.127, hip: 0.194, reach: 0.43, stance: 0.093,
    skull: [0.174, 0.220, 0.148], jaw: -0.23, crown: 0.08, slope: 0.093,
    nose: [-0.044, 0.043, 0.081, 0.070], eye: [0.077, 0.023, 0.058, 0.033],
    ear: [0.033, 0.058, 0.030], mouth: 0.117, pose: [0.060, 0.033],
    skin: '#ad7254', garment: '#676652', trim: '#b98c5d', mantle: '#8b646a', hair: '#554849',
    coiffure: 'wrap', finished: true,
  },
  kilnkeeper: {
    title: 'The kiln keeper', story: 'A broad potter with a broken nose who measures a firing by the smell of the wood.',
    height: 1.63, hem: 0.39, shoulder: 0.260, hip: 0.213, reach: 0.48, stance: 0.139,
    skull: [0.235, 0.193, 0.154], jaw: 0.26, crown: -0.11, slope: 0.019,
    nose: [-0.040, 0.073, 0.046, 0.061], eye: [0.094, 0.019, 0.062, 0.031],
    ear: [0.044, 0.046, 0.037], mouth: 0.157, pose: [0.022, -0.034],
    skin: '#a76043', garment: '#986049', trim: '#c39465', mantle: '#766955', hair: '#422c27',
    coiffure: 'cropped', finished: true,
  },
  runner: {
    title: 'The steps runner', story: 'A narrow, rangy messenger who listens with her head already turning toward the stairs.',
    height: 1.87, hem: 0.50, shoulder: 0.152, hip: 0.122, reach: 0.52, stance: 0.083,
    skull: [0.149, 0.236, 0.151], jaw: -0.17, crown: 0.20, slope: -0.045,
    nose: [-0.005, 0.036, 0.070, 0.075], eye: [0.061, 0.038, 0.053, 0.042],
    ear: [0.031, 0.059, 0.028], mouth: 0.099, pose: [-0.026, 0.067],
    skin: '#b88061', garment: '#a28c4f', trim: '#747753', mantle: '#617470', hair: '#3d2c28',
    coiffure: 'swept', finished: true,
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
  const skin = material(d.skin, 0.93);
  const earInside = material(new T.Color(d.skin).lerp(new T.Color('#73463b'), 0.18));
  const hair = material(d.hair, 0.90);
  const cloth = material(d.garment, 0.94);
  const trim = material(d.trim, 0.92);
  const wrap = material(d.mantle, 0.95);
  const white = material('#eee7d7', 0.86);
  const dark = material('#26221d', 0.90);
  const sole = material('#514335', 0.91);
  const [sx, sy, sz] = d.skull;
  const lightLip = material(new T.Color(d.skin).lerp(new T.Color('#93624e'), 0.19));
  const span = d.height - sy * 2 - 0.09;
  const neckY = span - 0.02;
  const headCenter = sy - 0.032;
  head.position.set(0, neckY, d.pose[0]);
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
  ellipsoid(body, [sx * 0.38, 0.112, sz * 0.50], [0, neckY - 0.017, d.pose[0] - 0.02], skin);

  function capsule(group, a, b, radius, surface, endScale = 1) {
    const start = new T.Vector3(...a);
    const end = new T.Vector3(...b);
    const axis = end.clone().sub(start);
    const geo = new T.CapsuleGeometry(radius, axis.length(), 5, 15);
    if (endScale !== 1) {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const f = T.MathUtils.lerp(1, endScale, T.MathUtils.clamp((p.getY(i) + axis.length() / 2) / axis.length(), 0, 1));
        p.setX(i, p.getX(i) * f);
        p.setZ(i, p.getZ(i) * f);
      }
      geo.computeVertexNormals();
    }
    const mesh = new T.Mesh(geo, surface);
    mesh.position.copy(start).lerp(end, 0.5);
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize());
    group.add(mesh);
    return mesh;
  }

  // A solid, elliptical tunic with integrated shoulder and hem forms.
  function tunic(rows, surface, part) {
    const profile = rows.map(([y, rx]) => new T.Vector2(rx, y));
    const meshGeometry = new T.LatheGeometry(profile, 52);
    const p = meshGeometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      const row = rows.find(candidate => Math.abs(candidate[0] - y) < 0.00001);
      const theta = Math.atan2(p.getX(i), p.getZ(i));
      const hemFold = y <= d.hem + 0.16 ? Math.sin(theta * 3 + 0.4) * 0.017 : 0;
      const rx = p.getX(i), rz = p.getZ(i);
      p.setXYZ(i, rx * (1 + hemFold), y + hemFold * rz,
        rz * row[2] + d.pose[0] * Math.max(0, (y - d.hem) / (span - d.hem)) * 0.62);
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
  const garment = tunic([[d.hem, 0, 0.62], [d.hem, d.hip * 1.06, 0.62],
    [d.hem + 0.055, d.hip * 1.09, 0.64], [waist - 0.12, d.hip, 0.71],
    [waist, girdle, 0.77], [breast, d.shoulder * 1.03, 0.72],
    [span * 0.93, d.shoulder * 1.01, 0.70], [span - 0.034, sx * 0.50, 0.83],
    [span, sx * 0.37, 0.80], [span, 0, 0.8]], cloth, 'closed tunic');
  const sash = tunic([[waist - 0.025, 0, 0.79], [waist - 0.025, girdle * 1.04, 0.79],
    [waist - 0.006, girdle * 1.07, 0.81], [waist + 0.032, girdle * 1.08, 0.78],
    [waist + 0.043, girdle * 1.025, 0.77], [waist + 0.043, 0, 0.77]], trim, 'woven sash');
  sash.userData.part = 'belt';
  const hem = tunic([[d.hem + 0.005, 0, 0.63], [d.hem + 0.006, d.hip * 1.078, 0.63],
    [d.hem + 0.028, d.hip * 1.104, 0.65], [d.hem + 0.040, d.hip * 1.088, 0.64],
    [d.hem + 0.040, 0, 0.64]], wrap, 'woven hem');
  hem.castShadow = true;

  const arms = [];
  const legs = [];
  for (const sign of [-1, 1]) {
    const shoulder = new T.Group();
    body.add(shoulder);
    const shoulderY = span * 0.913;
    shoulder.position.set(sign * d.shoulder, shoulderY, d.pose[0] * 0.60);
    const upper = d.reach * 0.50;
    const lower = d.reach * 0.50;
    const armR = Math.min(0.080, 0.049 + (d.shoulder - 0.13) * 0.22);
    const sleeveGeometry = new T.CylinderGeometry(1, 1, 1, 21, 16);
    const sleeve = new T.Mesh(sleeveGeometry, cloth);
    shoulder.add(sleeve);
    const meshSource = sleeveGeometry.attributes.position.array.slice();
    const elbow = new T.Group();
    elbow.position.y = -upper;
    shoulder.add(elbow);
    ellipsoid(elbow, [armR * 0.82, 0.037, armR * 0.85], [0, -lower + 0.038, 0], wrap, small);
    const hand = new T.Group();
    hand.position.y = -lower;
    elbow.add(hand);
    ellipsoid(hand, [armR * 0.59, 0.061, armR * 0.45], [0, -0.034, 0.004], skin, small);
    ellipsoid(hand, [armR * 0.27, 0.030, armR * 0.26],
      [-sign * armR * 0.47, -0.022, 0.013], skin, small);
    arms.push({ shoulder, elbow, hand: { g: hand }, sign, upper, lower, armR, sleeveGeometry, meshSource });

    const leg = new T.Group();
    root.add(leg);
    const hipY = Math.max(0.51, waist - 0.12);
    leg.position.set(sign * d.stance, hipY, -0.004);
    const legR = d.shoulder > 0.20 ? 0.053 : 0.045;
    capsule(leg, [0, -0.03, 0], [0, 0.078 - hipY, 0], legR, skin, 1.0);
    const foot = new T.Group();
    foot.position.set(0, -hipY, 0.009);
    leg.add(foot);
    ellipsoid(foot, [legR * 1.35, 0.017, 0.100], [0, 0.017, 0.042], sole, small);
    ellipsoid(foot, [legR * 1.20, 0.038, 0.089], [0, 0.047, 0.036], skin, small);
    const strap = ellipsoid(foot, [legR * 1.26, 0.009, 0.026], [0, 0.076, 0.049], trim, small);
    strap.rotation.x = 0.25;
    legs.push({ g: leg, foot, hipY, sign });
  }

  for (const sign of [-1, 1]) {
    const [ex, ey, ez] = d.ear;
    const x = sign * (sx + ex * 0.03);
    const y = headCenter - 0.022 + (d.coiffure === 'bald' ? 0.018 : 0);
    const z = d.coiffure === 'swept' ? 0.013 : -0.008;
    const ear = ellipsoid(head, [ex, ey, ez], [x, y, z], skin);
    ear.name = 'ear';
    ear.rotation.z = -sign * 0.24;
    ellipsoid(ear, [0.43, 0.55, 0.33], [sign * 0.16, -0.01, 0.82], earInside, small);
  }

  const [ny, nw, nh, nd] = d.nose;
  const noseY = headCenter + ny;
  const nose = ellipsoid(head, [nw, nh, nd], [0, noseY, front(0, noseY) - nd * 0.24], skin);
  nose.rotation.x = d.coiffure === 'fringe' || d.coiffure === 'bald' ? -0.41 : -0.17;
  if (d.coiffure === 'cropped') {
    for (const x of [-0.040, 0.039]) {
      ellipsoid(head, [0.030, 0.027, 0.034], [x, noseY - 0.024, front(x, noseY) + 0.012], skin, small);
    }
  }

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
    const eye = ellipsoid(socket, [ew, eh, 0.023], [0, -0.001, 0.013], white);
    const pupil = ellipsoid(socket, [ew * 0.23, eh * 0.47, 0.008], [0.005 * sign, 0, 0.035], dark, small);
    const upper = ellipsoid(socket, [ew * 1.02, 0.0145, 0.021],
      [0, eh * 0.72, 0.020], skin, small);
    const lower = ellipsoid(socket, [ew * 0.94, 0.009, 0.015],
      [0, -eh * 0.75, 0.020], skin, small);
    upper.rotation.z = -sign * 0.12;
    lower.rotation.z = sign * 0.055;
    eyelids.push({ eye, pupil, upper, lower, ew, eh, sign });
    const browY = y + eh + (d.coiffure === 'cropped' ? 0.021 : 0.032);
    const b = ellipsoid(head, [ew * 0.94, 0.013, 0.014], [x, browY, front(x, browY) + 0.004], hair, small);
    brows.push({ b, x, y: browY, sign });
  }

  const mouthY = headCenter - sy * 0.57;
  const mouthLayers = [dark, lightLip].map(surface => {
    const geometry = small.clone();
    const mesh = new T.Mesh(geometry, surface);
    head.add(mesh);
    return mesh;
  });

  // Shape a closed hair shell directly over this head's surface. Each style has its own hairline.
  function hairCap(style, surface) {
    const columns = 56;
    const rings = 19;
    const points = [];
    const indices = [];
    for (let j = 0; j <= rings; j++) {
      for (let i = 0; i <= columns; i++) {
        const angle = i / columns * Math.PI * 2;
        const along = Math.cos(angle);
        const across = Math.sin(angle);
        const earLimit = Math.exp(-((Math.abs(along) / 0.32) ** 2));
        const line = (style === 'wrap' ? 0.62 : 0.57) * Math.max(0, along)
          - (style === 'swept' ? 0.56 : 0.69) * Math.max(0, -along)
          + 0.47 * earLimit + (style === 'swept' ? 0.11 * across : 0);
        const polar = Math.acos(T.MathUtils.clamp(line, -0.80, 0.84)) * j / rings;
        const v = Math.cos(polar);
        const bulge = style === 'swept'
          ? 0.048 * Math.max(0, v) ** 3 * (0.67 + 0.45 * across * Math.sin(polar))
          : style === 'wrap' ? 0.013 + 0.007 * Math.cos(angle * 5) * Math.sin(polar)
          : 0.006 * (1 + Math.cos(angle * (style === 'coils' ? 10 : 6))) * Math.sin(polar);
        const taper = T.MathUtils.smoothstep(j / rings, 0.69, 1.0);
        const thick = ((style === 'wrap' ? 0.021 : 0.013) + bulge) * (1 - taper) - 0.0045 * taper;
        points.push(across * (width(v) + thick) * Math.sin(polar),
          headCenter + (sy + thick) * v,
          depthShift(v) + along * (sz + thick) * Math.sin(polar));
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
  }
  if (d.coiffure !== 'bald') hairCap(d.coiffure, d.coiffure === 'wrap' ? wrap : hair);
  if (d.coiffure === 'wrap') {
    const wrapTail = ellipsoid(head, [0.058, 0.088, 0.045],
      [-sx * 0.42, headCenter - 0.091, -0.104], wrap);
    wrapTail.rotation.z = 0.16;
    wrapTail.userData.part = 'headcloth';
    const seam = ellipsoid(head, [sx * 0.63, 0.028, 0.055],
      [0, headCenter + 0.151, 0.026], trim);
    seam.userData.part = 'headcloth';
  }
  if (d.coiffure === 'cropped' || d.coiffure === 'coils') {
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
  if (d.finished) {
    const x = d.coiffure === 'wrap' ? -1 : 1;
    if (d.coiffure === 'cropped') {
      const geometry = new T.BoxGeometry(0.296, 0.251, 0.024, 14, 14, 1);
      const p = geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const u = p.getX(i) / 0.148;
        const v = p.getY(i) / 0.1255;
        p.setXYZ(i, p.getX(i) * (0.93 + 0.07 * v), p.getY(i) + 0.010 * u * u,
          p.getZ(i) - 0.024 * u * u + 0.023 * (1 - v) / 2);
      }
      geometry.computeVertexNormals();
      const apron = new T.Mesh(geometry, wrap);
      apron.position.set(0.017, waist - 0.136, 0.170);
      body.add(apron);
    } else if (d.coiffure === 'wrap') {
      const scarf = ellipsoid(body, [0.108, 0.073, 0.047],
        [-0.025, span - 0.117, 0.074], wrap);
      scarf.rotation.z = -0.37;
    } else {
      const facing = ellipsoid(body, [0.032, 0.087, 0.028],
        [x * d.shoulder * 0.55, span - 0.118, d.shoulder * 0.44 + 0.015], wrap);
      facing.rotation.z = x * 0.46;
    }
  }

  function setFace(f = {}) {
    const { lid = 0, raise = 0, sad = 0, angry = 0, joy = 0, open = 0, look = [0, 0] } = f;
    for (const a of eyelids) {
      const squeeze = T.MathUtils.clamp(0.92 - lid * 0.64 - angerBlend(angry), 0.05, 1.15);
      a.eye.scale.y = a.eh * squeeze;
      a.pupil.scale.y = a.eh * Math.min(0.47, squeeze * 0.71);
      a.pupil.position.x = a.ew * (0.08 + 0.40 * T.MathUtils.clamp(look[0], -1, 1));
      a.pupil.position.y = a.eh * squeeze * T.MathUtils.clamp(look[1] * 0.38, -0.26, 0.26);
      a.pupil.visible = squeeze > 0.11;
      a.upper.position.y = a.eh * squeeze * (0.84 + 0.05 * a.sign * angry);
      a.upper.rotation.z = -a.sign * (0.08 + angry * 0.14 - sad * 0.15);
      a.lower.position.y = -a.eh * squeeze * 0.90;
    }
    for (const { b, x, y, sign } of brows) {
      b.position.y = y + raise * 0.025 + sad * 0.009 - angry * 0.014;
      b.position.z = front(x, b.position.y) + 0.004;
      b.rotation.z = sign * (0.10 - sad * 0.39 + angry * 0.39 - joy * 0.10);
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
        const z = front(x, y) + 0.003 + unit.getZ(i) * (index ? 0.009 : 0.006);
        p.setXYZ(i, x, y, z);
      }
      p.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
      mesh.geometry.computeBoundingSphere();
    }
  }

  function setArm(side, pose = {}) {
    const a = arms[side === 'L' ? 0 : 1];
    const { fwd = 0.025, out = 0.22, bend = 0.27, twist = 0 } = pose;
    const safeOut = Math.max(0.19, out);
    a.shoulder.rotation.set(-fwd, twist, a.sign * safeOut);
    const flex = bend * 0.68;
    a.elbow.rotation.x = -flex;
    const end = a.lower - 0.034;
    const curve = new T.CatmullRomCurve3([
      new T.Vector3(-a.sign * 0.021, 0.024, 0),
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
      const shoulderRound = 0.62 + 0.38 * T.MathUtils.smoothstep(t, 0, 0.13);
      const radius = a.armR * shoulderRound * (1 - 0.20 * t - 0.04 * Math.sin(Math.PI * t));
      turn.setFromUnitVectors(down, curve.getTangent(t));
      v.set(x * radius, 0, z * radius).applyQuaternion(turn).add(curve.getPoint(t));
      p.setXYZ(i, v.x, v.y, v.z);
    }
    p.needsUpdate = true;
    a.sleeveGeometry.computeVertexNormals();
    a.sleeveGeometry.computeBoundingSphere();
  }

  function setHead({ nod = 0, turn = 0, tilt = 0 } = {}) {
    head.rotation.set(nod + d.pose[0] * 0.29, turn, tilt + d.pose[1], 'YXZ');
  }

  function setBody({ lean = 0, sway = 0, twist = 0, bob = 0 } = {}) {
    body.position.set(sway * 0.12, bob, 0);
    body.rotation.set(lean * 0.42, twist * 0.28, sway * 0.57);
  }

  function stride(dist, strength = 1, step = 0.5) {
    const phase = dist / step * Math.PI * 2;
    for (const leg of legs) {
      const u = Math.sin(phase + (leg.sign > 0 ? Math.PI : 0));
      leg.g.rotation.x = -u * strength * (d.hem > 0.25 ? 0.20 : 0.095);
      leg.foot.rotation.x = -leg.g.rotation.x * 0.77;
      leg.g.position.y = leg.hipY;
      const floor = root.getWorldPosition(new T.Vector3()).y;
      leg.g.updateWorldMatrix(true, true);
      const soleY = new T.Box3().setFromObject(leg.foot, true).min.y;
      leg.g.position.y += floor - soleY + Math.max(0, u) * 0.029 * strength;
    }
    return { swing: Math.sin(phase) * 0.145, sway: Math.cos(phase) * 0.021,
      twist: Math.sin(phase) * 0.067, bob: Math.abs(Math.sin(phase)) * 0.010 };
  }

  setArm('L'); setArm('R'); setFace(); setHead();
  return { root, head, body, arms, feet: legs.map(l => l.foot), robeParts: { up: garment },
    setFace, setArm, stride, setHead, setBody };
}

const angerBlend = amount => amount * 0.13;
