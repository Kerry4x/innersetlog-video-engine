import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';
import { build as sack } from './sack_grain.js';

export const SPEC = {
  name: 'timber market stall',
  role: 'stands on',
  size: [4.32, 2.50, 2.92],
  source: 'GUESS: simple market awning with lashed poles and a portable table.',
  by: 'codex',
};

const layouts = [
  { width: 4.0, depth: 2.65, tableX: -0.36, tableZ: 0.26, tableWidth: 2.6, cloth: 'linen' },
  { width: 3.34, depth: 2.68, tableX: 0.47, tableZ: 0.35, tableWidth: 1.85, cloth: 'wool_cream' },
  { width: 4.32, depth: 2.92, tableX: 0.18, tableZ: 0.03, tableWidth: 3.0, cloth: 'ochre' },
];

export function build({ seed = 1 } = {}) {
  const stall = new THREE.Group();
  const random = seeded(seed);
  const layout = layouts[Math.abs(Math.trunc(seed)) % layouts.length];
  const { width, depth, tableX, tableZ, tableWidth, cloth } = layout;
  const wares = Math.abs(Math.trunc(seed)) % layouts.length;

  function block(w, h, d, x, y, z, material) {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.016), mat(material));
    mesh.position.set(x, y, z);
    stall.add(mesh);
    return mesh;
  }

  function canopyY(x, z) {
    const across = 2 * x / width;
    const length = 2 * z / depth;
    const railDistance = Math.abs(z) - (depth / 2 - 0.14);
    // Keep the full width of the rail under taut cloth; the free span
    // starts beyond the wood and the next row of cloth vertices.
    const free = THREE.MathUtils.smoothstep(Math.abs(railDistance), 0.111, 0.36);
    return 2.27 - 0.19 * length + free * (
      -0.164 * (1 - across * across) * (1 - 0.45 * length * length)
      + 0.023 * Math.sin(11 * across) * length * length);
  }

  const mainCloth = mat(cloth).clone();
  mainCloth.color.lerp(mat('rope').color, cloth === 'ochre' ? 0.19 : 0.44);
  const hemCloth = mainCloth.clone();
  hemCloth.color.lerp(mat('earth_dark').color, 0.17);
  mainCloth.vertexColors = true;
  const fabric = new THREE.BoxGeometry(width, 0.035, depth, 46, 1, 24);
  const p = fabric.attributes.position;
  const dye = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    p.setY(i, p.getY(i) + canopyY(x, p.getZ(i)));
    const edge = Math.abs(x / width);
    const stripe = THREE.MathUtils.smoothstep(edge, 0.255, 0.280) *
      (1 - THREE.MathUtils.smoothstep(edge, 0.311, 0.345));
    dye.push(1 - 0.30 * stripe, 1 - 0.38 * stripe, 1 - 0.49 * stripe);
  }
  fabric.setAttribute('color', new THREE.Float32BufferAttribute(dye, 3));
  fabric.computeVertexNormals();
  stall.add(new THREE.Mesh(fabric, mainCloth));

  for (const side of [-1, 1]) {
    const lip = side * depth / 2;
    const edgePoints = Array.from({ length: 37 }, (_, i) => {
      const x = (i / 36 - 0.5) * width;
      return new THREE.Vector3(x, canopyY(x, lip), lip);
    });
    const hem = new THREE.Shape();
    hem.absarc(0, 0, 0.030, 0, 2 * Math.PI);
    stall.add(new THREE.Mesh(new THREE.ExtrudeGeometry(hem, {
      steps: 60, curveSegments: 4, bevelEnabled: false,
      extrudePath: new THREE.CatmullRomCurve3(edgePoints),
    }), hemCloth));
    const z = side * (depth / 2 - 0.14);
    const edgeY = canopyY(width / 2 - 0.14, z) - 0.077;
    const rail = block(width - 0.08, 0.073, 0.118, 0, edgeY + 0.017, z, 'olive_wood');
    rail.rotation.x = Math.atan(0.38 / depth);
    for (const x of [-width / 2 + 0.14, width / 2 - 0.14]) {
      const top = canopyY(x, z) - 0.036;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.077, top, 12), mat('olive_wood'));
      pole.position.set(x, top / 2, z);
      stall.add(pole);
      for (const offset of [-0.068, -0.039, -0.012]) {
        const lashing = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.010, 6, 16), mat('rope'));
        lashing.position.set(x, edgeY + offset, z);
        lashing.rotation.set(Math.PI / 2, 0, offset * 2);
        stall.add(lashing);
      }
    }
  }

  const tableDepth = 0.88;
  for (const end of [-1, 1]) {
    for (const side of [-1, 1]) {
      block(0.12, 0.58, 0.105, tableX + end * (tableWidth / 2 - 0.14), 0.29,
        tableZ + side * (tableDepth / 2 - 0.10), 'olive_wood');
    }
    block(0.13, 0.085, tableDepth - 0.12, tableX + end * (tableWidth / 2 - 0.14), 0.55, tableZ, 'olive_wood');
  }
  for (let i = 0; i < 4; i++) {
    block(tableWidth, 0.07, 0.213, tableX, 0.605, tableZ - 0.33 + i * 0.22, 'olive_wood');
  }

  const table = 0.640;
  function vessel(profile, tone, x, y, z, scale = 1) {
    const geometry = new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)), 24);
    const object = new THREE.Mesh(geometry, mat(tone));
    object.scale.setScalar(scale);
    object.position.set(x, y, z);
    stall.add(object);
    return object;
  }
  const jar = [[0, 0], [0.081, 0], [0.139, 0.11], [0.163, 0.24], [0.122, 0.37],
    [0.066, 0.42], [0.078, 0.48], [0.062, 0.48], [0.045, 0.42], [0.109, 0.34],
    [0.133, 0.19], [0.059, 0.03], [0, 0.03]];
  const bowl = [[0, 0], [0.095, 0], [0.142, 0.029], [0.176, 0.083], [0.165, 0.099],
    [0.155, 0.087], [0.12, 0.04], [0, 0.025]];

  function food(x, z, type) {
    vessel(bowl, 'terracotta', x, table, z);
    const produce = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8),
      mat(['royal_purple', 'terracotta_pale', 'leaf_dark'][type]), 10);
    const position = new THREE.Object3D();
    for (let i = 0; i < 10; i++) {
      const a = i * 2.399;
      const r = 0.023 + 0.097 * Math.sqrt(i / 9);
      const size = type === 2 ? 0.026 : 0.035;
      position.position.set(x + r * Math.cos(a), table + size + 0.041, z + r * Math.sin(a));
      position.scale.set(size * 0.91, size * (type === 0 ? 1.22 : 0.86), size * 0.90);
      position.rotation.set(0, a, (random() - 0.5) * 0.54);
      position.updateMatrix();
      produce.setMatrixAt(i, position.matrix);
    }
    stall.add(produce);
  }

  if (wares === 0) {
    for (const [i, shift] of [-0.72, -0.21, 0.33].entries()) food(tableX + shift, tableZ - 0.08, i);
    for (let i = 0; i < 3; i++) {
      const loaf = new THREE.Mesh(new THREE.CylinderGeometry(0.117, 0.12, 0.024, 18), mat('ochre'));
      loaf.position.set(tableX + 0.76 + i * 0.043, table + 0.012 + i * 0.024, tableZ + 0.07);
      stall.add(loaf);
    }
    vessel(bowl, 'terracotta', -0.83, 0, depth / 2 + 0.22, 1.80);
    vessel(jar, 'terracotta_pale', -0.40, 0, depth / 2 + 0.17, 0.85);
  } else if (wares === 1) {
    for (const [i, shift] of [-0.70, -0.39, -0.06, 0.23, 0.53, 0.76].entries()) {
      vessel(i % 3 === 2 ? bowl : jar, i % 2 === 0 ? 'terracotta' : 'terracotta_pale',
        tableX + shift, table, tableZ + (i % 2 ? 0.18 : -0.14), 0.50 + random() * 0.25);
    }
    vessel(jar, 'terracotta', -0.78, 0, depth / 2 + 0.23, 1.36);
    vessel(jar, 'terracotta_pale', -0.38, 0, depth / 2 + 0.16, 0.91);
  } else {
    for (let pile = 0; pile < 3; pile++) {
      for (let layer = 0; layer < 4; layer++) {
        const fold = block(0.48 + 0.035 * layer, 0.054, 0.34, tableX + (pile - 1) * 0.77 + 0.024 * layer,
          table + 0.027 + 0.054 * layer, tableZ - 0.08, ['indigo', 'linen', 'crimson'][pile]);
        fold.rotation.y = (random() - 0.5) * 0.10;
      }
    }
    const bundle = sack({ seed: seed + 21 });
    bundle.position.set(-0.82, 0, depth / 2 + 0.21);
    bundle.scale.setScalar(0.54);
    stall.add(bundle);
  }

  // One restitched near corner; the other spans are left plain.
  const patch = block(0.33, 0.019, 0.26, -width / 2 + 0.36, 0, depth / 2 - 0.36, 'rope');
  patch.position.y = canopyY(patch.position.x, patch.position.z) + 0.013;
  patch.rotation.x = Math.atan(0.38 / depth);
  return stall;
}
