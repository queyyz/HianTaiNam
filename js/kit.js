// The building kit every chapter shares: planks, walls, roofs, jars, palms, lanterns, the boat; and the weather.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { std, flood, tex, U, TIERS } from './gfx.js';
import { PROPS } from './props.js';
import { board } from './map.js';

let seed = 7; export const R = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };
let MATS; const mats = () => MATS ||= {
      wood: std('wood'), paint: std('paint'), dark: std('wood', { color: 0x6d6258 }), rust: std('rust', { metalness: 0.25, side: THREE.DoubleSide, normalScale: new THREE.Vector2(.7, .7) }, { stain: 0 }),
      mud: std('mud', {}, { stain: 0 }), conc: std('conc', {}, { stain: 0 }), iron: std('rust', { color: 0x777777, metalness: 0.5 }, { stain: 0 }),
      clay: std('mud', { color: 0xc98a5c, side: THREE.DoubleSide }, { stain: 0 }), cloth: flood(new THREE.MeshStandardMaterial({ color: 0x55523f, roughness: 1, side: THREE.DoubleSide })),
      leaf: flood(new THREE.MeshStandardMaterial({ color: 0x1c2a16, roughness: .8, side: THREE.DoubleSide }), { stain: 0, vert: 'transformed.x+=sin(uTime*1.3+position.z)*.05*max(0.,position.y-1.);' }),
      shirt: flood(new THREE.MeshStandardMaterial({ color: 0x92958f, roughness: 1 }), { stain: 0 }), paper: flood(new THREE.MeshStandardMaterial({ color: 0xb4ad98, roughness: 1, side: THREE.DoubleSide }), { stain: 0 }), shade: flood(new THREE.MeshStandardMaterial({ color: 0x161a20, roughness: 1 }), { stain: 0 }), skin: flood(new THREE.MeshStandardMaterial({ color: 0x414d46, roughness: .85 }), { stain: 0 }),
      // painted and bare-metal odds and ends share two materials; their colour is in the vertices
      flat: flood(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, normalMap: tex('paint_n'), normalScale: new THREE.Vector2(.35, .35), side: THREE.DoubleSide }), { stain: 0 }),
      metal: flood(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .55, normalMap: tex('rust_n'), normalScale: new THREE.Vector2(.35, .35), side: THREE.DoubleSide }), { stain: 0 }),
      glass: flood(new THREE.MeshStandardMaterial({ color: 0x9db5ab, roughness: .08, transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false }), { stain: 0 }),
      hair: flood(new THREE.MeshStandardMaterial({ color: 0x0b0908, roughness: .35, side: THREE.DoubleSide }), { stain: 0 }),
    };

const TINT = { cream: ['flat', 0x7a7566], black: ['flat', 0x17181a], red: ['flat', 0x6a1d16], blue: ['flat', 0x24394a], green: ['flat', 0x33493c], straw: ['flat', 0x57492c], tin: ['metal', 0x6d7171], brass: ['metal', 0x7a5b27] };
export class Kit {
  constructor(scene, s) { seed = s; this.parent = scene; this.scene = new THREE.Group(); scene.add(this.scene); this.parts = {}; this.cols = []; this.floors = []; this.dyn = {}; this.mats = mats(); }
  dispose() { this.parent.remove(this.scene); const keep = new Set(Object.values(this.mats)); this.scene.traverse(o => { if (!o.geometry) return; o.geometry.dispose(); if (!keep.has(o.material)) { if (o.material.map?.isCanvasTexture) o.material.map.dispose(); o.material.dispose(); } }); }
  // ---- builders
  put(mat, g) {
    if (g.index) g = g.toNonIndexed(); const t = TINT[mat]; if (t) { const c = new THREE.Color(t[1]), n = g.attributes.position.count, a = new Float32Array(n * 3), k = R(.86, 1.1); for (let i = 0; i < n; i++) a.set([c.r * k, c.g * k, c.b * k], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); mat = t[0]; }
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k); (this.parts[mat] ||= []).push(g);
  }
  /** box whose wood grain follows its longest side */
  box(mat, cx, cy, cz, sx, sy, sz, { rx = 0, ry = 0, rz = 0, s = 1.5 } = {}) {
    const g = new THREE.BoxGeometry(sx, sy, sz), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, S = [sx, sy, sz], o = [R(), R()];
    for (let i = 0; i < p.count; i++) {
      const N = [n.getX(i), n.getY(i), n.getZ(i)], P = [p.getX(i), p.getY(i), p.getZ(i)], ax = [0, 1, 2].filter(k => Math.abs(N[k]) < .5); if (S[ax[0]] < S[ax[1]]) ax.reverse();
      uv.setXY(i, P[ax[0]] / s + o[0], P[ax[1]] / s + o[1]);
    }
    if (rx || ry || rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)));
    g.translate(cx, cy, cz); this.put(mat, g); return g;
  }
  cyl(mat, x, y0, y1, z, r0, r1 = r0, seg = 9, { rx = 0, rz = 0 } = {}) {
    const h = y1 - y0, g = new THREE.CylinderGeometry(r1, r0, h, seg, 1), uv = g.attributes.uv, a = R(); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * h / 1.5 + a, uv.getX(i) * r0 * 4);
    if (rx || rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, 0, rz))); g.translate(x, (y0 + y1) / 2, z); this.put(mat, g);
  }
  jar(x, y, z, k = 1, lid = false) { this.at(x, y, z, R(0, 6), () => this.bigJar(1, lid), k); this.col(x - .36 * k, x + .36 * k, z - .36 * k, z + .36 * k, y, y + .86 * k); }
  col(x0, x1, z0, z1, y0 = -3, y1 = 4, tag) { const c = { x0, x1, z0, z1, y0, y1, on: true, tag, rail: Math.min(x1 - x0, z1 - z0) < .22 && y1 - y0 >= .9 && y1 > .85 && y1 <= 1.35 }; this.cols.push(c); // a rail cannot be stepped over from a bench beside it
    return c; }
  floor(x0, x1, z0, z1, y, tag) { const f = { x0, x1, z0, z1, y, tag }; this.floors.push(f); return f; }
  /** solid piece of furniture: blocks from the side, and can be stood on */
  solid(x0, x1, z0, z1, y0, y1) { this.col(x0, x1, z0, z1, y0, y1 - .02); this.floor(x0, x1, z0, z1, y1, 'isle'); }
  boards(mat, x0, x1, z0, z1, y, along, skip) {
    const w = .19, gap = .017, n = Math.round((along === 'z' ? x1 - x0 : z1 - z0) / (w + gap));
    for (let i = 0; i < n; i++) {
      const c = (along === 'z' ? x0 : z0) + (i + .5) * (w + gap); let a = along === 'z' ? z0 : x0; const end = along === 'z' ? z1 : x1;
      while (a < end - .01) {
        const b = Math.min(end, a + R(1.7, 3.2)); let segs = [[a, b]];
        if (skip) for (const h of skip) { const inC = along === 'z' ? c > h[0] && c < h[1] : c > h[2] && c < h[3], lo = along === 'z' ? h[2] : h[0], hi = along === 'z' ? h[3] : h[1]; if (inC) segs = segs.flatMap(([p, q]) => q <= lo || p >= hi ? [[p, q]] : [[p, lo - R(0, h[4] || 0)], [hi + R(0, h[4] || 0), q]].filter(t => t[1] - t[0] > .04)); }
        for (const [p, q] of segs) { const L = q - p - .006, m = (p + q) / 2, dy = R(-.004, .004), t = R(-.006, .006); along === 'z' ? this.box(mat, c, y - .018 + dy, m, w, .036, L, { rz: t }) : this.box(mat, m, y - .018 + dy, c, L, .036, w, { rx: t }); }
        a = b;
      }
    }
  }
  /** plank wall. ax 'x': runs along x at z=at. holes: [from,to,y0,y1] */
  wall(ax, at, from, to, y0, y1, holes = [], mat = 'paint', topAt) {
    const w = .185, n = Math.max(1, Math.round((to - from) / w)), W = (to - from) / n;
    for (let i = 0; i < n; i++) {
      const c = from + (i + .5) * W, top = topAt ? topAt(c) : y1; let segs = [[y0, top]];
      for (const h of holes) if (c > h[0] && c < h[1]) segs = segs.flatMap(([a, b]) => [[a, Math.min(b, h[2])], [Math.max(a, h[3]), b]].filter(s => s[1] - s[0] > .03));
      const d = R(-.006, .006), t = R(-.004, .004);
      for (const [a, b] of segs) ax === 'x' ? this.box(mat, c, (a + b) / 2, at + d, W - .005, b - a, .026, { rz: t }) : this.box(mat, at + d, (a + b) / 2, c, .026, b - a, W - .005, { rx: t });
    }
    const T = .06; let cuts = [[from, to]]; for (const h of holes) if (h[2] <= y0 + .3) cuts = cuts.flatMap(([a, b]) => [[a, Math.min(b, h[0])], [Math.max(a, h[1]), b]].filter(s => s[1] > s[0]));
    for (const [a, b] of cuts) { ax === 'x' ? this.col(a, b, at - T, at + T, y0, y1) : this.col(at - T, at + T, a, b, y0, y1); }
    for (const y of [y0 + .5, y0 + 1.7]) for (const [a, b] of (() => { let s = [[from, to]]; for (const h of holes) if (y > h[2] && y < h[3]) s = s.flatMap(([p, q]) => [[p, Math.min(q, h[0])], [Math.max(p, h[1]), q]].filter(k => k[1] > k[0])); return s; })()) ax === 'x' ? this.box('dark', (a + b) / 2, y, at - .035, b - a, .08, .045) : this.box('dark', at - .035, y, (a + b) / 2, .045, .08, b - a);
    for (const h of holes) { const lo = Math.max(h[2], y0), m = (h[0] + h[1]) / 2, L = h[1] - h[0], H = h[3] - lo, y = (lo + h[3]) / 2, F = (u, v, su, sv) => ax === 'x' ? this.box('dark', u, v, at, su, sv, .1) : this.box('dark', at, v, u, .1, sv, su); F(h[0] - .03, y, .07, H + .1); F(h[1] + .03, y, .07, H + .1); F(m, h[3] + .03, L + .14, .08); if (h[2] > y0 + .3) { F(m, h[2] - .03, L + .14, .07); const k = Math.round(L / .13); for (let i = 1; i < k; i++) ax === 'x' ? this.box('dark', h[0] + i * L / k, y, at, .022, H, .022) : this.box('dark', at, y, h[0] + i * L / k, .022, H, .022); } }
  }
  roof(x0, x1, z0, y0, z1, y1) {
    const wl = .15, nx = Math.round((x1 - x0) / wl) * 4, g = new THREE.PlaneGeometry(1, 1, nx, 3), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, v = p.getY(i) + .5, x = x0 + u * (x1 - x0), sheet = Math.floor(x / .82); p.setXYZ(i, x, y0 + (y1 - y0) * v + Math.sin(x / wl * 6.2832) * .022 + ((sheet * 7919) % 5) * .004, z0 + (z1 - z0) * v); uv.setXY(i, x / 1.7, v * Math.hypot(z1 - z0, y1 - y0) / 1.7); }
    g.computeVertexNormals(); this.put('rust', g);
    const n = 9, L = Math.hypot(z1 - z0, y1 - y0), a = Math.atan2(y1 - y0, z1 - z0); for (let i = 0; i <= n; i++) this.box('dark', x0 + .1 + (x1 - x0 - .2) * i / n, (y0 + y1) / 2 - .09, (z0 + z1) / 2, .06, .11, L, { rx: -a });
    for (const t of [.12, .5, .88]) this.box('dark', (x0 + x1) / 2, y0 + (y1 - y0) * t - .045, z0 + (z1 - z0) * t, x1 - x0, .045, .06);
  }
  flush() { for (const [m, gs] of Object.entries(this.parts)) { const o = new THREE.Mesh(mergeGeometries(gs), this.mats[m]); o.castShadow = m !== 'glass'; o.receiveShadow = true; o.name = m; this.scene.add(o); } this.parts = {}; }
  group(name, x, y, z, fn) { const keep = this.parts; this.parts = {}; fn(); const g = new THREE.Group(); for (const [m, gs] of Object.entries(this.parts)) { const o = new THREE.Mesh(mergeGeometries(gs), this.mats[m]); o.castShadow = o.receiveShadow = true; g.add(o); } this.parts = keep; g.position.set(x, y, z); this.scene.add(g); return this.dyn[name] = g; }
  canvas(w, h, draw, worldW, x, y, z, ry = 0, o = {}) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(worldW, worldW * h / w), flood(new THREE.MeshStandardMaterial({ map: t, color: o.tint ?? 0xa39f92, roughness: .9, transparent: !!o.alpha, polygonOffset: true, polygonOffsetFactor: -2 }), { stain: 0 })); m.position.set(x, y, z); m.rotation.set(o.rx || 0, ry, o.rz || 0, 'YXZ'); m.receiveShadow = true; this.scene.add(m); return m;
  }
  /** the plan of the place on a board facing +z, its paper at z. Call it last: it draws random numbers for the wood */
  mapBoard(n, x, y, z, w) { this.box('dark', x, y, z - .022, w + .09, w / 2 + .09, .036); this.canvas(1000, 500, board(n), w, x, y, z, 0, { tint: 0x57544b }); }
  lantern(n, x, y, z) {
    this.group(n, x, y, z, () => this.lampOil());
    const f = new THREE.Mesh(new THREE.SphereGeometry(.026, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 4.2, 1.1) })); f.scale.set(.6, 1.5, .6); f.position.y = -.665; this.dyn[n].add(f); return this.dyn[n];
  }
  bulb(x, y, z, r, g, b, s = .02) { const m = new THREE.Mesh(new THREE.SphereGeometry(s, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) })); m.position.set(x, y, z); this.scene.add(m); return m; }
  leaf(n, w, h, mat = 'paint') { this.group(n, 0, 0, 0, () => { for (let i = 0; i < 5; i++) this.box(mat, w * (i + .5) / 5, h / 2, 0, w / 5 - .006, h, .035); for (const y of [.35, h / 2, h - .3]) this.box('dark', w / 2, y, .03, w - .02, .1, .03); }); return this.dyn[n]; }
  palm(x, z, h, k = 1) { let px = x, pz = z; const lx = R(-.12, .12), lz = R(-.12, .12); for (let i = 0; i < 6; i++) { const y = -1 + i * h / 6; this.cyl('dark', px + lx * i * .5, y, y + h / 6 + .06, pz + lz * i * .5, .15 * k - i * .012, .14 * k - i * .012, 7); } const cx = px + lx * 2.8, cz = pz + lz * 2.8, cy = h - 1; for (let f = 0; f < 12; f++) { const a = f / 12 * 6.283 + R(-.2, .2), L = R(2, 2.9) * k, up = R(.1, .9), g = new THREE.PlaneGeometry(1, 1, 1, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const s = p.getX(i) * 2, t = p.getY(i) + .5, w = Math.sin(Math.min(1, t * 1.15 + .08) * 3.1) * .34 * k, r = t * L, y = up * r - r * r * .36; p.setXYZ(i, cx + Math.cos(a) * r - Math.sin(a) * w * s, cy + y - Math.abs(s) * w * .55, cz + Math.sin(a) * r + Math.cos(a) * w * s); } g.computeVertexNormals(); this.put('leaf', g); } }
  ball(mat, x, y, z, r, sy = 1) { const g = new THREE.SphereGeometry(r, 14, 10); g.scale(1, sy, 1); g.translate(x, y, z); this.put(mat, g); }
  /** a pupil, facing +z, feet at y. Every third one wears shorts, the others a skirt */
  kid(x, y, z, k = 1) {
    const n = this.kidN = (this.kidN || 0) + 1, boy = n % 3 === 0, L = (m, pts, dx = 0, dz = 0) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0] * k, p[1] * k)), 14); g.scale(1, 1, .78); g.translate(x + dx * k, y, z + dz * k); this.put(m, g); };
    for (const s of [-1, 1]) { L('skin', [[.03, 0], [.034, .12], [.042, .3], [.046, .52]], .055 * s); if (boy) L('shade', [[.075, .40], [.078, .55], [.07, .66]], .055 * s); this.cyl('shirt', x + .118 * s * k, y + .74 * k, y + .92 * k, z, .036 * k, .034 * k, 8, { rz: .16 * s }); this.cyl('skin', x + .148 * s * k, y + .46 * k, y + .76 * k, z + .008, .019 * k, .025 * k, 8, { rz: .06 * s }); this.ball('skin', x + .157 * s * k, y + .44 * k, z + .01, .024 * k, 1.4); }
    if (!boy) L('shade', [[.165, .36], [.16, .40], [.115, .62], [.10, .69]]); L('shirt', [[.118, .62], [.115, .74], [.125, .86], [.115, .915], [.07, .95], [.036, .965]]); L('skin', [[.03, .94], [.03, 1.03]]);
    this.ball('skin', x, y + 1.085 * k, z + .004, .084 * k, 1.16); this.ball('hair', x, y + 1.125 * k, z - .026 * k, .098 * k, 1.0); if (!boy) { this.ball('hair', x, y + 1.05 * k, z - .045 * k, .082 * k, 1.1); } for (const s of [-1, 1]) this.ball('hair', x + .03 * s * k, y + 1.085 * k, z + .078 * k, .012 * k);
  }
  /** concrete wall with openings [from,to,y0,y1] */
  cwall(ax, at, from, to, y0, y1, holes = [], t = .24) {
    const piece = (a, b, lo, hi) => { if (b - a < .02 || hi - lo < .02) return; const m = (a + b) / 2, y = (lo + hi) / 2; ax === 'x' ? (this.box('conc', m, y, at, b - a, hi - lo, t, { s: 2.6 }), this.col(a, b, at - t / 2, at + t / 2, lo, hi)) : (this.box('conc', at, y, m, t, hi - lo, b - a, { s: 2.6 }), this.col(at - t / 2, at + t / 2, a, b, lo, hi)); };
    const cuts = [from, ...holes.flatMap(h => [h[0], h[1]]), to].sort((a, b) => a - b); for (let i = 0; i + 1 < cuts.length; i++) { const a = cuts[i], b = cuts[i + 1], h = holes.find(h => (a + b) / 2 > h[0] && (a + b) / 2 < h[1]); if (h) { piece(a, b, y0, Math.max(y0, h[2])); piece(a, b, h[3], y1); } else piece(a, b, y0, y1); }
  }
  slab(x0, x1, z0, z1, y, t = .25, walk = true) { this.box('conc', (x0 + x1) / 2, y - t / 2, (z0 + z1) / 2, x1 - x0, t, z1 - z0, { s: 2.6 }); if (walk) this.floor(x0, x1, z0, z1, y, 'conc'); }
  /** steps between two heights. ax: the axis they run along */
  steps(ax, a, b, ya, yb, c0, c1, n = 12, mat = 'conc') { for (let i = 0; i < n; i++) { const t = (i + .5) / n, u = a + (b - a) * t, y = ya + (yb - ya) * (i + (yb < ya ? 1 : 1)) / n, L = Math.abs(b - a) / n + .02, w = c1 - c0, m = (c0 + c1) / 2; ax === 'z' ? this.box(mat, m, y - .15, u, w, .3, L) : this.box(mat, u, y - .15, m, L, .3, w); } const f = v => ya + (yb - ya) * Math.min(1, Math.max(0, (v - a) / (b - a))), lo = Math.min(a, b), hi = Math.max(a, b); this.floors.push(ax === 'z' ? { x0: c0, x1: c1, z0: lo, z1: hi, tag: 'stair', ramp: z => f(z) } : { x0: lo, x1: hi, z0: c0, z1: c1, tag: 'stair', ramp: (z, x) => f(x) }); }
  rail(ax, at, a, b, y = 0, mat = 'dark') { const B = (u, h, su, sh, w) => ax === 'x' ? this.box(mat, u, y + h, at, su, sh, w) : this.box(mat, at, y + h, u, w, sh, su); B((a + b) / 2, .92, b - a, .06, .07); B((a + b) / 2, .48, b - a, .05, .04); const n = Math.max(1, Math.round((b - a) / 1.4)); for (let i = 0; i <= n; i++) B(a + (b - a) * i / n, .46, .07, .92, .07); return ax === 'x' ? this.col(a, b, at - .05, at + .05, y - .4, y + 1.1) : this.col(at - .05, at + .05, a, b, y - .4, y + 1.1); }
  /** faintly glowing painted text, readable without a torch */
  glow(text, x, y, z, ry, h = .5, color = '#9fe0b0', k = .5) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = color; g.font = '700 104px Sarabun'; g.textAlign = 'center'; g.fillText(text, 64, 96); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(h, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, color: new THREE.Color(k, k, k) })); m.position.set(x, y, z); m.rotation.y = ry; m.renderOrder = 6; this.scene.add(m); return m; }
  boat() { this.group('boat', 0, 0, 0, () => { const N = 22, L = 4.4, g = new THREE.PlaneGeometry(1, 1, N, 10), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, v = p.getY(i) * 2, e = Math.pow(Math.sin(Math.min(Math.max(u, .015), .985) * Math.PI), .55), a = v * 1.45, w = .56 * e; p.setXYZ(i, (u - .5) * L, .30 - Math.cos(a) * .42 * (.55 + .45 * e) + Math.pow(Math.abs(u - .5) * 2, 3) * .22, Math.sin(a) * w); uv.setXY(i, u * 3, v * .6); } g.computeVertexNormals(); this.mats.hull ||= std('wood', { side: THREE.DoubleSide }, { stain: 0 }); this.put('hull', g); for (const x of [-1.2, .1, 1.3]) this.box('wood', x, .2, 0, .24, .03, x ? .92 : 1); this.box('wood', .5, .27, .2, 1.7, .03, .05, { ry: .12 }); this.box('wood', 1.4, .28, .31, .4, .02, .14, { ry: .12 }); }); return this.dyn.boat; }
}
Object.assign(Kit.prototype, PROPS);
export class Weather {
  constructor(scene, tier) { this.scene = scene; this.rain(tier); this.dust(); }
  rain(tier) {
    const old = this.rainM; if (old) { this.scene.remove(old); old.geometry.dispose(); }
    const n = TIERS[tier].rain, p = new Float32Array(n * 6), e = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = Math.random(), y = Math.random(), z = Math.random(); p.set([x, y, z, x, y, z], i * 6); e[i * 2 + 1] = 1; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('e', new THREE.BufferAttribute(e, 1));
    this.rainM = new THREE.LineSegments(g, old?.material ?? new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U }, vertexShader: `attribute float e; uniform float uTime,uWater,uFlash,uTI; uniform vec4 uRoof[6]; uniform vec3 uTP,uTD; varying float a; void main(){ vec3 S=vec3(18.,9.,18.); vec3 o=cameraPosition-S*.5; vec3 q=position*S; q.y-=uTime*(10.+position.x*3.); q.x-=uTime*.9; q=mod(q-o,S)+o; bool roof=false; for(int i=0;i<6;i++){ vec4 r=uRoof[i]; if(q.x>r.x&&q.x<r.y&&q.z>r.z&&q.z<r.w&&q.y<4.8) roof=true; } q+=e*vec3(.018,.22,0.); vec3 d=q-uTP; float l=length(d); float c=smoothstep(.80,.96,dot(d/l,uTD))*uTI/(1.+l*l*.12); float near=smoothstep(.9,3.2,distance(q,cameraPosition)); a=near*((roof||q.y<uWater)?0.:(.030+c*.34+uFlash*.22)); gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`, fragmentShader: 'varying float a; void main(){ if(a<.002) discard; gl_FragColor=vec4(vec3(.62,.72,.78),a); }' })); this.rainM.frustumCulled = false; this.rainM.renderOrder = 6; this.scene.add(this.rainM);
  }
  dust() {
    const n = 260, p = new Float32Array(n * 3).map(() => Math.random()), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U }, vertexShader: `uniform float uTime,uTI,uWater; uniform vec3 uTP,uTD; varying float a; void main(){ vec3 S=vec3(5.); vec3 o=cameraPosition-S*.5; vec3 q=position*S+vec3(sin(uTime*.13+position.y*30.),-uTime*.03,cos(uTime*.11+position.x*30.))*.4; q=mod(q-o,S)+o; vec3 d=q-uTP; float l=length(d); a=smoothstep(.84,.97,dot(d/l,uTD))*uTI/(1.+l*l*.6)*step(uWater,q.y)*smoothstep(.2,.7,l); vec4 v=viewMatrix*vec4(q,1.); gl_Position=projectionMatrix*v; gl_PointSize=min(6.,(1.+position.z*2.)*3.2/-v.z); }`, fragmentShader: 'varying float a; void main(){ float r=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(1.,.93,.78)*a*.5*smoothstep(.5,.1,r),1.); }' })); m.frustumCulled = false; m.renderOrder = 7; this.scene.add(m);
  }
}
