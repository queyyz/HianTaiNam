// Chapter 2: the old canal school. Classrooms in a row along x, veranda in front at +Z, bell pavilion at the west end.
import * as THREE from 'three';
import { Kit, R } from './kit.js';
export const LOW2 = -.12, HIGH2 = .40, SAG = -.36;
const TH = n => String(n).replace(/\d/g, d => '๐๑๒๓๔๕๖๗๘๙'[d]);
export const HATS = 5, BIRDS = 8, CHAIRS = 3;

export class School extends Kit {
  constructor(scene) { super(scene, 23); this.shell(); this.roomA(); this.roomB(); this.roomC(); this.bell(); this.outside(); this.flush(); }
  shell() {
    this.boards('wood', -9, 9, -3, 3, 0, 'z'); this.boards('wood', -9, 4, 3, 5.6, 0, 'x'); this.boards('wood', 4, 9, 3, 5.6, SAG, 'x'); this.box('dark', 4, -.18, 4.3, .06, .36, 2.6);
    this.floor(-9, 9, -3, 3, 0); this.floor(-9, 4, 2.9, 5.6, 0); this.floor(4, 9, 3, 5.6, SAG);
    for (const x of [-9, -6, -3, 0, 3, 6, 9]) for (const z of [-3, 0, 3, 5.5]) this.cyl('dark', x, -4, z > 5 && x > 4 ? SAG : -.05, z, .11, .1);
    const G = z => 3.0 + (3.2 - Math.abs(z)) * .55, win = [[-8.6, -7.4], [-4.7, -3.5], [-2.2, -.8], [4.1, 5.4]].map(w => [...w, .95, 2.0]);
    this.wall('x', 3, -9, -3, 0, 3, [[-6.5, -5.5, -1, 2.1], win[0], win[1]]); this.wall('x', 3, -3, 3, 0, 3, [[1.2, 2.2, -1, 2.1], win[2]]); this.wall('x', 3, 3, 9, 0, 3, [[6, 7, -1, 2.1], win[3]]);
    this.wall('x', -3, -9, 9, 0, 3, [[1.6, 2.7, 1, 2], [4.4, 5.6, 1, 2]]);
    this.wall('z', -9, -3, 3, 0, 3, [], 'paint', G); this.wall('z', 9, -3, 3, 0, 3, [[-.8, .6, 1, 2]], 'paint', G); this.wall('z', -3, -3, 3, 0, 3, [[-.5, .5, -1, 2.1]], 'paint', G); this.wall('z', 3, -3, 3, 0, 3, [[.4, 1.4, -1, 2.1]], 'paint', G);
    this.roof(-9.6, 9.6, 0, 4.9, 3.5, 2.95); this.roof(-9.6, 9.6, 0, 4.9, -3.6, 2.9); this.roof(-9.5, 9.5, 3.1, 2.98, 6.2, 2.35);
    for (const x of [-9, -6, -3, 0, 3, 6, 9]) this.box('dark', x, 2.95, 0, .13, .16, 6.2);
    for (const x of [-9, -7, -5, -2, 1, 4, 6.5, 9]) this.box('dark', x, 1.15, 5.55, .12, 2.9, .12);
    this.rail('x', 5.55, -9, -7); this.gap = this.rail('x', 5.55, -7, -5); this.gap.on = false; this.scene.userData.x = 0; this.rail('x', 5.55, -5, 4); this.rail('x', 5.55, 4, 9, SAG); this.rail('z', 9, 3, 5.6, SAG); this.rail('z', -8.98, 3, 3.95); this.rail('z', -8.98, 5.25, 5.6);
    // pier
    this.boards('wood', -7, -5, 5.6, 8, -.02, 'x'); this.floor(-7, -5, 5.5, 8, -.02); for (const x of [-7, -5]) for (const z of [6.4, 7.9]) this.cyl('dark', x, -4, .75, z, .07, .06); this.col(-7.1, -7, 5.6, 8, -1, 1.2); this.col(-5, -4.9, 5.6, 8, -1, 1.2); this.col(-7, -5, 8, 8.1, -.1, 1.2);
    // bench on the veranda: dry when it floods
    const bench = (x, z, w = 1.7) => { this.box('wood', x, .53, z, w, .05, .42); for (const s of [-1, 1]) this.box('dark', x + s * (w / 2 - .12), .26, z, .07, .5, .36); this.solid(x - w / 2, x + w / 2, z - .21, z + .21, 0, .555); }; bench(-1.4, 5.2); bench(-3.9, 5.2, 1.3);
    // doors
    this.leaf('staff', .98, 2.05).position.set(6.01, 0, 3.02); this.staffCol = this.col(6, 7, 2.94, 3.06, 0, 2.1); this.box('wood', 6.5, -.18, 3.2, 1.1, .05, .5); this.floor(5.95, 7.05, 3, 3.45, -.16);
    const n = this.leaf('inner', .98, 2.05); n.position.set(3, 0, 1.39); n.rotation.y = Math.PI / 2; this.innerCol = this.col(2.94, 3.06, .4, 1.4, 0, 2.1);
    const sign = (t, x) => this.canvas(256, 96, (g, w, h) => { g.fillStyle = '#2a2219'; g.fillRect(0, 0, w, h); g.fillStyle = '#cdbf96'; g.font = '700 50px Sarabun'; g.textAlign = 'center'; g.fillText(t, w / 2, 64); }, .62, x, 2.36, 3.03, 0, { tint: 0xa9a392 }); sign('ป. ๑', -6); sign('ป. ๒', 1.7); sign('ห้องพักครู', 6.5);
  }
  desk(x, z, chair) {
    this.box('wood', x, .56, z, .95, .035, .44); this.box('dark', x, .47, z + .18, .86, .14, .02); for (const s of [-1, 1]) for (const k of [-1, 1]) this.box('dark', x + s * .41, .27, z + k * .17, .045, .55, .045); this.solid(x - .475, x + .475, z - .22, z + .22, 0, .58);
    const c = (y, f) => { this.box('wood', x, y, z + .02, .38, .03, .34); for (const s of [-1, 1]) for (const k of [-1, 1]) this.box('dark', x + s * .16, y + f * .2, z + .02 + k * .14, .032, .4, .032); }; if (chair) { c(.60, 1); this.box('wood', x, .74, z - .16, .38, .24, .025); }
  }
  roomA() {
    [[-7.7, -1.9], [-6.2, -1.9], [-4.6, -1.9], [-7.7, -.55], [-6.2, -.55], [-4.6, -.55]].forEach((d, i) => this.desk(...d, [1, 3, 5].includes(i)));
    // hats on a rail
    this.box('dark', -6, 1.72, -2.94, 5.4, .09, .04); for (let i = 0; i < 11; i++) { const x = -8.4 + i * .48; this.cyl('dark', x, 1.68, 1.76, -2.88, .011, .011, 6, { rx: 1.2 }); if ([0, 3, 4, 7, 9].includes(i)) { this.cyl('paper', x, 1.60, 1.63, -2.82, .17, .17, 18, { rx: 1.35 }); this.cyl('paper', x, 1.58, 1.68, -2.80, .10, .085, 14, { rx: 1.35 }); this.cyl('shade', x, 1.60, 1.635, -2.795, .104, .102, 14, { rx: 1.35 }); } }
    // paper birds on threads
    const B = [[-8.1, 1.4], [-7.2, .6], [-6.7, 1.9], [-5.9, .9], [-5.2, 1.7], [-4.6, .7], [-4.0, 1.5], [-7.7, 2.2]]; B.forEach(([x, z], i) => { const y = 2.02 + (i % 3) * .12; this.cyl('paper', x, y, 2.95, z, .0022, .0022, 4); const g = new THREE.BufferGeometry(), a = i * 1.3, c = Math.cos(a), s = Math.sin(a), T = [[0, 0, .13], [0, -.045, -.05], [.16, .07, -.02], [0, 0, .13], [-.16, .07, -.02], [0, -.045, -.05], [0, -.02, -.03], [0, .06, -.15], [0, -.05, .02]]; g.setAttribute('position', new THREE.Float32BufferAttribute(T.flatMap(([u, v, w]) => [x + u * c + w * s, y + v, z - u * s + w * c]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(18).fill(0), 2)); g.computeVertexNormals(); this.put('paper', g); });
    const chalk = (draw, W, x, y, z, ry) => { this.canvas(1024, 512, (g, w, h) => { g.fillStyle = '#16201b'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(200,210,195,.05)'; for (let i = 0; i < 30; i++) g.fillRect(R(0, w), R(0, h), R(60, 260), R(6, 26)); g.fillStyle = g.strokeStyle = 'rgba(222,224,205,.86)'; draw(g, w, h); }, W, x, y, z, ry, { tint: 0xc9c9b8 }); };
    // the roll on the board: eleven ticks, one empty
    chalk((g, w) => { g.font = '700 46px Charm'; g.textAlign = 'center'; g.fillText('รายชื่อนักเรียน ป.๑', w / 2, 62); g.textAlign = 'left'; g.font = '700 40px Charm'; const N = ['จัน', 'บัว', 'ทอง', 'แก้ว', 'มะลิ', 'สิน', 'อิ่ม', 'ปาน', 'ดำ', 'นิ่ม', 'ชด', 'เข้ม']; N.forEach((n, i) => { const x = 90 + (i / 4 | 0) * 310, y = 160 + (i % 4) * 86; g.fillText(`${TH(i + 1)}  ${n}`, x, y); g.lineWidth = 5; g.beginPath(); if (i < 11) { g.moveTo(x + 190, y - 18); g.lineTo(x + 204, y - 2); g.lineTo(x + 232, y - 38); } else g.ellipse(x + 90, y - 12, 118, 40, -.05, 0, 6.6); g.stroke(); }); }, 2.6, -8.95, 1.55, .3, Math.PI / 2);
    this.box('dark', -8.95, .86, .3, .05, .06, 2.7); this.chalk = chalk;
    this.canvas(360, 480, (g, w, h) => { g.fillStyle = '#a99c78'; g.fillRect(0, 0, w, h); g.fillStyle = '#2b2218'; g.textAlign = 'center'; g.font = '700 38px Sarabun'; g.fillText('ระเบียบการตีระฆัง', w / 2, 66); g.font = '400 32px Sarabun'; ['เข้าเรียน  ๓', 'พักเที่ยง  ๕', 'เลิกเรียน  ๔', 'น้ำมา  ๗'].forEach((t, i) => g.fillText(t, w / 2, 150 + i * 62)); }, .42, -7.0, 1.5, 2.965, Math.PI, { tint: 0xa39c88 });
    this.group('kids', -6, 0, -2.62, () => { for (let i = 0; i < 11; i++) this.kid(-2.4 + i * .48, 0, (i % 2) * .16, .96 + ((i * 37) % 9) * .012); }).rotation.y = Math.PI; this.dyn.kids.visible = false;
  }
  roomB() {
    for (const [x, z] of [[-1.9, -1.8], [-.4, -1.8], [1.1, -1.8], [-1.9, -.5], [-.4, -.5]]) this.desk(x, z);
    this.chalk((g, w) => { g.font = '700 52px Charm'; g.textAlign = 'center'; g.fillText('เลขตู้เก็บของ ใครลืมให้ไปนับเอาที่ห้อง ป.๑', w / 2, 84); g.font = '700 48px Charm'; ['ตัวแรก   หมวกบนราว', 'ตัวกลาง   นกกระดาษ', 'ตัวท้าย   เก้าอี้ที่ยกขึ้นโต๊ะ'].forEach((t, i) => g.fillText(t, w / 2, 210 + i * 100)); }, 2.5, -1.0, 1.6, -2.955, 0);
    // tool cabinet
    this.box('wood', -2.72, .95, 1.75, .46, 1.9, .03); this.box('wood', -2.72, .95, 2.75, .46, 1.9, .03); for (const y of [.06, .9, 1.88]) this.box('wood', -2.72, y, 2.25, .46, .03, 1); this.box('dark', -2.94, .95, 2.25, .02, 1.9, 1); this.col(-2.96, -2.46, 1.72, 2.78, 0, 1.92);
    this.group('cab', -2.48, .05, 1.76, () => { for (let i = 0; i < 6; i++) this.box('dark', .012, .92, .082 + i * .162, .028, 1.82, .157); for (const y of [.25, 1.6]) this.box('wood', .03, y, .49, .02, .09, .95); }); this.group('pad', -2.43, 1.05, 2.6, () => this.box('iron', 0, 0, 0, .05, .11, .15));
    this.group('striker', -2.7, 1.0, 2.25, () => { this.cyl('wood', 0, -.02, .02, 0, .02); this.box('wood', 0, 0, 0, .035, .035, .42); this.box('iron', 0, 0, .22, .07, .07, .13); });
    this.canvas(420, 300, (g, w, h) => { g.fillStyle = '#8d8468'; g.fillRect(0, 0, w, h); g.fillStyle = '#334'; g.beginPath(); g.moveTo(0, 200); for (let x = 0; x <= w; x += 10) g.lineTo(x, 200 + Math.sin(x * .05) * 8); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.strokeStyle = '#2a1a12'; g.lineWidth = 5; g.strokeRect(150, 110, 120, 70); g.beginPath(); g.moveTo(140, 110); g.lineTo(210, 60); g.lineTo(280, 110); g.stroke(); g.beginPath(); g.arc(205, 232, 13, 0, 7); g.moveTo(205, 245); g.lineTo(205, 285); g.moveTo(180, 215); g.lineTo(205, 256); g.lineTo(230, 215); g.stroke(); }, .5, 2.965, 1.5, -1.3, -Math.PI / 2, { tint: 0x9a947f });
  }
  roomC() {
    this.box('wood', 7.6, .74, -1.9, 1.5, .04, .7); for (const [x, z] of [[6.95, -2.2], [8.25, -2.2], [6.95, -1.6], [8.25, -1.6]]) this.box('dark', x, .37, z, .06, .74, .06); this.box('wood', 7.6, .62, -1.58, 1.4, .2, .03); this.col(6.85, 8.35, -2.27, -1.53, 0, .78);
    this.canvas(420, 300, (g, w, h) => { g.fillStyle = '#a89b78'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(30,30,60,.75)'; for (let c = 0; c < 2; c++) for (let i = 0; i < 10; i++) { g.beginPath(); let x = 22 + c * w / 2, y = 36 + i * 24; g.moveTo(x, y); while (x < (c + 1) * w / 2 - 24) { x += 5; g.lineTo(x, y + Math.sin(x * i + c) * 5); } g.stroke(); } }, .44, 7.5, .768, -1.85, 0, { rx: -Math.PI / 2, rz: -.1 });
    this.box('wood', 8.72, .95, .9, .4, 1.9, 1.6); this.col(8.5, 9, .1, 1.7, 0, 1.9); for (const y of [.4, .85, 1.3]) for (let i = 0; i < 9; i++) this.box(i % 3 ? 'cloth' : 'paper', 8.5, y + .16, .25 + i * .15, .06, R(.22, .32), R(.05, .1));
    this.box('wood', 4.2, .53, -2.5, 1.7, .05, .5); for (const x of [3.45, 4.95]) this.box('dark', x, .26, -2.5, .07, .5, .4); this.solid(3.35, 5.05, -2.75, -2.25, 0, .555);
    this.cyl('paper', 8.1, .76, .86, -1.95, .025, .022, 10); this.bulb(8.1, .885, -1.95, 9, 4.4, 1.2, .012).scale.y = 2;
    this.box('dark', 6.2, 1.5, -2.95, .9, .12, .04); this.group('gkey', 6.35, 1.42, -2.9, () => { const t = new THREE.TorusGeometry(.03, .007, 6, 14); t.translate(0, 0, 0); this.put('iron', t); this.box('iron', 0, -.09, 0, .014, .12, .008); this.box('iron', .018, -.135, 0, .03, .014, .008); this.box('paper', .03, -.02, .012, .05, .08, .003, { rz: .3 }); });
    // class photograph: twelve pupils, the last one's face rubbed away
    this.canvas(600, 420, (g, w, h) => { g.fillStyle = '#7d7562'; g.fillRect(0, 0, w, h); g.fillStyle = '#5b5444'; g.fillRect(24, 24, w - 48, h - 48); g.filter = 'blur(1.5px)'; for (let i = 0; i < 12; i++) { const x = 90 + (i % 6) * 84, y = 190 + (i / 6 | 0) * 105; g.fillStyle = '#c8c0a8'; g.fillRect(x - 24, y + 24, 48, 60); g.fillStyle = '#a3987f'; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill(); g.fillStyle = '#1b1712'; g.beginPath(); g.arc(x, y - 6, 21, 3.14, 6.28); g.fill(); } g.fillStyle = '#b5ab93'; g.fillRect(w / 2 - 28, 92, 56, 80); g.beginPath(); g.arc(w / 2, 70, 22, 0, 7); g.fill(); g.filter = 'none'; g.strokeStyle = 'rgba(235,225,200,.9)'; g.lineWidth = 7; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(488 + i * 5, 268 + (i * 13) % 20); g.lineTo(530 - i * 3, 322 - (i * 17) % 24); g.stroke(); } }, .8, 7.7, 1.62, -2.96, 0, { tint: 0x9d968a }); this.box('dark', 7.7, 1.62, -2.975, .86, .62, .02);
  }
  bell() {
    this.boards('wood', -11.5, -9, 4, 5.2, -.02, 'z'); this.floor(-11.6, -8.9, 4, 5.2, -.02); this.rail('x', 3.97, -11.5, -9); this.rail('x', 5.23, -11.5, -9);
    this.boards('wood', -15, -11.5, 2.6, 6.6, 0, 'x'); this.floor(-15, -11.5, 2.6, 6.6, 0); for (const x of [-14.9, -11.6]) for (const z of [2.7, 6.5]) { this.box('dark', x, 1.2, z, .14, 2.8, .14); this.cyl('dark', x, -4, 0, z, .12, .11); this.col(x - .07, x + .07, z - .07, z + .07, 0, 3); }
    this.rail('x', 2.65, -15, -11.5); this.rail('x', 6.55, -15, -11.5); this.rail('z', -14.95, 2.6, 6.6); this.rail('z', -11.55, 2.6, 4); this.rail('z', -11.55, 5.2, 6.6);
    this.roof(-15.4, -11.1, 4.6, 3.5, 7.0, 2.5); this.roof(-15.4, -11.1, 4.6, 3.5, 2.2, 2.5); this.box('dark', -13.25, 2.7, 4.6, 3.6, .14, .14);
    this.group('bell', -13.25, 2.62, 4.6, () => { for (const x of [-.25, .25]) this.cyl('iron', x, -.75, 0, 0, .008); this.box('rust', 0, -.86, 0, .95, .05, .15); this.box('rust', 0, -.93, 0, .95, .12, .03); this.box('rust', 0, -1.0, 0, .95, .04, .09); });
    this.box('wood', -13.25, .53, 6.2, 2.4, .05, .45); for (const x of [-14.2, -12.3]) this.box('dark', x, .26, 6.2, .07, .5, .38); this.solid(-14.45, -12.05, 5.97, 6.43, 0, .555); this.lantern('lampB', -12.4, 2.6, 3.4);
  }
  outside() {
    this.lantern('lampA', -4.2, 2.62, 4.4); this.boat();
    const g = new THREE.PlaneGeometry(60, 40, 40, 30); g.rotateX(-Math.PI / 2); g.translate(0, -2.4, 0); this.put('mud', g);
    this.cyl('iron', 4, -3, 7.5, 11, .05, .035); this.box('cloth', 4.35, 6.4, 11, .7, .5, .01, { rz: -.3 }); // flagpole in the drowned yard
    for (const x of [-1.6, .4]) this.cyl('dark', x, -3, 1.5, 12, .06); this.box('dark', -.6, 1.5, 12, 2.2, .08, .08); for (const x of [-.9, -.3]) this.cyl('iron', x, -.05, 1.5, 12, .006); this.box('wood', -.6, -.06, 12, .7, .04, .22);
    for (const [x, z, h, k] of [[-19, 0, 8, 1.2], [-17, 11, 7, 1.1], [-12, -6, 7, 1], [-4, -8, 8, 1.2], [3, -7, 7, 1.1], [12, -5, 8, 1.2], [13, 7, 7, 1.1], [18, 2, 9, 1.3], [-22, 18, 9, 1.4], [-8, 23, 8, 1.4], [6, 24, 9, 1.4], [18, 19, 8, 1.4]]) this.palm(x, z, h, k);
    this.box('mud', 0, -2.3, 28, 90, 3.6, 7, { s: 4 }); this.box('mud', 0, -2.4, -14, 90, 3.6, 8, { s: 4 }); this.box('mud', -29, -2.3, 5, 8, 3.4, 46, { s: 4 }); this.box('mud', 27, -2.3, 5, 8, 3.4, 46, { s: 4 });
    this.group('kids2', -1, 0, 4.5, () => { for (let i = 0; i < 11; i++) this.kid(-4.2 + i * .82, 0, (i % 3) * .14, .96 + ((i * 37) % 9) * .012); }); this.dyn.kids2.visible = false;
  }
}
