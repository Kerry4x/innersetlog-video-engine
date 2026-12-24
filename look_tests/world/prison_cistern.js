import * as THREE from 'three';
import { mat, seeded } from './materials.js';

export const SPEC = {
  name: 'cutaway bottle-shaped cistern',
  role: 'ground',
  size: [5.45, 4.55, 5.45],
  source: 'TEXT: the pits in Genesis 37:24 and Jeremiah 38:6. GUESS: a bottle-shaped cistern cutaway for a camera.',
  by: 'codex',
};

export function build({ seed = 1, cutaway = true } = {}) {
  const place = new THREE.Group();
  const random = seeded(seed);
  const phase = random() * 2 * Math.PI;
  const rock = mat('limestone_dark', { repeat: [2, 3] }).clone();
  rock.vertexColors = true;
  const tone = new THREE.Color();
  const upper = mat('limestone').color;
  const inner = mat('earth_dark').color;
  const profile = [[0, 0], [1.95, 0], [2.43, 0.26], [2.56, 0.76], [2.57, 1.52],
    [2.42, 2.44], [2.24, 3.26], [2.48, 3.56], [2.60, 3.84], [2.61, 4.02],
    [1.28, 4.02], [0.87, 4.06], [0.82, 4.20], [0.71, 4.20], [0.61, 4.13],
    [0.61, 3.77], [0.79, 3.41], [1.18, 3.11], [1.58, 2.73], [1.89, 2.13],
    [2.01, 1.53], [1.96, 0.92], [1.79, 0.60], [1.49, 0.48], [0.72, 0.46],
    [0, 0.45]];
  const start = cutaway ? Math.PI * 0.39 : 0;
  const sweep = cutaway ? Math.PI * 1.23 : Math.PI * 2;
  const distinct = profile.map(([r, y]) => new THREE.Vector2(r, y));
  const geometry = new THREE.LatheGeometry(distinct, 80, start, sweep);
  const p = geometry.attributes.position;
  function surface(x, y, z) {
    const a = Math.atan2(x, z);
    const fade = cutaway
      ? THREE.MathUtils.smoothstep(Math.min(Math.abs(a - start), Math.abs(a + Math.PI * 2 - start - sweep)), 0, 0.25)
      : 1;
    const relief = (1 + fade * (0.023 * Math.sin(8 * a + phase + y * 2) + 0.012 * Math.cos(y * 9 - a * 9)));
    return [x * relief, y, z * relief];
  }
  const colors = [];
  for (let i = 0; i < p.count; i++) {
    p.setXYZ(i, ...surface(p.getX(i), p.getY(i), p.getZ(i)));
    const y = p.getY(i);
    const radius = Math.hypot(p.getX(i), p.getZ(i));
    tone.copy(inner).lerp(upper, THREE.MathUtils.smoothstep(y, 0.55, 4.11) * 0.79 + 0.10);
    tone.lerp(rock.color, 0.17 * Math.sin(y * 10 + radius * 2 + phase) ** 2);
    colors.push(tone.r / rock.color.r, tone.g / rock.color.g, tone.b / rock.color.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  let wall = geometry;
  if (cutaway) {
    const shape = new THREE.Shape(distinct);
    const caps = [start, start + sweep].map((angle, i) => {
      const cap = new THREE.ShapeGeometry(shape);
      const pp = cap.attributes.position;
      const candidate = Array.from(cap.index.array);
      if (i === 1) {
        for (let j = 0; j < candidate.length; j += 3) {
          [candidate[j + 1], candidate[j + 2]] = [candidate[j + 2], candidate[j + 1]];
        }
        cap.setIndex(candidate);
      }
      const c = [];
      for (let j = 0; j < pp.count; j++) {
        const r = pp.getX(j), y = pp.getY(j);
        pp.setXYZ(j, r * Math.sin(angle), y, r * Math.cos(angle));
        tone.copy(inner).lerp(upper, 0.52 + 0.13 * Math.sin(y * 9 + r * 1.8));
        c.push(tone.r / rock.color.r, tone.g / rock.color.g, tone.b / rock.color.b);
      }
      cap.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
      cap.computeVertexNormals();
      return cap.toNonIndexed();
    });
    const buffers = [geometry.toNonIndexed(), ...caps];
    wall = new THREE.BufferGeometry();
    for (const [name, size] of [['position', 3], ['uv', 2], ['normal', 3], ['color', 3]]) {
      wall.setAttribute(name, new THREE.Float32BufferAttribute(
        buffers.flatMap(part => Array.from(part.attributes[name].array)), size));
    }
  }
  place.add(new THREE.Mesh(wall, rock));
  place.userData.anchor = { floor: [0, 0.45, 0], mouth: [0, 4.20, 0] };
  return place;
}
