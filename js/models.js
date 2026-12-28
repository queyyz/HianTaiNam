// Scanned and hand-made CC0 models (Poly Haven), shrunk by tools/pack_models.py. They replace the coded props of the same name, at the same real size and
// standing on y=0, so nothing that was placed before has to move.
import * as THREE from 'three';
import { flood, tex } from './gfx.js';
import DATA from './modeldata.js';
const geo = {}, bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
export function model(n) {
  if (geo[n]) return geo[n]; const d = DATA[n], b = bytes(d.b), v = d.v, p = new Int16Array(b.slice(0, v * 6)), nn = new Int8Array(b.slice(v * 6, v * 9)), t = new Int16Array(b.slice(v * 9, v * 13)), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(p, x => x / 32767 * d.q), 3)); g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(nn, x => x / 127), 3)); g.setAttribute('uv', new THREE.BufferAttribute(Float32Array.from(t, x => x / 32767 * d.uv), 2)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(new Uint16Array(bytes(d.i))), 1)); return geo[n] = g;
}
const TONE = { cupboard: 0x8d8f80, drum: 0x8f9a94, table: 0xa89a86, crate: 0xa2978a, jacket: 0xb09a8a, lifebuoy: 0xb0a79a }, SHINE = { drum: .35, jerry: .3, lantern: .5, machete: .5, desk: .25, rack: .25, toolbox: .3, can: .4, spade: .35 };
/** the material of one model, made when it is first needed */
export const modelMat = m => { const n = m.slice(3); return flood(new THREE.MeshStandardMaterial({ map: tex(m + '_c', true), normalMap: tex(m + '_n'), color: TONE[n] ?? 0xb5aea2, roughness: SHINE[n] ? .55 : .82, metalness: SHINE[n] ?? 0, side: ['bucket', 'lantern', 'jacket', 'tyre'].includes(n) ? THREE.DoubleSide : THREE.FrontSide }), { stain: 0 }); };
const PI = Math.PI;
export const REAL = {
  /** put model n, base at y=0. w,h,d in metres; what is left out follows the others */
  ph(n, w, h, d) { const s = DATA[n].s, k = (h && h / s[1]) || (w && w / s[0]) || (d && d / s[2]) || 1; this.put('ph_' + n, model(n).clone().scale(w ? w / s[0] : k, h ? h / s[1] : k, d ? d / s[2] : k)); },
  bucket() { this.ph('bucket', .31); },
  table(w = 1.2, h = .74, d = .62) { this.ph('table', w, h, d); },
  crate(w = .6, h = .42, d = .42) { this.ph('crate', w, h, d); },
  drum() { this.ph('drum', 0, .88); },
  tyre() { this.at(0, .09, 0, 0, () => this.at(0, 0, -.33, 0, () => this.ph('tyre', .66), 1, PI / 2), 1); },
  jerry() { this.ph('jerry', 0, .435); },
  tv() { this.ph('tv', .62); },
  pot(r = .16) { this.ph('pot', r * 2.5); },
  lampOil() { this.rod('iron', [0, 0, 0], [0, -.44, 0], .003, .003, 5); this.tor('iron', 0, -.03, 0, .016, .003); this.at(0, -.865, 0, 0, () => this.ph('lantern', 0, .43)); },
  officeDesk(w = 1.6, h = .76) { this.ph('desk', w, h, .8); }, rocker() { this.ph('rocker', 0, .99); }, cupboard() { this.ph('cupboard', 1.0, 1.05, .5); }, rack(w = .92, h = 1.9) { this.ph('rack', w, h, .5); },
  boots() { this.ph('boots', 0, .34); }, jacket() { this.ph('jacket', .46); }, lifebuoy() { this.ph('lifebuoy', .72); }, machete() { this.ph('machete', 0, .58); }, spade() { this.ph('spade'); }, stepladder() { this.ph('ladder'); },
  toolbox() { this.ph('toolbox'); }, can() { this.ph('can'); }, log(L = 3) { this.ph('trunk', L); }, twigs(k = 1) { this.ph('branches', 1.06 * k); }, lowStool() { this.ph('stool', .34); }, woodBowl() { this.ph('bowl', .18); },
};
