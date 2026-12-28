// Chapter 2: the old canal school. Classrooms in a row along x, veranda in front at +Z, bell pavilion at the west end.
// West of the bell: the old boat shed, where one boat is missing, with its own bridge back to the covered walk.
// Behind it, over a covered walk: the library (paper birds) and the canteen (raised chairs). A west bridge joins the walk to the pavilion, so it is all one loop.
import * as THREE from 'three';
import { Kit, R } from './kit.js';
export const LOW2 = -.12, HIGH2 = .40, SAG = -.36;
const TH = n => String(n).replace(/\d/g, d => '๐๑๒๓๔๕๖๗๘๙'[d]);
export const PADDLES = 5, BIRDS = 8, CHAIRS = 3;

const PI2 = Math.PI / 2;
export class School extends Kit {
  constructor(scene) { super(scene, 23); this.shell(); this.roomA(); this.roomB(); this.roomC(); this.back(); this.library(); this.canteen(); this.bell(); this.oldPier(); this.hidden(); this.outside(); for (const x of [-8.4, -7.3]) this.box('dark', x, 1.12, 5.6, .07, 1.2, .05); this.mapBoard(2, -7.85, 1.35, 5.66, 1.4); this.flush(); }
  shell() {
    this.boards('wood', -9, 9, -3, 3, 0, 'z'); this.boards('wood', -9, 4, 3, 5.6, 0, 'x'); this.boards('wood', 4, 9, 3, 5.6, SAG, 'x'); this.box('dark', 4, -.18, 4.3, .06, .36, 2.6);
    this.floor(-9, 9, -3, 3, 0); this.floor(-9, 4, 2.9, 5.6, 0); this.floor(4, 9, 3, 5.6, SAG);
    for (const x of [-9, -6, -3, 0, 3, 6, 9]) for (const z of [-3, 0, 3, 5.5]) this.cyl('dark', x, -4, z > 5 && x > 4 ? SAG : -.05, z, .11, .1);
    const G = z => 3.0 + (3.2 - Math.abs(z)) * .55, win = [[-8.6, -7.4], [-4.7, -3.5], [-2.2, -.8], [4.1, 5.4]].map(w => [...w, .95, 2.0]);
    this.wall('x', 3, -9, -3, 0, 3, [[-6.5, -5.5, -1, 2.1], win[0], win[1]]); this.wall('x', 3, -3, 3, 0, 3, [[1.2, 2.2, -1, 2.1], win[2]]); this.wall('x', 3, 3, 9, 0, 3, [[6, 7, -1, 2.1], win[3]]);
    this.wall('x', -3, -9, 9, 0, 3, [[.45, 1.45, -1, 2.1], [1.6, 2.7, 1, 2], [4.4, 5.6, 1, 2]]);
    this.wall('z', -9, -3, 3, 0, 3, [], 'paint', G); this.wall('z', 9, -3, 3, 0, 3, [[-.8, .6, 1, 2]], 'paint', G); this.wall('z', -3, -3, 3, 0, 3, [[-.5, .5, -1, 2.1]], 'paint', G); this.wall('z', 3, -3, 3, 0, 3, [[.4, 1.4, -1, 2.1]], 'paint', G);
    this.roof(-9.6, 9.6, 0, 4.9, 3.5, 2.95); this.roof(-9.6, 9.6, 0, 4.9, -3.6, 2.9); this.roof(-9.5, 9.5, 3.1, 2.98, 6.2, 2.35);
    for (const x of [-9, -6, -3, 0, 3, 6, 9]) this.box('dark', x, 2.95, 0, .13, .16, 6.2);
    for (const x of [-9, -7, -5, -2, 1, 4, 6.5, 9]) this.box('dark', x, 1.15, 5.55, .12, 2.9, .12);
    this.rail('x', 5.55, -9, -7); this.gap = this.rail('x', 5.55, -7, -5); this.gap.on = false; this.scene.userData.x = 0; this.rail('x', 5.55, -5, 4); this.rail('x', 5.55, 4, 9, SAG); this.rail('z', 9, 3, 5.6, SAG); this.rail('z', -8.98, 3, 3.95); this.rail('z', -8.98, 5.25, 5.6);
    // pier
    this.boards('wood', -7, -5, 5.6, 8, -.02, 'x'); this.floor(-7, -5, 5.5, 8, -.02); for (const x of [-7, -5]) for (const z of [6.4, 7.9]) this.cyl('dark', x, -4, .75, z, .07, .06); this.col(-7.1, -7, 5.6, 8, -1, 1.2); this.col(-5, -4.9, 5.6, 8, -1, 1.2); this.col(-7, -5, 8, 8.1, -.1, 1.2);
    // bench on the veranda: dry when it floods
    const bench = (x, z, w = 1.7) => { this.at(x, 0, z, 0, () => this.bench(w)); this.solid(x - w / 2, x + w / 2, z - .21, z + .21, 0, .555); }; bench(-1.4, 5.2); bench(-3.9, 5.2, 1.3);
    // doors
    this.leaf('staff', .98, 2.05).position.set(6.01, 0, 3.02); this.staffCol = this.col(6, 7, 2.94, 3.06, 0, 2.1); this.box('wood', 6.5, -.18, 3.2, 1.1, .05, .5); this.floor(5.95, 7.05, 3, 3.45, -.16);
    const n = this.leaf('inner', .98, 2.05); n.position.set(3, 0, 1.39); n.rotation.y = Math.PI / 2; this.innerCol = this.col(2.94, 3.06, .4, 1.4, 0, 2.1);
    const sign = (t, x) => this.canvas(256, 96, (g, w, h) => { g.fillStyle = '#2a2219'; g.fillRect(0, 0, w, h); g.fillStyle = '#cdbf96'; g.font = '700 50px Sarabun'; g.textAlign = 'center'; g.fillText(t, w / 2, 64); }, .62, x, 2.36, 3.03, 0, { tint: 0xa9a392 }); sign('ป. ๑', -6); sign('ป. ๒', 1.7); sign('ห้องพักครู', 6.5);
  }
  desk(x, z, chair) {
    this.at(x, 0, z, 0, () => this.schoolDesk(!!chair)); this.solid(x - .475, x + .475, z - .22, z + .22, 0, .58);
  }
  /** the covered walk behind the classrooms and the bridge round to the bell */
  back() {
    this.boards('wood', -14, 4, -5, -3, 0, 'x'); this.floor(-14, 4, -5.05, -2.9, 0); this.boards('wood', -14, -12.8, -3, 2.6, 0, 'z'); this.floor(-14, -12.8, -3.05, 2.75, 0); for (const x of [-13.9, -11, -8, -5, -2, 1, 3.9]) for (const z of [-4.9, -3.1]) this.cyl('dark', x, -4, -.05, z, .1, .09); for (const z of [-1, 1]) for (const x of [-13.9, -12.9]) this.cyl('dark', x, -4, -.05, z, .09, .08);
    this.rail('x', -3.04, -12.8, -9.08); this.rail('x', -4.97, -14, -12.06); this.rail('z', 3.97, -5, -3); this.rail('z', -13.96, -3.7, 2.6); this.rail('z', -12.83, -3, 2.6); for (const x of [-12.8, -10.9]) this.cyl('dark', x, 0, 2.85, -3.05, .06, .05); this.roof(-12.8, 4.3, -3.0, 2.92, -5.1, 2.72);
    this.at(-9.4, 0, -3.35, 0, () => this.bench(1.5)); this.solid(-10.15, -8.65, -3.56, -3.14, 0, .555); this.at(-3.6, 0, -3.4, .2, () => this.crate(.7, .52, .5)); this.solid(-3.97, -3.23, -3.68, -3.12, 0, .55); this.at(3.4, 0, -3.5, 0, () => this.bucket()); this.at(-6.2, 0, -3.13, 0, () => this.broom(), 1, .07); this.at(-13.5, 0, -4.7, .5, () => this.fishTrap(.8)); this.lantern('lampC', -1.6, 2.62, -4.1);
    const n = this.leaf('back', .98, 2.05); n.position.set(.47, 0, -3.04); n.rotation.y = 1.5;
  }
  hall(x0, x1, ys) { const G = z => 2.85 + (3.5 - Math.abs(z + 8.5)) * .5; this.boards('wood', x0, x1, -12, -5, 0, 'x'); this.floor(x0, x1, -12, -4.95, 0); for (const x of [x0 + .1, (x0 + x1) / 2, x1 - .1]) for (const z of [-11.9, -8.5, -5.1]) this.cyl('dark', x, -4, -.05, z, .11, .1); for (const x of [x0, (x0 + x1) / 2, x1]) this.box('dark', x, 2.82, -8.5, .13, .16, 7.1); return G; }
  library() {
    const G = this.hall(-12, -4.5); this.wall('x', -5, -12, -4.5, 0, 2.85, [[-8.9, -7.9, -1, 2.1], [-11.4, -10.2, .95, 2], [-6.7, -5.5, .95, 2]]); this.wall('x', -12, -12, -4.5, 0, 2.85, [[-9.9, -8.7, .95, 2]]); this.wall('z', -12, -12, -5, 0, 2.85, [[-9.2, -7.8, .95, 2]], 'paint', G); this.wall('z', -4.5, -12, -5, 0, 2.85, [[-9, -8, -1, 2.1]], 'paint', G); this.roof(-12.6, -4.5, -8.5, 4.62, -12.7, 2.7); this.roof(-12.6, -4.5, -8.5, 4.62, -4.35, 2.72);
    this.canvas(256, 96, (g, w, h) => { g.fillStyle = '#2a2219'; g.fillRect(0, 0, w, h); g.fillStyle = '#cdbf96'; g.font = '700 46px Sarabun'; g.textAlign = 'center'; g.fillText('ห้องสมุด', w / 2, 64); }, .62, -8.4, 2.34, -4.90, 0, { tint: 0xa9a392 });
    // three double rows of shelves
    for (const x of [-10.2, -8.3, -6.3]) { for (const z of [-11.2, -10.1, -9.0]) for (const s of x === -8.3 ? [-1, 1] : [x < -8 ? 1 : -1]) this.at(x + s * .145, 0, z - (x === -6.3 ? .35 : 0), s * Math.PI / 2, () => this.shelf(1.08, 1.86, 5)); const d = x === -8.3 ? .29 : .15, k = x === -6.3 ? .35 : 0; this.col(x - (x < -8.2 && x > -9 ? d : x < -9 ? 0 : d * 2), x + (x < -8.2 && x > -9 ? d : x < -9 ? d * 2 : 0), -11.75 - k + (k ? .1 : 0), -8.45 - k, 0, 1.9); }
    this.at(-11.2, 0, -6.4, 0, () => this.table(1.1, .58, .9, 'wood', false)); this.solid(-11.75, -10.65, -6.85, -5.95, 0, .58); this.at(-11.4, .58, -6.55, .3, () => this.typewriter()); this.at(-10.9, .58, -6.2, 0, () => this.globe()); this.at(-10.3, 0, -6.4, -1.5, () => this.chair()); this.at(-6.1, 0, -6.3, 0, () => this.table(1.5, .58, .8, 'wood', false)); this.solid(-6.85, -5.35, -6.7, -5.9, 0, .58); this.at(-6.4, .58, -6.4, .5, () => this.books(5, .16)); this.at(-5.7, .58, -6.1, 1.5, () => { this.cbox('blue', 0, .015, 0, .15, .03, .21); this.cbox('red', .02, .046, 0, .15, .03, .21, { ry: .3 }); }); this.at(-6.1, 0, -5.55, Math.PI, () => this.chair()); this.at(-4.75, 0, -11.2, -Math.PI / 2, () => this.wardrobe()); this.col(-5.05, -4.5, -11.8, -10.6, 0, 1.92); for (const [x, z, a] of [[-9.3, -7.4, .4], [-7.4, -9.9, 1.2], [-9.2, -10.4, 2]]) this.at(x, 0, z, a, () => this.cbox(a > 1 ? 'blue' : 'red', 0, .015, 0, .15, .03, .21)); this.lantern('lampD', -7.3, 2.6, -7.3);
    // paper birds on threads
    const B = [[-11.3, -9.0], [-9.3, -8.0], [-9.2, -10.6], [-7.3, -8.2], [-7.4, -10.8], [-5.4, -9.6], [-8.2, -6.6], [-5.6, -7.4]]; B.forEach(([x, z], i) => { const y = 1.98 + (i % 3) * .10; this.cyl('paper', x, y, 2.95, z, .0022, .0022, 4); const g = new THREE.BufferGeometry(), a = i * 1.3, c = Math.cos(a) * 1.25, s = Math.sin(a) * 1.25, T = [[0, 0, .13], [0, -.045, -.05], [.16, .07, -.02], [0, 0, .13], [-.16, .07, -.02], [0, -.045, -.05], [0, -.02, -.03], [0, .06, -.15], [0, -.05, .02]]; g.setAttribute('position', new THREE.Float32BufferAttribute(T.flatMap(([u, v, w]) => [x + u * c + w * s, y + v * 1.25, z - u * s + w * c]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(18).fill(0), 2)); g.computeVertexNormals(); this.put('paper', g); });
  }
  canteen() {
    const G = this.hall(-4.5, 4); this.wall('x', -5, -4.5, 4, 0, 2.85, [[-1.2, .2, -1, 2.1], [1.4, 3.2, 1.0, 2.05], [-3.9, -2.4, .95, 2]]); this.wall('x', -12, -4.5, 4, 0, 2.85, [[-1.4, .4, .95, 2]]); this.wall('z', 4, -12, -5, 0, 2.85, [[-9.4, -7.8, .95, 2]], 'paint', G); this.roof(-4.5, 4.6, -8.5, 4.62, -12.7, 2.7); this.roof(-4.5, 4.6, -8.5, 4.62, -4.35, 2.72);
    this.canvas(256, 96, (g, w, h) => { g.fillStyle = '#2a2219'; g.fillRect(0, 0, w, h); g.fillStyle = '#cdbf96'; g.font = '700 46px Sarabun'; g.textAlign = 'center'; g.fillText('โรงอาหาร', w / 2, 64); }, .62, -.5, 2.34, -4.90, 0, { tint: 0xa9a392 });
    for (const [x, z] of [[-2.3, -7.4], [-2.3, -9.7], [1.5, -7.4]]) { this.at(x, 0, z, 0, () => this.table(2.2, .58, .62, 'wood', false)); this.solid(x - 1.1, x + 1.1, z - .31, z + .31, 0, .58); for (const s of [-1, 1]) if (z !== -9.7 || s > 0) { this.at(x + s * .06, 0, z + s * .66, s * .03, () => this.bench(1.9), .74); this.col(x - .72, x + .72, z + s * .66 - .13, z + s * .66 + .13, 0, .40); } }
    for (const [x, z, a] of [[-2.9, -7.4, .1], [1.9, -7.4, 3], [-1.8, -9.7, 1.6]]) this.at(x, 1.015, z, a, () => this.chair(), 1, Math.PI);
    for (const [x, z, f] of [[-1.7, -7.35, () => this.bowl()], [-1.95, -7.5, () => this.plate()], [1.0, -7.3, () => this.bowl()], [.7, -7.5, () => this.mug()], [-2.8, -9.65, () => this.plate()], [1.3, -7.5, () => this.bottleG()]]) this.at(x, .58, z, x, f);
    // the kitchen end
    this.cbox('wood', 2.6, .80, -11.55, 2.6, .05, .7); this.cbox('wood', 2.6, .40, -11.26, 2.6, .76, .03); this.col(1.3, 3.95, -11.95, -11.2, 0, .85); this.at(1.9, .825, -11.55, 0, () => { this.stove(); this.at(0, .27, 0, 0, () => this.wok()); }); this.at(2.6, .825, -11.6, 1, () => { this.stove(); this.at(0, .28, 0, 0, () => this.pot(.18, .2)); }); this.at(3.3, .825, -11.5, .4, () => this.kettle()); this.at(3.7, .825, -11.6, 0, () => this.basket(.14, .16)); this.jar(3.5, 0, -10.2, .95, true); this.jar(3.45, 0, -9.3, .8, true); this.at(-3.4, 0, -11.8, 0, () => this.shelf(1.3, 1.5, 4, 0)); this.col(-4.1, -2.7, -11.95, -11.6, 0, 1.5); for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) this.at(-3.86 + i * .3, .07 + r * .355, -11.8, i, () => (r + i) % 3 ? this.bowl(.08) : this.plate(.11)); this.at(.9, 0, -11.6, .2, () => this.crate(.6, .5, .5)); this.col(.6, 1.2, -11.9, -11.3, 0, .55); this.lantern('lampE', -.4, 2.6, -8.6);
  }
  roomA() {
    [[-7.7, -1.9], [-6.2, -1.9], [-4.6, -1.9], [-7.7, -.55], [-6.2, -.55], [-4.6, -.55]].forEach((d, i) => this.desk(...d));
    // hats on a rail
    this.box('dark', -6, 1.72, -2.94, 5.4, .09, .04); for (let i = 0; i < 11; i++) { const x = -8.4 + i * .48; this.cyl('dark', x, 1.68, 1.76, -2.88, .011, .011, 6, { rx: 1.2 }); if ([0, 3, 4, 7, 9].includes(i)) this.at(x, 1.58, -2.86, 0, () => this.hatNgob(), .9, 1.35); }
    const chalk = (draw, W, x, y, z, ry) => { this.canvas(1024, 512, (g, w, h) => { g.fillStyle = '#16201b'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(200,210,195,.05)'; for (let i = 0; i < 30; i++) g.fillRect(R(0, w), R(0, h), R(60, 260), R(6, 26)); g.fillStyle = g.strokeStyle = 'rgba(222,224,205,.86)'; draw(g, w, h); }, W, x, y, z, ry, { tint: 0xc9c9b8 }); };
    // the roll on the board: eleven ticks, one empty
    chalk((g, w) => { g.font = '700 46px Charm'; g.textAlign = 'center'; g.fillText('รายชื่อนักเรียน ป.๑', w / 2, 62); g.textAlign = 'left'; g.font = '700 40px Charm'; const N = ['จัน', 'บัว', 'ทอง', 'แก้ว', 'มะลิ', 'สิน', 'อิ่ม', 'ปาน', 'ดำ', 'นิ่ม', 'ชด', 'เข้ม']; N.forEach((n, i) => { const x = 90 + (i / 4 | 0) * 310, y = 160 + (i % 4) * 86; g.fillText(`${TH(i + 1)}  ${n}`, x, y); g.lineWidth = 5; g.beginPath(); if (i < 11) { g.moveTo(x + 190, y - 18); g.lineTo(x + 204, y - 2); g.lineTo(x + 232, y - 38); } else g.ellipse(x + 90, y - 12, 118, 40, -.05, 0, 6.6); g.stroke(); }); }, 2.6, -8.95, 1.55, .3, Math.PI / 2);
    this.box('dark', -8.95, .86, .3, .05, .06, 2.7); this.chalk = chalk;
    this.canvas(360, 480, (g, w, h) => { g.fillStyle = '#a99c78'; g.fillRect(0, 0, w, h); g.fillStyle = '#2b2218'; g.textAlign = 'center'; g.font = '700 38px Sarabun'; g.fillText('ระเบียบการตีระฆัง', w / 2, 66); g.font = '400 32px Sarabun'; ['เข้าเรียน  ๓', 'พักเที่ยง  ๕', 'เลิกเรียน  ๔', 'น้ำมา  ๗'].forEach((t, i) => g.fillText(t, w / 2, 150 + i * 62)); }, .42, -7.0, 1.5, 2.965, Math.PI, { tint: 0xa39c88 });
    this.group('kids', -6, 0, -2.62, () => { for (let i = 0; i < 11; i++) this.kid(-2.4 + i * .48, 0, (i % 2) * .16, .96 + ((i * 37) % 9) * .012); }).rotation.y = Math.PI; this.dyn.kids.visible = false;
  }
  roomB() {
    for (const [x, z] of [[-1.9, -1.8], [-.4, -1.8], [-1.9, -.5], [-.4, -.5]]) this.desk(x, z);
    this.chalk((g, w) => { g.font = '700 52px Charm'; g.textAlign = 'center'; g.fillText('เลขตู้เก็บของ ใครลืมให้ไปนับเอาเอง', w / 2, 84); g.font = '700 48px Charm'; ['ตัวแรก   ไม้พายบนราว ท่าเรือเก่า', 'ตัวกลาง   นกกระดาษ ห้องสมุด', 'ตัวท้าย   เก้าอี้ที่ยกขึ้นโต๊ะ โรงอาหาร'].forEach((t, i) => g.fillText(t, w / 2, 210 + i * 100)); }, 2.5, -1.0, 1.6, -2.955, 0);
    // tool cabinet
    this.box('wood', -2.72, .95, 1.75, .46, 1.9, .03); this.box('wood', -2.72, .95, 2.75, .46, 1.9, .03); for (const y of [.06, .9, 1.88]) this.box('wood', -2.72, y, 2.25, .46, .03, 1); this.box('dark', -2.94, .95, 2.25, .02, 1.9, 1); this.col(-2.96, -2.46, 1.72, 2.78, 0, 1.92);
    this.group('cab', -2.48, .05, 1.76, () => { for (let i = 0; i < 6; i++) this.box('dark', .012, .92, .082 + i * .162, .028, 1.82, .157); for (const y of [.25, 1.6]) this.box('wood', .03, y, .49, .02, .09, .95); }); this.group('pad', -2.43, 1.05, 2.6, () => this.box('iron', 0, 0, 0, .05, .11, .15));
    this.group('striker', -2.7, 1.0, 2.25, () => { this.rod('wood', [0, 0, -.22], [0, 0, .17], .015, .018, 10); this.lathe('iron', [[0, -.075], [.034, -.075], [.040, -.06], [.040, .06], [.034, .075], [0, .075]], 0, 0, .20, 18); });
    this.canvas(420, 300, (g, w, h) => { g.fillStyle = '#8d8468'; g.fillRect(0, 0, w, h); g.fillStyle = '#334'; g.beginPath(); g.moveTo(0, 200); for (let x = 0; x <= w; x += 10) g.lineTo(x, 200 + Math.sin(x * .05) * 8); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.strokeStyle = '#2a1a12'; g.lineWidth = 5; g.strokeRect(150, 110, 120, 70); g.beginPath(); g.moveTo(140, 110); g.lineTo(210, 60); g.lineTo(280, 110); g.stroke(); g.beginPath(); g.arc(205, 232, 13, 0, 7); g.moveTo(205, 245); g.lineTo(205, 285); g.moveTo(180, 215); g.lineTo(205, 256); g.lineTo(230, 215); g.stroke(); }, .5, 2.965, 1.5, -1.3, -Math.PI / 2, { tint: 0x9a947f });
  }
  roomC() {
    this.at(7.6, 0, -1.9, 0, () => this.table(1.5, .76, .7)); this.at(7.5, 0, -1.2, Math.PI + .3, () => this.chair()); this.at(7.05, .76, -2.02, .2, () => this.typewriter(), .9); this.at(6.98, .76, -1.7, 0, () => this.mug()); this.at(5.6, 1.9, -2.96, 0, () => this.clock()); this.col(6.85, 8.35, -2.27, -1.53, 0, .78);
    this.canvas(420, 300, (g, w, h) => { g.fillStyle = '#a89b78'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(30,30,60,.75)'; for (let c = 0; c < 2; c++) for (let i = 0; i < 10; i++) { g.beginPath(); let x = 22 + c * w / 2, y = 36 + i * 24; g.moveTo(x, y); while (x < (c + 1) * w / 2 - 24) { x += 5; g.lineTo(x, y + Math.sin(x * i + c) * 5); } g.stroke(); } }, .44, 7.5, .768, -1.85, 0, { rx: -Math.PI / 2, rz: -.1 });
    for (const z of [.5, 1.32]) this.at(8.80, 0, z, -Math.PI / 2, () => this.shelf(.8, 1.9, 5)); this.col(8.62, 9, .1, 1.74, 0, 1.9); this.at(3.35, 0, 2.55, 0, () => this.locker(1)); this.col(3.14, 3.56, 2.3, 2.8, 0, 1.86); this.at(8.6, 0, 2.6, .4, () => this.basket());
    this.at(4.2, 0, -2.5, 0, () => this.bench(1.66)); this.solid(3.35, 5.05, -2.75, -2.25, 0, .555);
    this.cyl('paper', 8.1, .76, .86, -1.95, .025, .022, 10); this.bulb(8.1, .885, -1.95, 9, 4.4, 1.2, .012).scale.y = 2;
    this.box('dark', 6.2, 1.5, -2.95, .9, .12, .04); this.group('gkey', 6.35, 1.42, -2.9, () => { const t = new THREE.TorusGeometry(.03, .007, 6, 14); t.translate(0, 0, 0); this.put('iron', t); this.rod('iron', [0, -.03, 0], [0, -.15, 0], .006, .006, 10); this.cbox('iron', .017, -.135, 0, .03, .014, .006, { c: .002 }); this.cbox('iron', .014, -.112, 0, .024, .010, .006, { c: .002 }); this.box('paper', .03, -.02, .012, .05, .08, .003, { rz: .3 }); });
    // class photograph: twelve pupils, the last one's face rubbed away
    this.canvas(600, 420, (g, w, h) => { g.fillStyle = '#7d7562'; g.fillRect(0, 0, w, h); g.fillStyle = '#5b5444'; g.fillRect(24, 24, w - 48, h - 48); g.filter = 'blur(1.5px)'; for (let i = 0; i < 12; i++) { const x = 90 + (i % 6) * 84, y = 190 + (i / 6 | 0) * 105; g.fillStyle = '#c8c0a8'; g.fillRect(x - 24, y + 24, 48, 60); g.fillStyle = '#a3987f'; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill(); g.fillStyle = '#1b1712'; g.beginPath(); g.arc(x, y - 6, 21, 3.14, 6.28); g.fill(); } g.fillStyle = '#b5ab93'; g.fillRect(w / 2 - 28, 92, 56, 80); g.beginPath(); g.arc(w / 2, 70, 22, 0, 7); g.fill(); g.filter = 'none'; g.strokeStyle = 'rgba(235,225,200,.9)'; g.lineWidth = 7; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(488 + i * 5, 268 + (i * 13) % 20); g.lineTo(530 - i * 3, 322 - (i * 17) % 24); g.stroke(); } }, .8, 7.7, 1.62, -2.96, 0, { tint: 0x9d968a }); this.box('dark', 7.7, 1.62, -2.975, .86, .62, .02);
  }
  bell() {
    this.boards('wood', -11.5, -9, 4, 5.2, -.02, 'z'); this.floor(-11.6, -8.9, 4, 5.2, -.02); this.rail('x', 3.97, -11.5, -9); this.rail('x', 5.23, -11.5, -9);
    this.boards('wood', -15, -11.5, 2.6, 6.6, 0, 'x'); this.floor(-15, -11.5, 2.6, 6.6, 0); for (const x of [-14.9, -11.6]) for (const z of [2.7, 6.5]) { this.box('dark', x, 1.2, z, .14, 2.8, .14); this.cyl('dark', x, -4, 0, z, .12, .11); this.col(x - .07, x + .07, z - .07, z + .07, 0, 3); }
    this.rail('x', 2.65, -15, -14); this.rail('x', 2.65, -12.8, -11.5); this.rail('x', 6.55, -15, -11.5); this.rail('z', -14.95, 2.6, 4); this.rail('z', -14.95, 5.2, 6.6); this.rail('z', -11.55, 2.6, 4); this.rail('z', -11.55, 5.2, 6.6);
    this.roof(-15.4, -11.1, 4.6, 3.5, 7.0, 2.5); this.roof(-15.4, -11.1, 4.6, 3.5, 2.2, 2.5); this.box('dark', -13.25, 2.7, 4.6, 3.6, .14, .14);
    this.group('bell', -13.25, 2.62, 4.6, () => { for (const x of [-.25, .25]) this.cyl('iron', x, -.75, 0, 0, .008); this.box('rust', 0, -.86, 0, .95, .05, .15); this.box('rust', 0, -.93, 0, .95, .12, .03); this.box('rust', 0, -1.0, 0, .95, .04, .09); });
    this.at(-13.25, 0, 6.2, 0, () => this.bench(2.36)); this.solid(-14.45, -12.05, 5.97, 6.43, 0, .555); this.lantern('lampB', -12.4, 2.6, 3.4);
  }
  /** the shed on the old pier, x -21.6..-17, z 1.8..8: a floor round a slip, and nothing in the slip */
  oldPier() {
    this.boards('wood', -17, -15, 4, 5.2, 0, 'x'); this.floor(-17.05, -14.95, 4, 5.2, 0); this.rail('x', 3.97, -17, -15); this.rail('x', 5.23, -17, -15); for (const z of [4.1, 5.1]) this.cyl('dark', -16, -4, -.04, z, .09, .08);
    this.slip = [-20.4, -18.6, 4.6, 8.05]; this.boards('wood', -21.6, -17, 1.8, 8, 0, 'x', [[...this.slip, .05]]); for (const r of [[-21.6, -17, 1.8, 4.6], [-21.6, -20.4, 4.6, 8], [-18.6, -17, 4.6, 8]]) this.floor(...r, 0); this.col(-20.38, -18.62, 4.64, 8.2, -1, .9);
    for (const x of [-21.5, -20.4, -18.6, -17.1]) for (const z of [1.9, 4.6, 7.9]) this.cyl('dark', x, -4, -.04, z, .10, .09); for (const z of [2.6, 3.6]) this.box('dark', -19.3, -.1, z, 4.6, .13, .07);
    const G = x => 2.5 + (2.4 - Math.abs(x + 19.3)) * .55; this.wall('x', 1.8, -21.6, -17, 0, 2.5, [[-18.6, -17.5, -1, 2.1]], 'wood', G); this.wall('z', -21.6, 1.8, 8, 0, 2.5, [[3.6, 4.8, .95, 1.9]], 'wood'); this.wall('z', -17, 1.8, 8, 0, 2.5, [[4.05, 5.15, -1, 2.1]], 'wood');
    for (const x of [-21.6, -17]) for (const z of [1.8, 8]) this.box('dark', x, 1.25, z, .14, 2.6, .14); this.rail('x', 7.95, -21.5, -20.4); this.rail('x', 7.95, -18.6, -17.1); this.rail('z', -20.4, 6.3, 7.9); 
    this.gable(-22.05, -16.55, -19.3, 3.86, 2.42, 1.4, 8.5); for (const z of [1.8, 4.9, 8]) this.box('dark', -19.3, 2.5, z, 4.7, .13, .1); this.lantern('lampF', -19.3, 2.5, 3.2);
    // five paddles on the rail: the first figure of the lock
    for (const y of [.62, 1.62]) this.box('dark', -19.9, y, 1.90, 2.3, .07, .06); for (let i = 0; i < 5; i++) this.at(-20.85 + i * .46, .004, 1.99, 0, () => this.paddle(), 1, -.05, (i % 2 ? .03 : -.03));
    // the post where the boat was tied: the rope has snapped
    this.cyl('dark', -18.52, -4, .95, 5.0, .085, .08, 10); this.col(-18.62, -18.42, 4.9, 5.1, 0, 1); for (let i = 0; i < 4; i++) this.tor('straw', -18.52, .62 + i * .035, 5.0, .094, .018, { rx: PI2 + .05 }); { let q = [-18.61, .66, 5.0]; for (let i = 1; i <= 9; i++) { const t = i / 9, P = [-18.61 - .30 * Math.sin(t * 1.5), .66 - .95 * t * t - .02, 5 + .10 * t]; this.rod('straw', q, P, .017, .017 + (i > 8 ? .010 : 0), 6); q = P; } for (let i = 0; i < 7; i++) this.rod('straw', q, [q[0] + R(-.05, .03), q[1] - R(.05, .11), q[2] + R(-.05, .05)], .005, .002, 4); }
    this.at(-20.95, 0, 6.2, 1.57, () => this.tarp(1.9, .95, .20)); this.at(-21.25, 0, 2.5, .2, () => this.crate(.7, .5, .5)); this.solid(-21.55, -20.9, 2.2, 2.8, 0, .5); this.at(-17.45, 0, 7.2, -.4, () => this.crate(.8, .52, .6)); this.solid(-17.9, -17.05, 6.85, 7.55, 0, .52); this.at(-17.35, .52, 7.2, 1, () => this.satchel()); this.at(-21.45, 1.75, 6.6, Math.PI / 2, () => this.net(1.5, 1.2)); this.at(-21.3, 0, 7.4, .4, () => this.bucket()); this.at(-17.10, 1.3, 6.1, -Math.PI / 2, () => this.at(0, -.36, 0, 0, () => this.lifebuoy()));
    this.canvas(420, 300, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = g.fillStyle = 'rgba(226,222,200,.8)'; g.font = '700 40px Charm'; g.fillText('ที่ซ่อนของเข้ม', 60, 70); g.fillText('ห้ามบอกใคร', 90, 130); g.lineWidth = 5; g.beginPath(); g.moveTo(80, 200); g.quadraticCurveTo(200, 290, 330, 200); g.moveTo(80, 200); g.lineTo(330, 200); g.stroke(); }, .62, -20.9, .95, 1.86, 0, { alpha: true });
    // the bridge home, along the back
    this.boards('wood', -18.65, -17.45, -5, 1.8, 0, 'z'); this.floor(-18.65, -17.45, -5, 1.95, 0); this.boards('wood', -17.45, -14, -5, -3.8, 0, 'x'); this.floor(-17.5, -13.95, -5, -3.75, 0); this.rail('z', -18.62, -5, 1.75); this.rail('z', -17.48, -3.8, 1.75); this.rail('x', -4.97, -18.65, -14); this.rail('x', -3.78, -17.45, -14); for (const [x, z] of [[-18.55, -4.9], [-17.5, -4.9], [-18.55, -2], [-17.55, -2], [-15.7, -4.9], [-15.7, -3.9]]) this.cyl('dark', x, -4, -.04, z, .09, .08);
    // the counting tree: whoever was "it" leaned here
    this.at(-16.45, 0, -3.05, 0, () => this.deadTree(6.2)); this.canvas(300, 520, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(224,220,198,.78)'; for (const [x, y] of [[92, 150], [212, 142]]) { g.beginPath(); g.ellipse(x, y + 34, 24, 28, 0, 0, 7); g.fill(); for (let i = 0; i < 5; i++) { const a = -2.4 + i * .42 + (x > 150 ? .0 : -.05); g.lineWidth = 11; g.lineCap = 'round'; g.strokeStyle = 'rgba(224,220,198,.78)'; g.beginPath(); g.moveTo(x + Math.cos(a) * 24, y + 30 + Math.sin(a) * 26); g.lineTo(x + Math.cos(a) * 52, y + 30 + Math.sin(a) * 58); g.stroke(); } } g.font = '700 40px Charm'; g.textAlign = 'center'; g.fillText('นับ ๑ ถึง ๑๐', w / 2, 290); g.lineWidth = 5; for (let i = 0; i < 11; i++) { const x = 60 + (i % 6) * 34, y = 330 + (i / 6 | 0) * 66; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y + 46); g.stroke(); } }, .40, -16.45, 1.02, -3.385, Math.PI, { alpha: true });
  }
  /** a roof whose ridge runs along z, at x=m */
  gable(x0, x1, m, top, low, z0, z1) { const keep = this.parts; this.parts = {}; this.roof(z0, z1, 0, top, m - x0, low); this.roof(z0, z1, 0, top, x0 - m, low); const M = new THREE.Matrix4().makeRotationY(-Math.PI / 2).setPosition(m, 0, 0); for (const [k, gs] of Object.entries(this.parts)) for (const g of gs) (keep[k] ||= []).push(g.applyMatrix4(M)); this.parts = keep; }
  /** the ones who hid well, still where they hid; and eleven pairs of shoes under the bell */
  hidden() {
    for (let i = 0; i < 11; i++) this.at(-14.42 + i * .205 + (i > 6 ? .2 : 0), 0, 5.70, Math.PI, () => this.shoes(.92));
    this.group('hideA', -11.5, 0, -11.45, () => this.kid(0, 0, 0, .98, .75, ['crouch', { u: .5, arms: 'mouth', nod: .1 }], 'girl')); this.group('hideB', -4.12, 0, -11.05, () => this.kid(0, 0, 0, .94, 1.0, ['crouch', { u: .2, arms: 'mouth', nod: .25 }], 'boy')); this.group('hideC', -16.45, 0, -4.02, () => this.kid(0, 0, 0, 1, 0, ['idle', { u: .3, arms: 'eyes', nod: .35 }], 'girl'));
    for (const n of ['hideA', 'hideB', 'hideC']) this.dyn[n].visible = false;
    // that night: the eleven under the bell, and the boat as it lay. Only the films use them
    this.group('crowd', 0, 0, 0, () => { for (let i = 0; i < 11; i++) { const r = i / 4 | 0; this.kid(-14.25 + (i % 4) * .62 + (r % 2) * .22, 0, 4.62 + r * .44, .93 + ((i * 37) % 9) * .014, Math.PI + ((i * 5) % 7 - 3) * .09); } }); this.dyn.crowd.visible = false;
    this.group('oldboat', -19.5, 0, 6.6, () => { this.at(0, 0, 0, Math.PI / 2, () => { this.hull(); this.at(.75, .23, 0, 0, () => this.tarp(2.2, 1.25, .34)); }, .86); }); this.dyn.oldboat.visible = false;
  }
  outside() {
    this.lantern('lampA', -4.2, 2.62, 4.4); this.boat();
    const g = new THREE.PlaneGeometry(60, 40, 40, 30); g.rotateX(-Math.PI / 2); g.translate(0, -2.4, 0); this.put('mud', g);
    this.cyl('iron', 4, -3, 7.5, 11, .05, .035); this.box('cloth', 4.35, 6.4, 11, .7, .5, .01, { rz: -.3 }); // flagpole in the drowned yard
    for (const x of [-1.6, .4]) this.cyl('dark', x, -3, 1.5, 12, .06); this.box('dark', -.6, 1.5, 12, 2.2, .08, .08); for (const x of [-.9, -.3]) this.cyl('iron', x, -.05, 1.5, 12, .006); this.box('wood', -.6, -.06, 12, .7, .04, .22);
    for (const [x, z, h, k] of [[-24.5, -2, 8, 1.2], [-17, 12.5, 7, 1.1], [-16.5, -9, 7, 1], [-6, -14.5, 8, 1.2], [6.2, -9, 7, 1.1], [12, -5, 8, 1.2], [13, 7, 7, 1.1], [18, 2, 9, 1.3], [-22, 18, 9, 1.4], [-8, 23, 8, 1.4], [6, 24, 9, 1.4], [18, 19, 8, 1.4]]) this.palm(x, z, h, k);
    this.box('mud', 0, -2.3, 28, 90, 3.6, 7, { s: 4 }); this.box('mud', 0, -2.4, -19, 90, 3.6, 8, { s: 4 }); this.box('mud', -29, -2.3, 5, 8, 3.4, 46, { s: 4 }); this.box('mud', 27, -2.3, 5, 8, 3.4, 46, { s: 4 });
    this.group('kids2', -1, 0, 4.5, () => { for (let i = 0; i < 11; i++) this.kid(-4.2 + i * .82, 0, (i % 3) * .14, .96 + ((i * 37) % 9) * .012); }); this.dyn.kids2.visible = false;
  }
}
