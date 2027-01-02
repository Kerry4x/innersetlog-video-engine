// The finished sculpts use individual locks and folded bands over their own skulls.
export function dressHead(T, head, style, model) {
  const { sx, sy, sz, width, depthShift, center, hair, wrap } = model;
  const tau = Math.PI * 2;
  const clamp = T.MathUtils.clamp;
  const smooth = T.MathUtils.smoothstep;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const crown = style === 'swept' ? V(-0.037, 0, -0.031) : V(0.015, 0, -0.035);

  function hairline(angle) {
    const front = Math.cos(angle);
    const aboveEar = Math.exp(-((Math.abs(front) / (style === 'cropped' ? 0.43 : 0.33)) ** 2));
    const line = (style === 'cropped' ? 0.76 : 0.60) * Math.max(0, front)
      - 0.67 * Math.max(0, -front) + (style === 'cropped' ? 0.57 : 0.50) * aboveEar;
    return Math.acos(clamp(line, -0.81, 0.89));
  }

  function scalp(angle, row) {
    const polar = hairline(angle) * row;
    const v = Math.cos(polar), ring = Math.sin(polar);
    return V(Math.sin(angle) * ring * width(v), center + sy * v,
      Math.cos(angle) * ring * sz + depthShift(v));
  }

  function normal(p) {
    const v = (p.y - center) / sy;
    return V(p.x / (sx * sx), (p.y - center) / (sy * sy),
      (p.z - depthShift(v)) / (sz * sz)).normalize();
  }

  function patch(label, positions, indices, surface, cloth = false, uv) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(indices);
    g.computeVertexNormals();
    const mesh = new T.Mesh(g, surface);
    mesh.name = label;
    mesh.userData.hair = !cloth;
    if (cloth) mesh.userData.part = 'headcloth';
    head.add(mesh);
    return mesh;
  }

  // A closed sweep with a broad back and two rounded ends. The dark line between
  // neighbouring locks is the underside of a real overlap.
  function lock(name, path, breadth, height, inset, surface = hair) {
    const length = 27, circle = 12;
    const p = [], index = [];
    for (let i = 0; i <= length; i++) {
      const t = i / length, point = path(t);
      const outward = normal(point);
      const tangent = path(Math.min(t + 0.004, 1)).sub(path(Math.max(0, t - 0.004))).normalize();
      const side = outward.clone().cross(tangent).normalize();
      const up = tangent.clone().cross(side).normalize();
      const taper = Math.max(0.005, Math.sin(Math.PI * t) ** 0.63);
      const profile = taper * (0.79 + 0.25 * smooth(t, 0.25, 0.72));
      point.addScaledVector(up, inset(t));
      for (let j = 0; j < circle; j++) {
        const theta = j / circle * tau;
        const v = point.clone().addScaledVector(side, Math.cos(theta) * breadth * profile)
          .addScaledVector(up, Math.sin(theta) * height * profile);
        p.push(v.x, v.y, v.z);
        if (i < length) {
          const a = i * circle + j;
          const b = i * circle + (j + 1) % circle;
          index.push(a, b, a + circle, b, b + circle, a + circle);
        }
      }
    }
    for (let j = 1; j < circle - 1; j++) {
      index.push(0, j + 1, j, length * circle, length * circle + j, length * circle + j + 1);
    }
    // Use the outward face regardless of the handedness of the sweep frame.
    const mesh = patch(name, p, index, surface);
    const g = mesh.geometry;
    const middle = Math.floor(length / 2) * circle + circle / 4;
    const peak = V().fromBufferAttribute(g.attributes.position, middle);
    const n = V().fromBufferAttribute(g.attributes.normal, middle);
    if (n.dot(normal(peak)) < 0) {
      for (let i = 0; i < index.length; i += 3) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]];
      g.setIndex(index);
      g.computeVertexNormals();
    }
  }

  if (style === 'wrap') {
    const folds = [[0, 0.56, 0.012], [0.46, 0.84, 0.021], [0.74, 1.01, 0.028]];
    const surface = wrap.clone();
    surface.bumpMap = null;
    for (const [layer, [start, end, height]] of folds.entries()) {
      const N = 84, R = 10, p = [], ix = [], uv = [], count = (N + 1) * (R + 1);
      for (const outer of [true, false]) for (let j = 0; j <= R; j++) for (let i = 0; i <= N; i++) {
        const a = tau * i / N, t = j / R;
        const winding = (0.043 * Math.sin(a + 0.45) + layer * 0.016 * Math.sin(2 * a)) * smooth(start + t, 0, 0.55);
        const v = scalp(a, Math.max(layer === 0 ? 0 : 0.004, T.MathUtils.lerp(start, end, t) + winding));
        const fold = Math.sin(Math.PI * t) * (0.007 * Math.cos(4 * Math.PI * t + a * 1.4) + 0.006);
        v.addScaledVector(normal(v), outer ? height + fold : height - 0.010);
        p.push(v.x, v.y, v.z);
        uv.push(i / N, t);
      }
      for (let j = 0; j < R; j++) for (let i = 0; i < N; i++) {
        const a = j * (N + 1) + i, b = a + N + 1;
        ix.push(a, b, a + 1, a + 1, b, b + 1,
          a + count, a + 1 + count, b + count, a + 1 + count, b + 1 + count, b + count);
      }
      for (let i = 0; i < N; i++) {
        const a = R * (N + 1) + i;
        ix.push(i, i + 1, i + count, i + 1, i + 1 + count, i + count,
          a, a + count, a + 1, a + 1, a + count, a + count + 1);
      }
      patch('Headcloth turn ' + (layer + 1), p, ix, surface, true, uv);
    }
    for (const sign of [-1, 1]) {
      const angle = sign * 1.28;
      lock('Temple hair', t => scalp(angle + sign * t * 0.10, 0.80 + 0.32 * t), 0.010, 0.010, () => 0.004);
    }
    const knot = V(-sx * 0.57, center - 0.074, -0.147);
    function clothPiece(name, size, pos, tilt) {
      const m = new T.Mesh(new T.SphereGeometry(1, 20, 14), surface);
      m.name = name;
      m.userData.part = 'headcloth';
      m.scale.fromArray(size);
      m.position.copy(knot).add(V(...pos));
      m.rotation.z = tilt;
      head.add(m);
    }
    clothPiece('Cloth knot', [0.062, 0.036, 0.043], [0, 0, 0], 0.29);
    clothPiece('Tucked end', [0.039, 0.042, 0.023], [0.014, 0.009, -0.021], -0.56);
    clothPiece('Hanging fold', [0.027, 0.057, 0.019], [-0.026, -0.052, -0.013], -0.23);
    clothPiece('Hanging fold', [0.023, 0.047, 0.018], [0.019, -0.046, -0.016], 0.19);
    return;
  }

  if (style === 'cropped') {
    // A close layer in the same clay covers the scalp between the broad sweeps.
    const n = 72, rings = 18, positions = [], indices = [];
    for (let row = 0; row <= rings; row++) for (let col = 0; col < n; col++) {
      const a = col / n * tau, t = row / rings;
      const p = scalp(a, 0.985 * t);
      p.addScaledVector(normal(p), 0.006 - 0.010 * smooth(t, 0.89, 1));
      positions.push(p.x, p.y, p.z);
      if (row < rings) {
        const i = row * n + col, j = row * n + (col + 1) % n;
        indices.push(i, i + n, j, j, i + n, j + n);
      }
    }
    const centerIndex = positions.length / 3;
    positions.push(0, center + 0.035, -0.023);
    for (let col = 0; col < n; col++) indices.push(rings * n + col, centerIndex, rings * n + (col + 1) % n);
    patch('Close hair beneath the sweeps', positions, indices, hair);
  }
  const bands = style === 'cropped' ? [[10, 0.32, 1.007, 0.055, 0.017], [6, 0.018, 0.61, 0.048, 0.018]]
    : [[15, 0.43, 1.018, 0.040, 0.015], [12, 0.14, 0.76, 0.035, 0.019], [9, 0.018, 0.48, 0.029, 0.018]];
  for (const [layer, [count, start, end, wide, tall]] of bands.entries()) {
    for (let i = 0; i < count; i++) {
      const angle = (i + 0.34 * layer) / count * tau;
      const phase = i * 2.37 + layer * 1.08;
      const backWidth = 1 + (style === 'cropped' ? 0.25 : 0.13) * Math.max(0, -Math.cos(angle));
      const width = wide * backWidth * (0.90 + 0.16 * Math.sin(phase + 0.4));
      const height = tall * (0.86 + 0.18 * Math.cos(phase * 1.17));
      const length = 0.035 * Math.sin(phase);
      const path = t => {
        const row = T.MathUtils.lerp(start + length * 0.55, end + length, t);
        const flow = style === 'swept' ? -0.36 + (0.41 + 0.22 * Math.sin(angle)) * t
          : Math.sin(angle) * 0.57 * t - 0.14 * (1 - t);
        return scalp(angle + flow, Math.max(0.012, row)).addScaledVector(crown, 1 - smooth(row, 0.01, 0.48));
      };
      lock((style === 'swept' ? 'Forward lock ' : 'Gathered lock ') + layer + '-' + i,
        path, width, height, t => (0.009 + 0.004 * layer) * Math.sin(Math.PI * t) - 0.001);
    }
  }
  if (style === 'swept') {
    for (const sign of [-1, 1]) {
      lock('Temple sweep', t => scalp(sign * (1.58 - 0.36 * t), 0.40 + 0.62 * t), 0.026, 0.014,
        t => 0.007 * Math.sin(Math.PI * t));
    }
    for (const angle of [2.43, 2.93]) {
      lock('Crown cowlick', t => scalp(angle + 0.39 * t, 0.20 + 0.29 * t), 0.023, 0.024,
        t => 0.012 + Math.sin(Math.PI * t) * 0.021);
    }
  } else {
    const knot = V(-0.032, center + 0.014, -sz + 0.017);
    for (const [offset, length, spread] of [[0.25, 2.94, 0.048], [3.08, 2.84, 0.047]]) {
      lock('Turn of the nape knot', t => {
        const a = offset + length * t, taper = 1 - 0.60 * t;
        return knot.clone().add(V(spread * Math.sin(a) * taper,
          0.037 * Math.cos(a) * taper, -0.012 - 0.033 * Math.sin(Math.PI * t)));
      }, 0.027, 0.017, t => 0.008 * Math.sin(Math.PI * t));
    }
  }
}
