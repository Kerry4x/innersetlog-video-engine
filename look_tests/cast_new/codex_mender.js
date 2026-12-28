import { cone, ell, sculpt, smax, smin } from '../kit/sculpt.js';

export function menderEar(T, skin, sign, anchor) {
  const shell = ell([0.006, 0.004, -0.006], [0.035, 0.060, 0.038]);
  const lobe = ell([0.008, -0.048, 0.006], [0.026, 0.025, 0.029]);
  const frontRoot = ell([-0.016, -0.004, 0.025], [0.033, 0.047, 0.026]);
  const cup = ell([0.047, 0.004, 0.000], [0.028, 0.045, 0.025]);
  const fold = ell([0.020, -0.014, 0.011], [0.009, 0.021, 0.008]);
  const field = (x, y, z) => {
    const u = x * sign;
    const body = smin(smin(shell(u, y, z), lobe(u, y, z), 0.029), frontRoot(u, y, z), 0.034);
    const hollow = smax(body, -cup(u, y, z), 0.012);
    return smin(hollow, fold(u, y, z), 0.009);
  };
  const geometry = sculpt(field, [-0.085, -0.091, -0.066], [0.085, 0.083, 0.079], 0.0026,
    (x, y, z) => [z * 9, y * 9]);
  const ear = new T.Mesh(geometry, skin);
  ear.name = 'ear';
  ear.position.fromArray(anchor);
  return ear;
}

// Sample the fitted tunic first. The unified garment inherits its waist, back,
// hem and neckline. The only new volume is the smooth join into the sleeves.
export function unifyMenderTunic(T, body, original, arms, { hem, span, shoulderDepth, cloth, wrap, trim }) {
  const sectors = 56, rows = 55, tau = Math.PI * 2;
  const top = span - 0.007, low = hem + 0.0015;
  const radius = new Float32Array(sectors * rows);
  const ray = new T.Raycaster();
  const v = new T.Vector3(), origin = new T.Vector3();
  const localFromWorld = body.matrixWorld.clone().invert();
  original.updateWorldMatrix(true, false);
  for (let j = 0; j < rows; j++) {
    const y = T.MathUtils.lerp(low, top, j / (rows - 1));
    const z = shoulderDepth(y);
    for (let i = 0; i < sectors; i++) {
      const a = i / sectors * tau;
      v.set(Math.sin(a), 0, Math.cos(a));
      origin.set(0, y, z).addScaledVector(v, 0.61).applyMatrix4(body.matrixWorld);
      ray.set(origin, v.transformDirection(body.matrixWorld).negate());
      const hit = ray.intersectObject(original, false)[0];
      if (hit) {
        v.copy(hit.point).applyMatrix4(localFromWorld);
        radius[j * sectors + i] = Math.hypot(v.x, v.z - z);
      } else {
        const below = j ? radius[(j - 1) * sectors + i] : 0;
        radius[j * sectors + i] = Math.max(0.046, below - 0.006);
      }
    }
  }
  const getRadius = (y, angle) => {
    const r = T.MathUtils.clamp((y - low) / (top - low), 0, 1) * (rows - 1);
    const j = Math.min(rows - 2, Math.floor(r));
    const a = (angle / tau + 1) % 1 * sectors;
    const i = Math.floor(a), next = (i + 1) % sectors;
    const before = (i + sectors - 1) % sectors, after = (next + 1) % sectors;
    const u = a - i, u2 = u * u, u3 = u2 * u;
    const slice = row => {
      const p = row * sectors;
      const y0 = radius[p + i], y1 = radius[p + next];
      const m0 = (y1 - radius[p + before]) * 0.5;
      const m1 = (radius[p + after] - y0) * 0.5;
      return y0 * (2 * u3 - 3 * u2 + 1) + y1 * (-2 * u3 + 3 * u2)
        + m0 * (u3 - 2 * u2 + u) + m1 * (u3 - u2);
    };
    return T.MathUtils.lerp(slice(j), slice(j + 1), r - j);
  };
  const wrapColor = wrap.color.clone(), trimColor = trim.color.clone(), clothColor = cloth.color.clone();
  const surface = cloth.clone();
  surface.color.set(0xffffff);
  surface.vertexColors = true;
  const at = (node, y = 0) => {
    node.updateWorldMatrix(true, false);
    return new T.Vector3(0, y, 0).applyMatrix4(node.matrixWorld).applyMatrix4(localFromWorld);
  };
  let lastPose = '';

  return function fit() {
    body.updateWorldMatrix(true, false);
    localFromWorld.copy(body.matrixWorld).invert();
    const endpoints = arms.map(a => ({
      shoulder: at(a.shoulder),
      elbow: at(a.elbow),
      cuff: at(a.elbow, -a.lower + 0.031),
      sign: a.sign,
    }));
    const pose = endpoints.flatMap(a => [...a.elbow.toArray(), ...a.cuff.toArray()]).map(n => n.toFixed(4)).join();
    if (pose === lastPose) return;
    lastPose = pose;
    const ends = endpoints.map(a => {
      const attachment = [a.sign * 0.122, a.shoulder.y - 0.018, a.shoulder.z];
      const upper = cone(attachment, a.elbow.toArray(), 0.070, 0.069);
      const lower = cone(a.elbow.toArray(), a.cuff.toArray(), 0.069, 0.047);
      const axis = a.cuff.clone().sub(a.elbow).normalize();
      return { upper, lower, axis, cuff: a.cuff };
    });
    const unpressed = (x, y, z) => {
      const dz = z - shoulderDepth(y), a = Math.atan2(x, dz);
      const neckDip = 0.022 * Math.max(0, Math.cos(a)) * T.MathUtils.smoothstep(y, span - 0.08, span);
      const torso = Math.hypot(x, dz) - getRadius(y, a);
      let d = smax(smax(torso, hem - y, 0.007), y - top + neckDip, 0.014);
      for (const { upper, lower, axis, cuff } of ends) {
        const t = (x - cuff.x) * axis.x + (y - cuff.y) * axis.y + (z - cuff.z) * axis.z;
        const sleeve = smax(smin(upper(x, y, z), lower(x, y, z), 0.042), t, 0.009);
        const blend = 0.014 + 0.089 * T.MathUtils.smoothstep(y, span - 0.19, span - 0.066);
        d = smin(d, sleeve, blend);
      }
      return d;
    };
    // The fixed harness beds into the wool. Fit the cloth under it in a broad
    // depression so the approved strap and clasp can keep their positions.
    const beds = [];
    const press = (x, y, z) => {
      const d = unpressed(x, y, z);
      if (d > 0.007) return;
      const e = 0.002;
      const n = new T.Vector3(
        unpressed(x + e, y, z) - unpressed(x - e, y, z),
        unpressed(x, y + e, z) - unpressed(x, y - e, z),
        unpressed(x, y, z + e) - unpressed(x, y, z - e),
      ).normalize();
      beds.push([x, y, z, n.x, n.y, n.z]);
    };
    for (const part of body.children) {
      if (part.name === 'Harness front clasp') {
        const { x, y, z } = part.position;
        press(x, y, z);
      }
      if (part.name !== 'Basket harness') continue;
      const p = part.geometry.attributes.position;
      if (!p) continue;
      for (let i = 0; i < p.count; i += 3 * 13) {
        let x = 0, y = 0, z = 0;
        for (let j = 0; j < 12; j++) {
          x += p.getX(i + j);
          y += p.getY(i + j);
          z += p.getZ(i + j);
        }
        press(x / 12, y / 12, z / 12);
      }
    }
    const field = (x, y, z) => {
      let d = unpressed(x, y, z);
      if (d > 0.016) return d;
      let bed = -1;
      for (const [bx, by, bz, nx, ny, nz] of beds) {
        const dx = x - bx, dy = y - by, dz = z - bz;
        const r2 = dx * dx + dy * dy + dz * dz;
        if (r2 > 0.0081) continue;
        const normal = dx * nx + dy * ny + dz * nz;
        const across = Math.sqrt(Math.max(0, r2 - normal * normal));
        const falloff = 27 * Math.max(0, across - 0.018) ** 2;
        bed = Math.max(bed, normal + 0.005 - falloff);
      }
      return smax(d, bed, 0.013);
    };

    const min = [-0.34, hem - 0.028, -0.26], max = [0.34, span + 0.052, 0.35];
    for (const a of endpoints) for (const point of [a.elbow, a.cuff]) {
      [point.x, point.y, point.z].forEach((v, axis) => {
        min[axis] = Math.min(min[axis], v - 0.095);
        max[axis] = Math.max(max[axis], v + 0.095);
      });
    }
    const geometry = sculpt(field, min, max, 0.010, (x, y, z) => [Math.atan2(x, z) / tau + 0.5, y]);
    const attr = geometry.attributes.position;
    const color = new T.Color(), values = [];
    for (let i = 0; i < attr.count; i++) {
      const x = attr.getX(i), y = attr.getY(i), z = attr.getZ(i);
      const lowBand = 1 - T.MathUtils.smoothstep(y, hem + 0.023, hem + 0.034);
      const depth = z - shoulderDepth(y);
      const front = Math.max(0, depth / Math.max(0.001, Math.hypot(x, depth)));
      const opening = y + 0.022 * front;
      const collar = (1 - T.MathUtils.smoothstep(Math.abs(x), 0.098, 0.114))
        * T.MathUtils.smoothstep(opening, top - 0.020, top - 0.013);
      color.copy(clothColor).lerp(wrapColor, lowBand).lerp(trimColor, collar);
      values.push(color.r, color.g, color.b);
    }
    geometry.setAttribute('color', new T.Float32BufferAttribute(values, 3));
    return { geometry, surface };
  };
}
