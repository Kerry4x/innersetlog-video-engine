import { flame } from '../kit/fire.js';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, seeded } from './materials.js';
import { build as lamp } from './oil_lamp.js';

export const SPEC = {
  name: 'furnishings for the royal hall',
  role: 'stands on',
  size: [2.9, 3.18, 0.82],
  source: 'TEXT: Solomon’s throne and royal vessels (1 Kings 10:18–21). GUESS: these cedar, wool and clay furnishings.',
  by: 'codex',
};

function woodBlock(w, h, d, material, radius = 0.022) {
  return new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, radius), material);
}

/* a belly thrown on the wheel: a round line through the points, not straight pieces (its outline showed corners) */
function softly(profile) { const c = new THREE.CatmullRomCurve3(profile.slice(1, -1).map(p => new THREE.Vector3(p[0], p[1], 0)), false, 'centripetal'); return [profile[0], ...c.getPoints(70).map(v => [Math.max(0, v.x), v.y]), profile[profile.length - 1]]; }

function turned(profile, material, sides = 40) {
  return new THREE.Mesh(new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)), sides), material);
}

export function bowl(material = mat('terracotta_pale')) {
  return turned([[0, 0], [0.073, 0], [0.092, 0.014], [0.15, 0.056], [0.172, 0.098], [0.170, 0.117],
    [0.157, 0.119], [0.146, 0.098], [0.119, 0.063], [0.066, 0.036], [0, 0.034]], material);
}

export function cup(material = mat('terracotta')) {
  return turned([[0, 0], [0.040, 0], [0.046, 0.008], [0.056, 0.101], [0.059, 0.117],
    [0.048, 0.119], [0.045, 0.099], [0.033, 0.021], [0, 0.021]], material, 32);
}

function framedStand(object, topSize, height, wood, band) {
  const [w, d] = topSize;
  const top = woodBlock(w, 0.073, d, wood);
  top.position.y = height - 0.0365;
  object.add(top);
  for (const x of [-w * 0.36, w * 0.36]) {
    for (const z of [-d * 0.34, d * 0.34]) {
      const leg = turned([[0, 0], [0.039, 0], [0.044, 0.022], [0.033, 0.093], [0.031, height - 0.138],
        [0.043, height - 0.102], [0.043, height - 0.052], [0, height - 0.052]], wood, 16);
      leg.position.set(x, 0, z);
      object.add(leg);
    }
    const rail = woodBlock(0.064, 0.094, d * 0.76, band, 0.016);
    rail.position.set(x, height - 0.116, 0);
    object.add(rail);
  }
  for (const z of [-d * 0.34, d * 0.34]) {
    const rail = woodBlock(w * 0.78, 0.094, 0.055, band, 0.015);
    rail.position.set(0, height - 0.116, z);
    object.add(rail);
  }
}

function layFigs(parent, random, y) {
  const skin = mat('royal_purple').clone();
  skin.color.lerp(mat('goat_hair').color, 0.34);
  for (let i = 0; i < 8; i++) {
    const fig = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin);
    const angle = i * 2.399;
    const radius = i === 0 ? 0 : 0.095;
    fig.position.set(radius * Math.cos(angle), y + (i === 0 ? 0.085 : 0.077), radius * Math.sin(angle));
    fig.scale.set(0.043 + 0.005 * random(), 0.050, 0.036);
    fig.rotation.set(0.31 * Math.sin(angle), angle, 0.13);
    parent.add(fig);
  }
}

function cord(guide, thickness, material) {
  const section = new THREE.Shape();
  section.absarc(0, 0, thickness, 0, 2 * Math.PI);
  return new THREE.Mesh(new THREE.ExtrudeGeometry(section, {
    extrudePath: new THREE.CatmullRomCurve3(guide.map(p => new THREE.Vector3(...p))),
    steps: guide.length * 3, bevelEnabled: false, curveSegments: 4,
  }), material);
}

export function build({ kind = 'footstool', seed = 1, span = 2.6 } = {}) {
  const object = new THREE.Group();
  const random = seeded(seed);
  const wood = mat('cedar');
  const trim = mat('cedar_dark');
  const metal = mat('bronze');

  switch (kind) {
    case 'footstool': {
      framedStand(object, [0.64, 0.39], 0.228, wood, trim);
      const cushion = woodBlock(0.59, 0.080, 0.35, mat('crimson'), 0.033);
      cushion.position.set(0, 0.267, 0);
      object.add(cushion);
      const seam = cord([[-0.272, 0.255, 0.152], [-0.19, 0.250, 0.169], [0, 0.256, 0.17],
        [0.19, 0.251, 0.169], [0.272, 0.255, 0.152]], 0.0085, mat('rope'));
      object.add(seam);
      break;
    }
    case 'fig_stand': {
      const y = 0.49;
      framedStand(object, [0.61, 0.48], y, wood, trim);
      const dish = bowl();
      dish.position.y = y;
      object.add(dish);
      layFigs(object, random, y);
      break;
    }
    case 'lamp_stand': {
      const stand = turned([[0, 0], [0.18, 0], [0.199, 0.024], [0.18, 0.08], [0.096, 0.13],
        [0.066, 0.22], [0.057, 0.28], [0.053, 1.05], [0.075, 1.17], [0.115, 1.20],
        [0.148, 1.22], [0.149, 1.254], [0.136, 1.271], [0, 1.271]], wood);
      object.add(stand);
      for (const y of [0.109, 1.195]) {
        const band = turned([[0.078, -0.009], [0.101, -0.009], [0.108, 0], [0.101, 0.009],
          [0.078, 0.009], [0.078, -0.009]], metal);
        band.position.y = y;
        object.add(band);
      }
      const light = lamp();
      light.position.y = 1.271;
      light.rotation.y = -0.21;
      const fire = flame({ h: 0.125, w: 0.05, seed: 2 + seed });
      fire.position.copy(light.userData.wick);
      light.add(fire);
      object.add(light);
      break;
    }
    case 'rolled_carpet': {
      const cloth = mat('indigo');
      const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.161, 0.161, 1.42, 40), cloth);
      shell.rotation.z = -Math.PI / 2;
      shell.position.y = 0.161;
      object.add(shell);
      for (const sign of [-1, 1]) {
        const spiral = Array.from({ length: 41 }, (_, i) => {
          const angle = i * 0.41;
          const radius = 0.019 + 0.0033 * i;
          return [sign * 0.710, 0.161 + radius * Math.cos(angle), radius * Math.sin(angle)];
        });
        object.add(cord(spiral, 0.008, mat('wool_cream')));
      }
      for (const x of [-0.49, 0.48]) {
        const tie = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 10, 40), mat('rope'));
        tie.position.set(x, 0.172, 0);
        tie.rotation.y = Math.PI / 2;
        object.add(tie);
      }
      break;
    }
    case 'curtain': {
      const height = 3.13;
      const drop = 2.12;
      for (const x of [-span / 2, span / 2]) {
        const foot = woodBlock(0.29, 0.125, 0.32, trim);
        foot.position.set(x, 0.0625, 0);
        const post = turned([[0, 0], [0.097, 0], [0.102, 0.24], [0.078, 2.91],
          [0.095, 3.05], [0.067, 3.18], [0, 3.19]], wood, 18);
        post.position.x = x;
        object.add(foot, post);
      }
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, span + 0.08, 16), trim);
      rod.position.y = height - 0.023;
      rod.rotation.z = Math.PI / 2;
      object.add(rod);
      const fabric = new THREE.BoxGeometry(span * 0.91, drop, 0.034, 40, 26, 1);
      const p = fabric.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i);
        const drape = 0.5 - y / drop;
        p.setXYZ(i, x * (1 - 0.08 * drape), y + 0.054 * drape * Math.cos(x * 5.8),
          p.getZ(i) + (0.060 + 0.052 * drape) * Math.sin(x * 27 + drape * 1.5));
      }
      fabric.computeVertexNormals();
      const dyedWool = mat('indigo', { repeat: [4, 5] });
      const matte = new THREE.MeshPhysicalMaterial({
        name: dyedWool.name,
        color: dyedWool.color,
        map: dyedWool.map,
        bumpMap: dyedWool.bumpMap,
        bumpScale: dyedWool.bumpScale,
        roughness: 0.96,
        metalness: 0,
        sheen: 0,
        specularIntensity: 0.10,
      });
      const wool = new THREE.Mesh(fabric, matte);
      wool.position.y = height - drop / 2 - 0.04;
      object.add(wool);
      for (let i = 0; i < 11; i++) {
        const x = span * (i / 10 - 0.5) * 0.87;
        const loop = new THREE.Mesh(new THREE.TorusGeometry(0.071, 0.012, 8, 16), mat('rope'));
        loop.position.set(x, height - 0.024, 0);
        loop.rotation.y = Math.PI / 2;
        object.add(loop);
      }
      break;
    }
    case 'scroll_chest': {
      const body = woodBlock(0.95, 0.38, 0.50, wood, 0.035);
      body.position.y = 0.218;
      const lid = woodBlock(0.99, 0.080, 0.53, trim, 0.026);
      lid.position.y = 0.445;
      const base = woodBlock(0.98, 0.076, 0.52, trim, 0.025);
      base.position.y = 0.038;
      object.add(body, lid, base);
      const clasp = woodBlock(0.081, 0.12, 0.028, metal, 0.011);
      clasp.position.set(0, 0.390, 0.257);
      object.add(clasp);
      const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.049, 0.43, 28), mat('wool_cream'));
      scroll.rotation.z = Math.PI / 2;
      scroll.position.set(0.11, 0.533, -0.049);
      object.add(scroll);
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.049, 0.010, 8, 24), mat('rope'));
      tie.position.copy(scroll.position);
      tie.rotation.y = Math.PI / 2;
      object.add(tie);
      break;
    }
    case 'drink_tray': {
      const tray = woodBlock(0.78, 0.063, 0.49, wood);
      tray.position.y = 0.0315;
      object.add(tray);
      for (const x of [-0.36, 0.36]) {
        const rim = woodBlock(0.034, 0.048, 0.47, trim, 0.012);
        rim.position.set(x, 0.078, 0);
        object.add(rim);
      }
      const jug = turned(softly([[0, 0], [0.089, 0], [0.114, 0.022], [0.137, 0.096], [0.126, 0.167],
        [0.080, 0.232], [0.046, 0.254], [0.050, 0.292], [0.063, 0.308], [0.052, 0.320],
        [0.041, 0.310], [0.033, 0.247], [0, 0.23]]), mat('terracotta_pale'), 72);
      jug.position.set(-0.156, 0.063, 0.028);
      object.add(jug);
      const handle = cord([[-0.096, 0.314, 0.028], [-0.031, 0.319, 0.028], [0.002, 0.276, 0.028],
        [-0.025, 0.211, 0.028], [-0.045, 0.198, 0.028]], 0.016, mat('terracotta_pale'));
      object.add(handle);
      for (const x of [0.054, 0.205]) {
        for (const z of [-0.119, 0.086]) {
          const vessel = cup();
          vessel.position.set(x, 0.063, z);
          object.add(vessel);
        }
      }
      break;
    }
    default:
      throw new RangeError('Unknown hall furnishing: ' + kind);
  }
  object.userData.anchor = { floor: 0 };
  return object;
}
