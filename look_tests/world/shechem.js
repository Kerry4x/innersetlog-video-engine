import * as THREE from 'three';
import { mat } from './materials.js';
import { build as gate } from './gate_shechem.js';
import { build as bay } from './wall_town.js';
import { build as clearing } from './ground_open.js';
import { build as mountains } from './mountains.js';
import { build as tent } from './tent_goat_hair.js';
import { build as house } from './house_flat_roof.js';
import { build as tree } from './olive_tree.js';
import { build as well } from './well_stone.js';
import { build as cart } from './cart_ox.js';
import { build as basket } from './basket.js';
import { build as sack } from './sack_grain.js';
import { build as lamp } from './oil_lamp.js';
import { build as bench } from './bench_stone.js';
import { build as fire } from './campfire.js';
import { build as sky } from './sky_clay.js';
import { build as road, roadCenterX, roadHalfWidth } from './road_out.js';

export const SPEC = {
  name: 'Shechem gathering place',
  role: 'ground',
  size: [150, 31, 221],
  source: 'TEXT: Shechem, the assembly and tents (1 Kings 12:1–3, 16). DIG: the Tell Balata pass and gate remains. GUESS: the town, foreground and staging.',
  by: 'codex',
};

const groundY = 0.16;

// The close ground patch fits into the valley plain. Its edge levels out to
// the same height so there is exactly one visible surface at the joint.
function makePlain() {
  const shape = new THREE.Shape();
  shape.moveTo(-75, -110);
  shape.lineTo(75, -110);
  shape.lineTo(75, 111);
  shape.lineTo(-75, 111);
  shape.closePath();
  const inner = new THREE.Path();
  inner.moveTo(-20, -20);
  inner.lineTo(-20, 20);
  inner.lineTo(20, 20);
  inner.lineTo(20, -20);
  inner.closePath();
  shape.holes.push(inner);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: groundY, bevelEnabled: false });
  const p = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / 8, 0.5 + p.getY(i) / 8);
  geometry.rotateX(-Math.PI / 2);
  const material = mat('earth').clone();
  material.color.lerp(mat('earth_dark').color, 0.50);
  const ground = new THREE.Mesh(geometry, material);
  ground.name = 'Plain around Shechem';
  return ground;
}

// The grounded set includes the roadside when built wide. Portrait callers
// can opt into the road if they do not already mount it separately.
export function build({ seed = 1, wide = false, roadside = wide } = {}) {
  const place = new THREE.Group();
  const pads = [];

  function setPiece(label, part, x, z, angle = 0, height = groundY) {
    part.name = label;
    part.position.set(x, height, z);
    part.rotation.y = angle;
    place.add(part);
    return part;
  }

  function houseLot(label, part, x, z, angle) {
    setPiece(label, part, x, z, angle);
    const bounds = new THREE.Box3().setFromObject(part);
    const centre = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    pads.push({ x: centre.x, z: centre.z, halfX: size.x / 2 + 0.26, halfZ: size.z / 2 + 0.26 });
  }

  setPiece('Town gate', gate({ seed }), 0, 0);
  pads.push({ x: 0, z: 0, halfX: 4.7, halfZ: 3.3 });
  pads.push({ x: 0, z: 1.5, halfX: 20, halfZ: 0.78 });
  for (const side of [-1, 1]) {
    const bayCount = wide ? 6 : 4;
    const sideName = side < 0 ? 'left' : 'right';
    for (let i = 0; i < bayCount; i++) {
      setPiece('Town wall ' + sideName + ' ' + (i + 1),
        bay({ seed: seed + i + (side > 0 ? 10 : 1) }), side * (6.49 + 4 * i), 1.5);
    }
    if (wide) {
      const corner = setPiece('Town wall return ' + sideName, bay({ seed: seed + 30 + side }),
        side * 26.03, -0.15, Math.PI / 2);
      corner.scale.x = 1.07;
      setPiece('House beyond wall ' + sideName, house({ seed: seed + 33 + side }),
        side * 24.2, -5.55, side * 0.12);
    }
  }

  const hills = setPiece('Gerizim and Ebal', mountains({ seed }), 0, -65, 0, groundY - 0.002);
  hills.scale.set(0.72, 2.16, 1);

  const leftTent = tent({ seed: seed + 12 });
  const rightTent = tent({ seed: seed + 13 });
  leftTent.scale.setScalar(0.74);
  rightTent.scale.setScalar(0.70);
  houseLot('Left roadside tent', leftTent, -2.85, -12.3, 1.33);
  houseLot('Right roadside tent', rightTent, 2.85, -16.4, -1.38);
  houseLot('Roadside house', house({ seed: seed + 14 }), 14.1, -10.2, -0.18);
  houseLot('House by the well', house({ seed: seed + 15, size: 'large' }), -14.4, 9.6, 0.28);
  houseLot('Olive by the road', tree({ seed: seed + 16 }), -11, -9.0, -0.42);
  houseLot('Olive in the square', tree({ seed: seed + 17 }), 12.2, 7.7, 0.45);

  houseLot('Square well', well({ seed: seed + 18 }), -9.3, 12.3, -0.16);
  houseLot('Parked ox cart', cart({ seed: seed + 19 }), 11.1, 13.8, -0.67);
  houseLot('Basket by the well', basket({ seed: seed + 20 }), -8.6, 13.6, 0.34);
  houseLot('Grain by the cart', sack({ seed: seed + 21 }), 9.65, 14.2, 0.35);
  houseLot('Waiting bench', bench({ seed: seed + 22 }), -5.50, 4.6, 0.15);
  setPiece('Lamp on the stone bench', lamp(), -5.90, 4.64, 0.64, groundY + 0.452);
  houseLot('Campfire behind the gate', fire({ seed: seed + 23 }), -5.3, -9.1, 0);

  if (roadside) setPiece('Road out of Shechem', road({ seed }), 0, 0, 0, groundY - 0.006);

  const replacementRoad = roadside ? { centre: roadCenterX, halfWidth: roadHalfWidth } : undefined;
  const ground = clearing({ seed, pads, levelBorder: true, replacementRoad });
  ground.name = 'Detailed gathering ground';
  place.add(ground, makePlain());
  place.userData.anchor = {
    king: [0, groundY, 3.8],
    crowd: [0, groundY, 10.5],
    crowdBounds: { minX: -4.5, maxX: 4.5, minZ: 5.3, maxZ: 16.2 },
    lane: { x: 0, width: 2.8 },
  };
  place.userData.cameras = {
    walkout: { position: [0.25, 3.6, 28], target: [0, 4.0, 0], fov: wide ? 43 : 56, aspect: wide ? 16 / 9 : 9 / 16 },
    answer: { position: [1.72, 2.06, 9.2], target: [0, 1.48, 3.8], fov: 41, aspect: wide ? 16 / 9 : 9 / 16 },
  };
  return place;
}


// A shot has separate ground and atmosphere layers. The clouds keep their
// own mount and can be relit or replaced without rebuilding the town.
export function buildScene({ seed = 1, wide = false, time = 'evening' } = {}) {
  const scene = new THREE.Group();
  const ground = build({ seed, wide, roadside: true });
  ground.name = 'Shechem ground set';
  const clouds = sky({ seed, time });
  const { x, y, z } = clouds.userData.mount;
  clouds.position.set(x, y, z);
  clouds.name = 'Clay cloud banks';
  clouds.traverse(part => {
    if (part.isMesh) part.userData.noShadow = true;
  });
  scene.add(ground, clouds);
  scene.userData.anchor = ground.userData.anchor;
  scene.userData.cameras = ground.userData.cameras;
  return scene;
}
