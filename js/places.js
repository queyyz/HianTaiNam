// Things only this story needs: the old school boat, its tarpaulin, the keeper's telephone, small wet shoes, the counting tree.
import * as THREE from 'three';
import { std } from './gfx.js';
const PI = Math.PI, S = Math.sin, C = Math.cos;
let n = 11; const r = (a = 0, b = 1) => { n = (n * 16807) % 2147483647; return a + n / 2147483647 * (b - a); };
export const STORY = {
  egg(mat, x, y, z, a, b, c, ry = 0) { const g = new THREE.SphereGeometry(1, 9, 6); g.scale(a, b, c); if (ry) g.rotateY(ry); g.translate(x, y, z); this.put(mat, g); },
  /** the hull of a paddled boat, 4.4 m, long side along x, its deepest point at y=-.12 */
  hull() {
    const N = 22, L = 4.4, g = new THREE.PlaneGeometry(1, 1, N, 10), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, v = p.getY(i) * 2, e = Math.pow(S(Math.min(Math.max(u, .015), .985) * PI), .55), a = v * 1.45, w = .56 * e; p.setXYZ(i, (u - .5) * L, .30 - C(a) * .42 * (.55 + .45 * e) + Math.pow(Math.abs(u - .5) * 2, 3) * .22, S(a) * w); uv.setXY(i, u * 3, v * .6); }
    g.computeVertexNormals(); this.mats.hull ||= std('wood', { side: THREE.DoubleSide }, { stain: 0 }); this.put('hull', g);
    for (const s of [-1, 1]) { let q = null; for (let i = 0; i <= 14; i++) { const u = .02 + .96 * i / 14, e = Math.pow(S(u * PI), .55), a = 1.45, P = [(u - .5) * L, .30 - C(a) * .42 * (.55 + .45 * e) + Math.pow(Math.abs(u - .5) * 2, 3) * .22, s * S(a) * .56 * e]; if (q) this.rod('dark', q, P, .022, .022, 5); q = P; } }
    for (const x of [-1.2, .1, 1.3]) this.box('wood', x, .2, 0, .24, .03, x ? .92 : 1); for (const x of [-.75, -.3, .55, .95]) for (const s of [-1, 1]) this.box('dark', x, .02, s * .26, .05, .03, .42, { rx: -s * .62 });
  },
  /** a rotten tarpaulin lying over something: size w by d, highest in the middle by h, edges in rags */
  tarp(w, d, h, mat = 'cloth') {
    const nx = 22, nz = 14, g = new THREE.PlaneGeometry(1, 1, nx, nz), p = g.attributes.position, a = r(0, 9);
    for (let i = 0; i < p.count; i++) { let u = p.getX(i) * 2, v = p.getY(i) * 2; const edge = Math.max(Math.abs(u), Math.abs(v)); if (edge > .99) { const k = .93 + .07 * Math.abs(S(i * 1.9 + a)); u *= k; v *= k; } const x = u * w / 2, z = v * d / 2, y = h * (1 - Math.pow(Math.abs(v), 1.7)) * (1 - .35 * u * u) + .035 * S(x * 5 + a) * C(z * 4) + .015 * S(x * 5 + z * 9); p.setXYZ(i, x, Math.max(y, .012 + .01 * S(x * 9)), z); }
    const ix = [...g.index.array], keep = []; for (let i = 0; i < ix.length; i += 3) { const x = p.getX(ix[i]) / w, z = p.getZ(ix[i]) / d; keep.push(ix[i], ix[i + 1], ix[i + 2]); } g.setIndex(keep); g.computeVertexNormals(); this.put(mat, g);
  },
  /** black desk telephone of the time, its front to +z */
  phone() {
    this.ext('black', [[-.10, 0], [.10, 0], [.085, .045], [.055, .085], [-.055, .085], [-.085, .045]], .15, 0, 0, -.085, { b: .006 }); this.at(0, .062, .072, 0, () => { this.lathe('black', [[0, 0], [.044, 0], [.046, .006], [.040, .010], [.018, .010], [.016, .014], [0, .014]], 0, 0, 0, 20); for (let i = 0; i < 10; i++) { const a = -.6 + i * .52; this.lathe('cream', [[0, 0], [.0062, 0], [.0062, .002], [0, .002]], C(a) * .031, .0105, S(a) * .031, 8); } }, 1, 1.05);
    for (const s of [-1, 1]) this.cbox('black', s * .058, .098, -.01, .016, .03, .05, { c: .005 }); this.rod('black', [-.075, .128, -.01], [.075, .128, -.01], .012, .012, 10); for (const s of [-1, 1]) { this.lathe('black', [[0, 0], [.028, 0], [.031, .012], [.022, .032], [0, .036]], s * .092, .098, -.01, 14); }
    let q = [-.10, .02, -.05]; for (let i = 1; i <= 26; i++) { const t = i / 26, P = [-.10 - .16 * t + .006 * C(i * 1.9), .010 + .005 * S(i * 1.9), -.05 + .10 * S(t * 3)]; this.rod('black', q, P, .0028, .0028, 4); q = P; }
  },
  /** a pair of black school shoes, toes to +z, full of water */
  shoes(k = 1, open = r(-.12, .12)) { for (const s of [-1, 1]) this.at(s * .052 * k, 0, s * .01, s * .10 + open * s, () => { this.egg('black', 0, .010, 0, .036, .010, .100); this.egg('black', 0, .026, .045, .035, .026, .054); this.egg('black', 0, .032, -.038, .034, .034, .060); this.egg('shade', 0, .054, -.036, .023, .016, .043); this.egg('cream', 0, .046, .028, .010, .008, .026); }, k); },
  /** canvas satchel, lying or hung. Strap up */
  satchel(m = 'straw') { this.cbox(m, 0, .13, 0, .34, .25, .07, { c: .018 }); this.cbox(m, 0, .185, .040, .345, .15, .012, { c: .005 }); for (const x of [-.09, .09]) { this.cbox('black', x, .13, .049, .022, .11, .005, { c: .002 }); this.cbox('brass', x, .105, .053, .028, .020, .005, { c: .002 }); } this.tor('black', 0, .25, 0, .15, .009, { arc: PI, sy: 1.1 }); },
  /** a dead rain tree standing in the water; the trunk is .3 thick at the walk */
  deadTree(h = 6.5) {
    const V = (x, y, z) => new THREE.Vector3(x, y, z), limb = (p, d, L, w, k) => { const m = k > 1 ? 5 : 4, dir = d.clone(); let a = p.clone(); for (let i = 0; i < m; i++) { const w0 = w * (1 - .82 * i / m), w1 = w * (1 - .82 * (i + 1) / m), b = a.clone().addScaledVector(dir, L / m); this.rod('dark', a.toArray(), b.toArray(), w0, w1, k > 1 ? 7 : 5); if (k > 0 && i > 0) { const t = r(0, 6.3), side = V(C(t), r(-.1, .5), S(t)); limb(b, dir.clone().multiplyScalar(.55).add(side).normalize(), L * r(.40, .62), w1 * .72, k - 1); } a = b; dir.add(V(r(-.30, .30), r(-.05, .22), r(-.30, .30))).normalize(); } };
    let a = V(0, -3, 0); const N = 7; for (let i = 0; i < N; i++) { const t = i / N, b = V(.10 * S(i * 1.3), -3 + (h + 3) * (i + 1) / N, .08 * C(i * 1.7)); this.rod('dark', a.toArray(), b.toArray(), .34 - .20 * t, .34 - .20 * (i + 1) / N, 11); if (i > 2) for (let j = 0; j < 2; j++) { const q = i * 2.4 + j * 3.1 + r(-.4, .4); limb(b, V(C(q), r(.35, .8), S(q)).normalize(), h * (.42 - .03 * i), .13 - .010 * i, 2); } a = b; }
  },
};
