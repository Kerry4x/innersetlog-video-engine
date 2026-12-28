// The smallest possible file of new people: one person from the kit's own dials, one part of its own.
import { CAST } from '../kit/cast_rehoboam.js';
export const PEOPLE = { sample: { ...CAST.farmer, label: 'Sample', holds: undefined, staff: undefined, headwear: undefined, headShape: 'narrow', nose: 0.7, tunic: '#6d7f63', tall: 1.06, belly: 0 } };
export function dress(R, who, { THREE, clay, M }) { const b = M(new THREE.SphereGeometry(0.03, 24, 16), clay('#c08a3e'), R.head); b.position.set(0, 0.2, -0.245); }
