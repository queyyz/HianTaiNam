// Chapter 1: the sluice keeper's house. Metres, +Y up, main floor at y=0, canal in front at +Z, sluice behind at -Z.
import * as THREE from 'three';
import { std, flood } from './gfx.js';
import { Kit, R } from './kit.js';

export const GROUND = -2.2, LOW = -2.05, MID = -0.22, HIGH = 0.42;

export class House extends Kit {
  constructor(scene) { super(scene, 7); this.house(); this.furnish(); this.under(); this.outside(); this.flush(); }
  // ---- the house
  house() {
    // floors. The hole in the main room is where she first looks up at you.
    this.hole = [1.55, 2.25, -1.55, -.55];
    this.boards('wood', -4, 4, -3, 3, 0, 'z', [[...this.hole, .18]]); this.boards('wood', 4, 8, -3, 3, 0, 'z'); this.boards('wood', -4, 4, 3, 6, 0, 'z');
    this.boards('wood', -4, 2, -7.8, -3, -.40, 'x'); this.stair = [6.75, 7.75, -6.7, -3.35]; this.boards('wood', 2, 8, -7.8, -3, -.10, 'x', [[...this.stair, 0]]);
    this.floor(-4, 8, -3, 3, 0); this.floor(-4, 4, 3, 6, 0); this.floor(-4, 2.02, -7.8, -3, -.40);
    for (const r of [[2, 6.75, -7.8, -3], [7.75, 8, -7.8, -3], [6.75, 7.75, -7.8, -6.7], [6.75, 7.75, -3.35, -3]]) this.floor(...r, -.10);
    this.floors.push({ x0: 6.75, x1: 7.75, z0: -6.7, z1: -3.35, tag: 'stair', ramp: z => -.10 + (GROUND + .10) * (z + 6.7) / 3.35 }); this.floor(-9, 13, -13, 12, GROUND, 'mud');
    this.col(this.hole[0] - .02, this.hole[1] + .02, this.hole[2], this.hole[3], -.1, .3);
    for (let i = 0; i < 10; i++) { const t = (i + .5) / 10; this.box('wood', 7.25, -.12 - 2.08 * t, -6.7 + 3.35 * t, .98, .04, .27); } for (const x of [6.78, 7.72]) this.box('dark', x, -1.2, -5.02, .05, .2, 3.95, { rx: Math.atan2(2.1, 3.35) });
    for (const x of [6.72, 7.78]) { this.col(x - .03, x + .03, -6.5, -3.35, -.6, 1); this.box('dark', x, .75, -4.95, .05, .06, 3.3); for (const z of [-6.5, -5, -3.4]) this.box('dark', x, .32, z, .06, .9, .06); } this.col(6.7, 7.8, -3.42, -3.3, -.3, 1); this.box('dark', 7.25, .75, -3.35, 1.1, .06, .05);
    // joists and stilts
    for (let z = -7.6; z < 6; z += .8) { if (z < -3) this.box('dark', -1, -.5, z, 6, .13, .07); else if (z > 3) this.box('dark', 0, -.1, z, 8, .13, .07); else if (z > this.hole[2] && z < this.hole[3]) { this.box('dark', -1.3, -.1, z, 5.5, .13, .07); this.box('dark', 5.2, -.1, z, 5.7, .13, .07); } else this.box('dark', 2, -.1, z, 12, .13, .07); } for (let z = -7.4; z < -3; z += .8) { this.box('dark', 4.3, -.2, z, 4.7, .13, .07); }
    this.stilts = []; for (const x of [-3.9, -1.3, 1.3, 3.95, 5.9, 7.95]) for (const z of [-7.6, -5.3, -3, 0, 3, 5.9]) { if (x > 4 && z > 3.1) continue; const top = z < -3 ? -.44 : -.12; this.cyl('dark', x, -4, top, z, .10, .085); this.col(x - .1, x + .1, z - .1, z + .1, -4, -.6); this.stilts.push([x, z]); }
    // walls
    const gable = z => 2.75 + (3.2 - Math.abs(z)) * .62;
    this.wall('x', 3, -4, 4, 0, 2.75, [[-.55, .55, -1, 2.1], [-3.1, -1.7, .95, 1.95], [1.7, 3.1, .95, 1.95]]);
    this.wall('x', 3, 4, 8, 0, 2.75, [[5.4, 6.6, .95, 1.95]]);
    this.wall('x', -3, -4, 4, 0, 2.75, [[-2.6, -1.6, -1, 2.05], [2.3, 3.4, 1, 1.9]]); this.wall('x', -3, 4, 8, 0, 2.75, []);
    this.wall('z', -4, -3, 3, 0, 2.75, [[-.6, .8, .95, 1.95]], 'paint', gable); this.wall('z', 4, -3, 3, 0, 2.75, [[.0, .95, -1, 2.05]], 'paint', gable); this.wall('z', 8, -3, 3, 0, 2.75, [[-.7, .7, .95, 1.95]], 'paint', gable);
    this.wall('z', -4, -7.8, -3, -.4, 2.3, [[-6.2, -4.8, .8, 1.7]], 'wood'); this.wall('x', -7.8, -4, 2, -.4, 2.1, [[-1.4, .2, .8, 1.6]], 'wood'); this.wall('z', 2, -7.8, -3, -.4, 2.3, [[-5.5, -4.5, -1, 1.85]], 'wood');
    this.box('dark', -2.1, -.2, -3.12, .95, .05, .24); this.floor(-2.6, -1.6, -3.3, -3, -.18); this.box('dark', 2.02, -.13, -5, .14, .05, 1);
    for (const x of [-4, 4, 8]) for (const z of [-3, 3]) this.box('dark', x, 1.4, z, .15, 2.9, .15); this.box('dark', 0, 1.9, -.2, .17, 3.8, .17); this.col(-.1, .1, -.3, -.1, 0, 3.8); for (const x of [-4, 0, 4, 8]) this.box('dark', x, 2.72, 0, .13, .16, 6.2);
    this.roof(-4.5, 8.5, 0, 4.72, 3.6, 2.52); this.roof(-4.5, 8.5, 0, 4.72, -3.6, 2.52); this.roof(-4.4, 4.4, 3.1, 2.72, 6.6, 2.12); this.roof(-4.4, 8.4, -3.1, 2.70, -8.1, 2.02);
    // veranda rail with a gap where the boat ties up
    const rail = (x0, x1, z) => { this.box('dark', (x0 + x1) / 2, .82, z, x1 - x0, .06, .07); this.box('dark', (x0 + x1) / 2, .42, z, x1 - x0, .05, .05); for (let x = x0 + .15; x < x1; x += .3) this.box('dark', x, .42, z, .035, .8, .03); this.col(x0, x1, z - .06, z + .06, 0, 1); };
    rail(-4, -.75, 5.93); rail(.75, 4, 5.93); this.gap = this.col(-.75, .75, 5.86, 6.1, 0, 1.4); for (const x of [-4, 4]) { this.box('dark', x, .82, 4.5, .07, .06, 3); this.box('dark', x, .42, 4.5, .05, .05, 3); this.col(x - .06, x + .06, 3, 6, 0, 1); }
    for (const x of [-4, -.78, .78, 4]) this.box('dark', x, 1.1, 5.93, .11, 2.2, .11);
    // back deck rail
    this.box('dark', 5, .75, -7.75, 6, .06, .07); this.box('dark', 5, .35, -7.75, 6, .05, .05); for (let x = 2.2; x < 8; x += .3) this.box('dark', x, .32, -7.75, .035, .85, .03); this.col(2, 8, -7.85, -7.68, -.2, 1.2);
    this.box('dark', 7.97, .75, -5.4, .07, .06, 4.8); this.box('dark', 7.97, .35, -5.4, .05, .05, 4.8); this.col(7.9, 8.1, -7.8, -3, -.2, 1.2); for (const x of [2.1, 5, 7.95]) this.box('dark', x, .95, -7.75, .1, 2.2, .1);
    // doors
    const a = this.leaf('front', .53, 2.05); a.position.set(-.53, .02, 3.02); a.rotation.y = -1.9; const b = this.leaf('front2', .53, 2.05); b.position.set(.53, .02, 3.02); b.rotation.y = Math.PI + 1.75;
    const d = this.leaf('bed', .93, 2.0); d.position.set(4, .02, .94); d.rotation.y = Math.PI / 2; this.bedCol = this.col(3.94, 4.06, 0, .95, 0, 2);
    const lk = new THREE.Mesh(new THREE.BoxGeometry(.05, .075, .07), this.mats.iron); lk.position.set(.86, 1.02, -.05); d.add(lk); this.dyn.lock = lk;
  }
  furnish() {
    // raised sleeping platform
    this.boards('wood', -3.7, -1.7, .7, 2.5, .53, 'x'); for (const [x, z] of [[-3.6, .8], [-1.8, .8], [-3.6, 2.4], [-1.8, 2.4]]) this.box('dark', x, .25, z, .1, .5, .1); for (const z of [.72, 2.48]) this.box('dark', -2.7, .44, z, 2, .12, .05); for (const x of [-3.7, -1.7]) this.box('dark', x, .44, 1.6, .05, .12, 1.8); this.solid(-3.72, -1.68, .68, 2.52, 0, .54);
    // chest by the bedroom door, bench outside: dry places to stand when the house floods
    this.box('wood', 2.95, .27, 2.35, 1.1, .5, .56); this.box('dark', 2.95, .54, 2.35, 1.16, .04, .62); this.solid(2.37, 3.53, 2.04, 2.66, 0, .56);
    this.box('wood', 2.6, .53, 5.5, 2, .05, .5); for (const x of [1.75, 3.45]) this.box('dark', x, .26, 5.5, .08, .5, .42); this.solid(1.6, 3.6, 5.25, 5.75, 0, .555); this.box('wood', -2.6, .53, 5.5, 2, .05, .5); for (const x of [-3.45, -1.75]) this.box('dark', x, .26, 5.5, .08, .5, .42); this.solid(-3.6, -1.6, 5.25, 5.75, 0, .555);
    // desk with the keeper's log
    this.box('wood', 3.1, .74, -2.55, 1.4, .04, .62); for (const [x, z] of [[2.48, -2.8], [3.72, -2.8], [2.48, -2.3], [3.72, -2.3]]) this.box('dark', x, .37, z, .06, .74, .06); this.box('wood', 3.1, .64, -2.27, 1.25, .16, .03); this.col(2.4, 3.8, -2.88, -2.22, 0, .78);
    // cabinet with the number lock
    this.box('wood', -3.72, .95, -1.75, .46, 1.9, .03); this.box('wood', -3.72, .95, -.75, .46, 1.9, .03); for (const y of [.06, .65, 1.25, 1.88]) this.box('wood', -3.72, y, -1.25, .46, .03, 1); this.box('dark', -3.94, .95, -1.25, .02, 1.9, 1); this.col(-3.96, -3.45, -1.78, -.72, 0, 1.92);
    for (const [n, z, r] of [['cabL', -1.74, 0], ['cabR', -.76, Math.PI]]) this.group(n, -3.48, .05, z, () => { for (let i = 0; i < 3; i++) this.box('dark', .012, .92, (r ? -1 : 1) * (.082 + i * .162), .028, 1.82, .157); for (const y of [.25, 1.6]) this.box('wood', .03, y, r ? -.245 : .245, .02, .09, .46); });
    const pad = new THREE.Mesh(new THREE.BoxGeometry(.05, .11, .15), this.mats.iron); pad.position.set(-3.43, 1.05, -1.25); this.scene.add(pad); this.dyn.pad = pad;
    this.group('crankItem', -3.7, .72, -1.25, () => { this.box('iron', 0, 0, 0, .035, .035, .42); this.box('iron', 0, .0, .2, .15, .03, .03); this.cyl('wood', .08, -.09, .05, .2, .02); });
    // bedroom
    this.boards('wood', 5.7, 7.8, .9, 2.7, .53, 'x'); for (const [x, z] of [[5.8, 1], [7.7, 1], [5.8, 2.6], [7.7, 2.6]]) { this.box('dark', x, 1.05, z, .07, 2.1, .07); } for (const z of [.92, 2.68]) { this.box('dark', 6.75, .44, z, 2.1, .14, .05); this.box('dark', 6.75, 2.08, z, 2.1, .05, .05); } for (const x of [5.7, 7.8]) { this.box('dark', x, .44, 1.8, .05, .14, 1.8); this.box('dark', x, 2.08, 1.8, .05, .05, 1.8); } this.solid(5.68, 7.82, .88, 2.72, 0, .54);
    this.box('cloth', 6.8, .57, 1.8, 1.9, .06, 1.5); this.box('cloth', 7.5, .64, 1.8, .34, .12, .8, { rz: .08 });
    const net = new THREE.PlaneGeometry(5.2, 1.5, 90, 6), p = net.attributes.position; for (let i = 0; i < p.count; i++) { const s = (p.getX(i) + 2.6), y = p.getY(i) + .75; let x, z; if (s < 1.75) { x = 5.72; z = 2.66 - s; } else { x = 5.72 + (s - 1.75) * .62; z = .92; } p.setXYZ(i, x + Math.sin(s * 23) * .025, 2.06 - y, z + Math.sin(s * 19 + 1) * .03); } net.computeVertexNormals();
    this.net = new THREE.Mesh(net, flood(new THREE.MeshStandardMaterial({ color: 0x5c5e54, transparent: true, opacity: .26, side: THREE.DoubleSide, roughness: 1, depthWrite: false }), { stain: 0, vert: 'transformed.x+=sin(uTime*.9+position.y*3.)*.02*(2.06-position.y);' })); this.scene.add(this.net);
    this.box('wood', 4.75, .72, -2.55, 1.1, .04, .6); for (const [x, z] of [[4.28, -2.78], [5.22, -2.78], [4.28, -2.32], [5.22, -2.32]]) this.box('dark', x, .36, z, .05, .72, .05); this.col(4.2, 5.3, -2.88, -2.22, 0, .76);
    this.box('iron', 4.6, .86, -2.62, .36, .24, .2); this.cyl('iron', 4.72, .96, 1.65, -2.66, .004); // the radio that has been calling you
    this.group('knife', 5.05, .755, -2.5, () => { this.box('iron', 0, 0, 0, .28, .008, .055, { ry: .3 }); this.box('wood', -.19, 0, .058, .13, .024, .03, { ry: .3 }); });
    this.lampRed = new THREE.Mesh(new THREE.SphereGeometry(.012), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, .25, .1) })); this.lampRed.position.set(4.48, .93, -2.515); this.scene.add(this.lampRed);
    // kitchen
    this.box('conc', -3.4, 0, -6.6, 1.0, .8, 1.5); this.col(-3.95, -2.85, -7.4, -5.8, -.4, .45); this.cyl('iron', -3.4, .42, .62, -6.3, .2, .24, 16); this.jar(-3.35, -.4, -3.75, 1); this.jar(1.35, -.4, -7.2, .9); this.box('wood', .2, .95, -7.62, 1.8, .03, .26, { rz: .05 }); for (const x of [-.4, .1, .6]) this.cyl('iron', x, .98, 1.1, -7.62, .07, .09, 12); for (let i = 0; i < 5; i++) this.box('wood', R(-2, 1), -.24 + R(0, .02), R(-7, -4.6), R(.3, .7), .03, .1, { ry: R(0, 3) });
    // hanging lantern
    this.lantern('lamp', 0, 2.62, .9);
    this.lantern('lamp2', 6.4, 1.95, -6.9);
    // winch on the back deck
    for (const x of [4.05, 4.95]) this.box('dark', x, .35, -7.35, .13, .95, .16); this.group('drum', 4.5, .62, -7.35, () => { this.cyl('wood', 0, -.42, .42, 0, .13, .13, 14); for (let i = 0; i < 9; i++) this.cyl('iron', 0, -.3 + i * .065, -.25 + i * .065, 0, .145, .145, 14); }); this.dyn.drum.rotation.z = Math.PI / 2;
    this.group('crank', 5.08, .62, -7.35, () => { this.box('iron', 0, .0, 0, .1, .04, .04); this.box('iron', .05, .16, 0, .03, .36, .035); this.cyl('wood', .13, .30, .34, 0, .02); this.box('wood', .13, .32, 0, .17, .035, .035); }); this.dyn.crank.visible = false; this.col(3.95, 5.1, -7.68, -7.15, -.1, 1);
    // drawings: water marks, portrait, log, scratches
    const mark = (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(214,205,172,.88)'; g.font = '700 52px Sarabun'; g.textAlign = 'center'; const M = [['๒๔๘๕', '๑๗๖', 520], ['๒๕๑๘', '๑๓๙', 700], ['๒๕๒๖', '๒๑๔', 250], ['๒๕๐๒', '๙๘', 880]]; for (const [y, v, py] of M) { g.fillRect(8, py, w - 16, 5); g.fillText(y, w / 2, py - 14); g.fillText(v + ' ซม.', w / 2, py + 50); } };
    this.canvas(200, 1000, mark, .165, 0, 1.18, -.112, 0, { alpha: true, tint: 0x6d6a5c }).rotation.y = 0; this.canvas(200, 1000, mark, .165, -.088, 1.18, -.2, -Math.PI / 2, { alpha: true, tint: 0x6d6a5c }); this.canvas(200, 1000, mark, .165, 0, 1.18, -.288, Math.PI, { alpha: true, tint: 0x6d6a5c });
    const portrait = (g, w, h) => { g.fillStyle = '#120d09'; g.fillRect(0, 0, w, h); const e = g.createRadialGradient(w / 2, h * .42, 20, w / 2, h * .45, w * .62); e.addColorStop(0, '#8f8a78'); e.addColorStop(1, '#3a352b'); g.fillStyle = e; g.fillRect(26, 26, w - 52, h - 110); g.save(); g.beginPath(); g.rect(26, 26, w - 52, h - 110); g.clip(); g.filter = 'blur(3px)'; g.fillStyle = '#c9c3ae'; g.beginPath(); g.ellipse(w / 2, h * .82, 140, 110, 0, 0, 7); g.fill(); g.fillStyle = '#a89f8b'; g.beginPath(); g.ellipse(w / 2, h * .40, 66, 86, 0, 0, 7); g.fill(); g.fillStyle = '#d8d6cc'; g.beginPath(); g.ellipse(w / 2, h * .29, 74, 50, 0, 3.14, 6.29); g.fill(); g.filter = 'blur(9px)'; g.fillStyle = 'rgba(30,24,18,.95)'; g.beginPath(); g.ellipse(w / 2 + 4, h * .42, 56, 40, .2, 0, 7); g.fill(); g.filter = 'blur(2px)'; g.strokeStyle = 'rgba(40,32,22,.6)'; g.lineWidth = 9; for (let i = 0; i < 9; i++) { const x = 60 + i * 34; g.beginPath(); g.moveTo(x, 40 + (i * 53) % 130); g.lineTo(x + 6, h - 110); g.stroke(); } g.restore(); g.fillStyle = '#c7a86a'; g.font = '700 30px Sarabun'; g.textAlign = 'center'; g.fillText('นางแม้น  ผู้เฝ้าประตูน้ำ', w / 2, h - 46); g.font = '400 24px Sarabun'; g.fillText('ชาตะ ๒๔๕๙   มรณะ ๒๕๒๖', w / 2, h - 16); };
    this.canvas(400, 520, portrait, .46, 6.4, 1.52, -2.96, 0, { tint: 0x8a8577 }); this.box('dark', 6.4, 1.52, -2.975, .52, .66, .02); this.box('wood', 6.4, 1.08, -2.86, .7, .03, .24); for (const x of [6.18, 6.62]) this.cyl('clay', x, 1.1, 1.2, -2.86, .03, .035, 10); for (let i = 0; i < 3; i++) this.cyl('dark', 6.37 + i * .03, 1.1, 1.34, -2.86, .0025);
    const log = (g, w, h) => { g.fillStyle = '#a79a78'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(60,40,20,.35)'; g.beginPath(); g.ellipse(w * .7, h * .7, 90, 60, 1, 0, 7); g.fill(); g.strokeStyle = 'rgba(30,30,60,.75)'; for (let c = 0; c < 2; c++) for (let i = 0; i < 9; i++) { g.beginPath(); let x = 22 + c * w / 2, y = 40 + i * 24; g.moveTo(x, y); while (x < (c + 1) * w / 2 - 24) { x += 5; g.lineTo(x, y + Math.sin(x * i + c) * 5); } g.stroke(); } g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(w / 2 - 3, 0, 6, h); };
    this.canvas(420, 280, log, .44, 3.0, .768, -2.52, 0, { rx: -Math.PI / 2, rz: .12 });
    const scr = (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(12,7,4,.9)'; g.lineCap = 'round'; for (let k = 0; k < 13; k++) { const x = 40 + (k * 97) % (w - 120), y = 60 + (k * 61) % (h * .55), L = 90 + (k * 43) % 170; for (let f = 0; f < 4; f++) { g.lineWidth = 3 + (k + f) % 3; g.beginPath(); g.moveTo(x + f * 17, y + f * 6); g.quadraticCurveTo(x + f * 17 + 12, y + L * .5, x + f * 16 - 6, y + L + f * 9); g.stroke(); } } };
    const s = this.canvas(512, 700, scr, .78, .46, .9, -.022, 0, { alpha: true }); this.dyn.bed.add(s); s.position.set(.46, .85, -.022); s.rotation.y = Math.PI;
  }
  under() {
    const g = new THREE.PlaneGeometry(30, 30, 90, 90); g.rotateX(-Math.PI / 2); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 2, z = p.getZ(i) - .5; const inside = x > -4.6 && x < 8.6 && z > -8.4 && z < 6.8; p.setXYZ(i, x, GROUND - .03 + (Math.sin(x * 2.1) * Math.cos(z * 1.7) * .05 + Math.sin(x * 5.3 + z * 4.1) * .025) - (inside ? 0 : Math.min(1.6, .5 * Math.max(-4.6 - x, x - 8.6, -8.4 - z, z - 6.8))), z); uv.setXY(i, x / 2.2, z / 2.2); } g.computeVertexNormals(); this.put('mud', g);
    // slatted fence round the under-house: she comes through a break on the west side
    const fence = (ax, at, a, b) => { for (let t = a; t < b; t += .17) { if (R() < .1) continue; const h = R(1.2, 1.75), l = R(-.05, .05); ax === 'x' ? this.box('dark', t, GROUND + h / 2 - .15, at, .07, h + .3, .02, { rz: l }) : this.box('dark', at, GROUND + h / 2 - .15, t, .02, h + .3, .07, { rx: l }); } ax === 'x' ? (this.box('dark', (a + b) / 2, GROUND + .9, at + .03, b - a, .05, .04), this.col(a, b, at - .08, at + .08, -4, -.5)) : (this.box('dark', at + .03, GROUND + .9, (a + b) / 2, .04, .05, b - a), this.col(at - .08, at + .08, a, b, -4, -.5)); };
    fence('x', 5.95, -4, 4); fence('z', 4.05, 3.1, 5.9); fence('x', 3.05, 4, 8); fence('z', 8.0, -7.6, 3); fence('x', -7.65, -4, 8); fence('z', -4, -7.6, -1.2); fence('z', -4, .4, 5.9); this.col(-4.2, -4, -1.2, .4, -4, -.5);
    this.jar(.2, GROUND - .06, 1.7, 1); this.jar(1.0, GROUND - .1, 1.15, .85); this.jar(5.2, GROUND - .06, -1.6, 1); this.jar(-3.2, GROUND - .08, -4.4, .95);
    // a sunk rowing boat and a hanging net to walk around
    this.box('wood', 2.6, GROUND + .16, -1.4, 2.6, .5, .05, { rz: .04, ry: .3 }); this.box('wood', 2.75, GROUND + .16, -.85, 2.6, .5, .05, { rz: .04, ry: .3 }); this.box('wood', 2.68, GROUND + .03, -1.1, 2.5, .04, .6, { ry: .3 }); this.col(1.5, 3.9, -1.75, -.55, GROUND, GROUND + .7);
    for (let i = 0; i < 40; i++) { const x = R(-3.6, 7.6), z = R(-7, 5.6); if (x > 6.4 && z < -3) continue; const L = R(.15, .7), g = new THREE.PlaneGeometry(.012, L, 1, 4); g.rotateY(R(0, 3)); g.translate(x, (z < -3 ? -.55 : -.15) - L / 2, z); this.put('hair', g); }
    for (let i = 0; i < 16; i++) { this.box('dark', R(-3.5, 6), GROUND + .02, R(-6.5, 5.4), R(.3, 1.1), .03, .1, { ry: R(0, 3), rz: R(-.1, .1) }); }
    // the key, tied to a stilt with somebody's hair
    this.group('key', -1.3, -.78, 5.72 - 2.72, () => { const t = new THREE.TorusGeometry(.024, .006, 6, 14); t.translate(0, -.05, .12); this.put('iron', t); this.box('iron', 0, -.115, .12, .011, .09, .006); this.box('iron', .012, -.15, .12, .022, .011, .006); this.box('iron', .012, -.13, .12, .018, .009, .006); for (let i = 0; i < 26; i++) { const L = R(.18, .55), a = R(0, 6.3), h = new THREE.PlaneGeometry(.007, L, 1, 5); h.rotateY(a); h.translate(Math.cos(a) * .105, .03 - L / 2 + R(0, .08), Math.sin(a) * .105); this.put('hair', h); } for (let i = 0; i < 6; i++) { const t = new THREE.TorusGeometry(.105, .008, 5, 18); t.rotateX(Math.PI / 2 + R(-.15, .15)); t.translate(0, R(-.03, .07), 0); this.put('hair', t); } });
  }
  outside() {
    // sluice gate beyond the back deck
    for (const x of [1.6, 7.2]) { this.box('conc', x, -1, -12, 1, 5.6, 2.4, { s: 3 }); } this.box('conc', 4.4, 1.65, -12, 7, .35, 1.6, { s: 3 }); this.group('gate', 4.4, 0, -11.4, () => { for (let i = 0; i < 9; i++) this.box('dark', 0, -2.6 + i * .36, 0, 4.6, .34, .12); for (const x of [-1.6, 1.6]) this.box('iron', x, -1, .09, .12, 3.4, .05); }); for (const x of [3.4, 5.4]) this.cyl('iron', x, .4, 1.6, -11.4, .03);
    for (const [x, w] of [[-14, 30], [22, 28]]) this.box('mud', x, -2.2, -13.5, w, 3.4, 3, { s: 4 });
    this.box('mud', 0, -2.3, 27, 90, 3.6, 7, { s: 4 }); this.box('mud', -24, -2.3, 5, 9, 3.4, 40, { s: 4 }); this.box('mud', 28, -2.3, 5, 9, 3.4, 40, { s: 4 });
    for (const [x, z, h, k] of [[-9.5, 2, 5.5, 1], [-8, -8, 7, 1.1], [-12, 12, 6.5, 1.2], [-15, -4, 8, 1.2], [12.5, -5, 7, 1.1], [14, 6, 6, 1.1], [11, 13, 5, 1], [-20, 18, 8, 1.4], [18, -12, 8, 1.3], [20, 20, 9, 1.4], [3, 25, 8, 1.4], [-7, 25, 7, 1.4], [10, 26, 8.5, 1.5], [-16, 26, 9, 1.5]]) this.palm(x, z, h, k);
    for (const [x, z] of [[-6.5, 8.5], [10.5, 9]]) { this.cyl('dark', x, -4, 1.6, z, .07, .06); } 
    // your boat
    this.boat();
    const rope = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(.78, .75, 5.93), new THREE.Vector3(.8, .5, 6.2), new THREE.Vector3(.95, .30, 6.55), new THREE.Vector3(1.25, .45, 6.95)]), 20, .014, 6), this.mats.cloth); this.scene.add(rope); this.dyn.rope = rope; for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.078, .014, 6, 14), this.mats.cloth); t.rotation.x = Math.PI / 2; t.position.set(.78, .72 + i * .028, 5.93); this.scene.add(t); }
  }

}
