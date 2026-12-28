// Chapter 3: the sluice station. Deck and control house at y=0, a flooded valve tunnel below, the gate bridge to the east, a landing at its end.
import * as THREE from 'three';
import { Kit, R } from './kit.js';
export const W3 = -2.6, FL = -4.9, PL = -2.85, LAND = -2.35;
export const VALVE = { 1: [15.1, -1.75, -7.4], 2: [5.8, -1.75, 2.75], 3: [8.2, -1.75, -16.25] };

export class Station extends Kit {
  constructor(scene) { super(scene, 91); this.deck(); this.house(); this.tunnel(); this.bridge(); this.outside(); this.flush(); }
  deck() {
    this.slab(-8, 8, -1, 3.2, 0, .3); this.slab(-8, -4, -7, -1, 0, .3); this.box('conc', 1.5, -3.2, 3.3, 13, 5.8, .3, { s: 2.6 }); this.box('conc', -7.5, -3.2, 3.3, 1, 5.8, .3, { s: 2.6 }); this.box('conc', 8, -3.2, -1.2, .3, 5.8, 9, { s: 2.6 }); this.box('conc', -8, -3.2, -1.9, .3, 5.8, 10.4, { s: 2.6 });
    this.steps('z', 3.2, 7, 0, LAND, -7, -5, 14); this.slab(-7, -5, 6.98, 9, LAND, .4); for (const x of [-7.05, -4.95]) { this.col(x - .08, x + .08, 3.2, 9.1, -4, 1.2); for (let i = 0; i <= 4; i++) { const t = i / 4; this.box('iron', x, LAND * t + .45, 3.2 + 3.8 * t, .05, .95, .05); } this.box('iron', x, LAND / 2 + .92, 5.1, .05, .05, 4.5, { rx: Math.atan2(-LAND, 3.8) }); } this.col(-7, -5, 9, 9.1, LAND - .1, LAND + 1.2);
    this.rail('x', 3.15, -8, -7, 0, 'iron'); this.rail('x', 3.15, -5, 8, 0, 'iron'); this.rail('z', -7.95, -7, 3.2, 0, 'iron'); this.rail('z', 7.95, -1, 3.2, 0, 'iron'); this.rail('x', -6.95, -8, -4, 0, 'iron'); this.rail('x', -.98, 4.1, 8, 0, 'iron');
    this.lantern('lampS', -4.7, 2.6, 2.6); this.cyl('iron', -4.7, 0, 2.6, 2.6, .04, .035); this.col(-4.76, -4.64, 2.54, 2.66, 0, 2); for (let i = 0; i < 5; i++) this.cyl('rust', 5.6 + (i % 3) * .62, 0, .88, 1.4 + (i / 3 | 0) * .66, .28, .28, 16); this.col(5.3, 7.2, 1.1, 2.4, 0, 1);
    this.canvas(900, 200, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(190,185,160,.85)'; g.font = '700 96px Sarabun'; g.textAlign = 'center'; g.fillText('ประตูระบายน้ำ คุ้งวังนวล', w / 2, 125); }, 3.4, 1.7, 2.45, -.86, 0, { alpha: true });
  }
  house() {
    this.slab(-2.4, 4, -7, -1, 0, .3); this.slab(-4, -3.8, -7, -1, 0, .3); this.slab(-3.8, -2.4, -2.2, -1, 0, .3); this.slab(-3.8, -2.4, -7, -6.6, 0, .3); this.slab(-4.4, 4.4, -7.4, -.5, 3.25, .22, false);
    this.cwall('x', -1, -4, 4, -.3, 3.1, [[-1.75, -.75, -1, 2.1], [1, 2.7, 1, 2]]); this.cwall('x', -7, -4, 4, -.3, 3.1, [[0, 1.8, 1.1, 2.1]]); this.cwall('z', -4, -7, -1, -.3, 3.1); this.cwall('z', 4, -7, -1, -.3, 3.1, [[-5.6, -4.6, -1, 2.1]]);
    for (const [z, a, b] of [[-1, 1, 2.7], [-7, 0, 1.8]]) for (let i = 1; i < 6; i++) this.box('iron', a + (b - a) * i / 6, 1.55, z, .025, 1, .025);
    this.leaf('eng', .98, 2.08, 'rust').position.set(-1.74, 0, -.95); this.engCol = this.col(-1.75, -.75, -1.1, -.9, 0, 2.1); const l = this.leaf('steel', .98, 2.08, 'rust'); l.position.set(4.03, 0, -4.61); l.rotation.y = Math.PI / 2; this.steelCol = this.col(3.92, 4.08, -5.6, -4.6, 0, 2.1); this.box('iron', 4, 1.12, -4.52, .3, .2, .08);
    this.lampR = this.bulb(3.8, 2.35, -5.1, 5, .25, .1, .035); this.lampG = this.bulb(3.8, 2.35, -5.1, .3, 4, .8, .035);
    // desk, control panel, cot
    this.box('wood', 1.7, .74, -6.35, 1.7, .04, .75); for (const x of [.95, 2.45]) for (const z of [-6.65, -6.05]) this.box('dark', x, .37, z, .06, .74, .06); this.col(.85, 2.55, -6.75, -5.97, 0, .78); this.cyl('iron', 1.1, .76, 1.0, -6.5, .07, .05, 12); this.box('iron', 2.25, .88, -6.55, .36, .24, .2); this.bulb(2.12, .95, -6.44, 6, .25, .1, .012);
    this.box('iron', 3.68, 1.05, -2.6, .45, 2.1, 1.7, { s: 2 }); this.col(3.4, 4, -3.5, -1.7, 0, 2.1); for (let i = 0; i < 8; i++) { const y = 1.0 + (i / 4 | 0) * .42, z = -3.2 + (i % 4) * .4; this.cyl('dark', 3.44, y - .02, y + .02, z, .11, .11, 16, { rz: Math.PI / 2 }); this.box('paper', 3.42, y, z, .012, .13, .012, { rx: i }); }
    const paperTex = (g, w, h) => { g.fillStyle = '#a99c78'; g.fillRect(0, 0, w, h); g.fillStyle = '#2b2218'; g.textAlign = 'center'; g.font = '700 38px Sarabun'; g.fillText('ลำดับเปิดวาล์ว', w / 2, 66); g.font = '700 74px Sarabun'; g.fillText('๓   ๑   ๒', w / 2, 180); g.strokeStyle = 'rgba(30,30,60,.6)'; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(40, 240 + i * 26); g.lineTo(w - 40 - (i * 37) % 60, 240 + i * 26); g.stroke(); } };
    this.canvas(360, 460, paperTex, .5, -.6, 1.5, -6.87, 0, { tint: 0xa39c88 });
    this.canvas(300, 400, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#a99c78'; g.beginPath(); g.moveTo(10, 24); for (let x = 10; x < w; x += 14) g.lineTo(x, 12 + R(0, 22)); g.lineTo(w - 8, h - 10); g.lineTo(6, h - 14); g.fill(); g.strokeStyle = 'rgba(30,30,60,.75)'; for (let i = 0; i < 11; i++) { g.beginPath(); g.moveTo(30, 70 + i * 28); for (let x = 30; x < w - 40; x += 6) g.lineTo(x, 70 + i * 28 + Math.sin(x * i) * 5); g.stroke(); } this.torn = g.canvas; }, .22, 1.55, .768, -6.2, 0, { rx: -Math.PI / 2, rz: .2, alpha: true, tint: 0xc0b8a0 }).name = 'page1';
    // stairwell
    const H = [-3.8, -2.4, -6.6, -2.2]; this.steps('z', H[3], H[2], 0, PL, H[0], H[1], 14); this.rail('z', -2.36, H[2], H[3], 0, 'iron'); this.rail('x', -6.58, -3.8, -2.4, 0, 'iron');
    this.lantern('lampH', .4, 3.0, -3.8); this.lampH = true;
  }
  tunnel() {
    const T = -.75, B = FL - .1; const f = (x0, x1, z0, z1, y) => this.slab(x0, x1, z0, z1, y, .25);
    // stair shaft and first platform
    this.cwall('z', -3.92, -8.3, -1.9, B, -.28); this.cwall('z', -2.28, -6.5, -1.9, B, -.28); this.cwall('x', -2.08, -4, -2.2, B, -.28); f(-4, -2, -8.2, -6.5, PL); this.cwall('x', -8.32, -4, 1.2, B, T + .4); this.cwall('x', -6.48, -2.4, 1.2, B, T + .4); this.slab(-4, 1.3, -8.4, -6.5, T + .35, .25, false);
    this.steps('x', -2, 1.2, PL, FL, -8.2, -6.6, 12);
    // main
    f(1.2, 10.5, -9, -5.8, FL); this.slab(1.1, 16.4, -9.2, -5.6, T + .2, .25, false); this.cwall('z', 1.2, -9.1, -8.2, B, T); this.cwall('z', 1.2, -6.6, -5.7, B, T); this.cwall('x', -9.1, 1.2, 10.6, B, T, [[2.6, 4.2, -9, -2.2], [7.4, 9, -9, -2.2]]); this.cwall('x', -5.7, 1.2, 10.6, B, T, [[5, 6.6, -9, -2.2]]);
    for (const x of [3.0, 7.0]) { this.box('conc', x, (B + T) / 2, -7.4, .5, T - B, .5, { s: 2.6 }); this.col(x - .25, x + .25, -7.65, -7.15, B, T); }
    // 1: east
    this.cwall('z', 10.5, -9.1, -8.2, B, T); this.cwall('z', 10.5, -6.6, -5.7, B, T); this.steps('x', 10.5, 13.5, FL, PL, -8.2, -6.6, 11); f(13.5, 15.6, -8.2, -6.6, PL); this.cwall('x', -8.32, 10.5, 15.8, B, T); this.cwall('x', -6.48, 10.5, 15.8, B, T); this.cwall('z', 15.7, -8.3, -6.5, B, T);
    // 2: south, under the deck
    f(5, 6.6, -5.8, -1.6, FL); this.steps('z', -1.6, 1.3, FL, PL, 5, 6.6, 11); f(5, 6.6, 1.3, 3.1, PL); this.cwall('z', 4.88, -5.7, 3.2, B, T); this.cwall('z', 6.72, -5.7, 3.2, B, T); this.slab(4.8, 6.8, -5.7, 3.2, T + .2, .25, false);
    // 3: north
    f(7.4, 9, -12.4, -9, FL); this.steps('z', -12.4, -14.9, FL, PL, 7.4, 9, 10); f(7.4, 9, -16.6, -14.9, PL); this.cwall('z', 7.28, -16.7, -9.1, B, T); this.cwall('z', 9.12, -16.7, -9.1, B, T); this.cwall('x', -16.7, 7.2, 9.2, B, T); this.slab(7.2, 9.2, -16.8, -9, T + .2, .25, false);
    // dead end with the bottle
    f(2.6, 4.2, -11.6, -9, FL); this.cwall('z', 2.48, -11.7, -9.1, B, T); this.cwall('z', 4.32, -11.7, -9.1, B, T); this.cwall('x', -11.7, 2.4, 4.4, B, T); this.slab(2.4, 4.4, -11.8, -9, T + .2, .25, false); this.box('conc', 3.4, -4.3, -11.35, 1.2, 1.2, .4);
    this.group('bottle', 3.4, -3.7, -11.3, () => { this.cyl('paper', 0, .02, .2, 0, .022, .022, 8); }); { const m = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.05, 0], [.055, .03], [.055, .17], [.02, .24], [.02, .31], [.027, .31]].map(p => new THREE.Vector2(...p)), 16), new THREE.MeshStandardMaterial({ color: 0x5f8f78, transparent: true, opacity: .4, roughness: .1 })); this.dyn.bottle.add(m); }
    // guide lamps along the walls and a painted number over every opening
    const L = (x, y, z, s = 1) => this.bulb(x, y, z, 1.5 * s, .75 * s, .16 * s, .022); for (const p of [[1.3, -3.6, -8.15], [-.6, -2.0, -8.15], [4.6, -3.7, -5.88], [6.9, -3.7, -8.95], [9.1, -3.7, -5.88], [10.4, -3.7, -8.35], [12, -2.9, -8.15], [5.05, -3.6, -3.2], [5.05, -3.0, -.6], [7.45, -3.6, -11], [7.45, -3.0, -13.4]]) L(...p);
    this.glow('๑', 10.36, -3.15, -5.98 - 2.62, -Math.PI / 2, 1, '#9fe0b0', .9); this.glow('๒', 6.95, -3.15, -5.86, Math.PI, 1, '#9fe0b0', .9); this.glow('๓', 7.0, -3.15, -8.96, 0, 1, '#9fe0b0', .9);
    this.wheels = {}; for (const [n, [x, y, z]] of Object.entries(VALVE)) { const ry = n == 1 ? -Math.PI / 2 : n == 2 ? Math.PI : 0, g = this.group('v' + n, x, y, z, () => { const t = new THREE.TorusGeometry(.24, .024, 8, 26); this.put('rust', t); for (let i = 0; i < 4; i++) this.box('rust', 0, 0, 0, .46, .03, .025, { rz: i * Math.PI / 4 }); this.cyl('iron', 0, -.05, .05, 0, .05, .05, 10, { rx: Math.PI / 2 }); }); g.rotation.order = 'YXZ'; g.rotation.y = ry; const dx = n == 1 ? 1 : 0, dz = n == 2 ? 1 : n == 3 ? -1 : 0; this.box('iron', x + dx * .2, y, z + dz * .2, dx ? .4 : .08, .08, dz ? .4 : .08); this.box('rust', x + dx * .38, y - .5, z + dz * .28, .3, 1.5, .3); this.glow(['', '๑', '๒', '๓'][n], x + dx * .43 - (dx ? .02 : 0), y + .66, z + dz * .27, ry, .34); this.wheels[n] = [this.bulb(x, y + .36, z + dz * .1, 5, .3, .12, .03), this.bulb(x, y + .36, z + dz * .1, .3, 4, .8, .03)]; }
    this.group('book', 6.35, -2.0, 1.75, () => { this.box('shade', 0, 0, 0, .24, .035, .32, { ry: .3 }); this.box('paper', 0, .004, 0, .225, .022, .305, { ry: .3 }); }); this.box('wood', 6.45, -2.04, 1.75, .3, .03, .6);
  }
  bridge() {
    this.slab(4, 15, -6.1, -4.1, 0, .3); this.rail('x', -6.05, 4.1, 15, 0, 'iron'); this.rail('x', -4.15, 4.1, 15, 0, 'iron'); this.steps('x', 15, 18.8, 0, LAND, -6.1, -4.1, 14); this.slab(18.8, 21, -6.6, -3.6, LAND, .4); for (const z of [-6.12, -4.08]) { this.col(15, 18.8, z - .06, z + .06, -4, 1.2); this.box('iron', 16.9, LAND / 2 + .92, z, 4.5, .05, .05, { rz: Math.atan2(LAND, 3.8) }); for (const t of [0, .33, .66, 1]) this.box('iron', 15 + 3.8 * t, LAND * t + .45, z, .05, .95, .05); }
    this.col(18.8, 21, -6.75, -6.6, -4, 1); this.col(18.8, 21, -3.6, -3.45, -4, 1); this.col(21, 21.1, -6.6, -3.6, LAND - .1, LAND + 1.2);
    for (const x of [8.2, 11.8]) this.box('conc', x, -2.35, -4.6, .7, 4.1, 1.5, { s: 2.6 }); for (const x of [15.2, 21.2]) this.box('conc', x, -4.6, -5.1, .6, 4, 3, { s: 2.6 }); this.box('conc', 10, -3.4, -5.2, 3.2, 3.4, .3, { s: 2.6 }); this.box('conc', 10, 1.35 + .95, -3.95, 4.3, .3, .5); for (const x of [8.2, 11.8]) this.box('conc', x, 1.2, -3.95, .45, 2.4, .45); this.col(7.9, 8.5, -4.25, -3.7, 0, 3); this.col(11.5, 12.1, -4.25, -3.7, 0, 3);
    this.group('gate', 10, 0, -3.92, () => { for (let i = 0; i < 9; i++) this.box('rust', 0, -4.2 + i * .37, 0, 2.95, .35, .1); for (const x of [-1, 1]) { this.box('iron', x, -2.7, .08, .12, 3.4, .06); this.cyl('iron', x, -1.1, 2.1, 0, .025); } });
    // the winch
    this.group('wheel', 10, 1.05, -4.42, () => { const t = new THREE.TorusGeometry(.42, .028, 8, 34); this.put('iron', t); for (let i = 0; i < 3; i++) this.box('iron', 0, 0, 0, .82, .035, .03, { rz: i * Math.PI / 3 }); this.cyl('wood', .36, .03, .22, 0, .02); }); this.box('iron', 10, .6, -4.25, .5, 1.2, .16); this.col(9.7, 10.3, -4.4, -4.1, 0, 1.4); this.lantern('lampB', 10.9, 2.15, -4.0);
    this.box('iron', 14.4, .5, -5.75, .6, 1, .4); this.col(14.1, 14.7, -5.98, -5.5, 0, 1); this.group('page3', 14.4, 1.012, -5.72, () => { this.box('paper', 0, 0, 0, .2, .004, .28, { ry: .4 }); this.cyl('iron', .02, .0, .05, .02, .035); });
    const foam = new THREE.PlaneGeometry(2.9, 7, 14, 40); foam.rotateX(-Math.PI / 2); this.foam = new THREE.Mesh(foam, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, k: { value: 0 } }, vertexShader: 'uniform float t,k; varying vec2 v; void main(){ v=uv; vec3 p=position; float d=1.-uv.y; p.y+=k*(.55*exp(-pow((1.-d)*4.-.4,2.))+.12*sin(p.x*7.+t*13.)*sin(p.z*5.-t*17.)); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }', fragmentShader: 'uniform float t,k; varying vec2 v; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); } void main(){ float a=n(vec2(v.x*9.,v.y*14.+t*7.))*n(vec2(v.x*21.,v.y*30.+t*11.))*2.2; a*=smoothstep(0.,.5,v.y)*smoothstep(0.,.12,v.x)*smoothstep(1.,.88,v.x); gl_FragColor=vec4(vec3(.20,.24,.22),a*k); }' })); this.foam.position.set(10, W3 + .05, -.4); this.foam.rotation.y = Math.PI; this.foam.renderOrder = 7; this.foam.visible = false; this.scene.add(this.foam);
  }
  outside() {
    this.boat(); const g = new THREE.PlaneGeometry(90, 70, 40, 30); g.rotateX(-Math.PI / 2); g.translate(0, -6.4, 0); this.put('mud', g);
    this.box('mud', 0, -3.4, 34, 100, 4.6, 8, { s: 4 }); this.box('mud', 0, -3.4, -34, 100, 4.6, 8, { s: 4 }); this.box('mud', -15, -3.2, -6, 13, 5.4, 26, { s: 4 }); this.box('mud', 42, -3.4, 0, 10, 4.6, 70, { s: 4 });
    for (const [x, z, h, k] of [[-12, 2, 7, 1.2], [-13, -9, 8, 1.2], [-17, -3, 9, 1.3], [-11, -15, 7, 1.1], [-16, 28, 9, 1.4], [2, 29, 8, 1.4], [14, 30, 9, 1.5], [28, 28, 8, 1.4], [38, 6, 8, 1.4], [38, -8, 9, 1.4], [30, -31, 9, 1.5], [12, -31, 8, 1.4], [-2, -31, 9, 1.4]]) this.palm(x, z, h - 1, k);
    this.group('kids', 24.6, -3.15, -5.1, () => { for (let i = 0; i < 11; i++) this.kid(-2.6 + (i % 6) * 1.0 + (i > 5 ? .5 : 0), 0, i > 5 ? -1.1 : 0, .96 + ((i * 37) % 9) * .012); }).rotation.y = -Math.PI / 2; this.dyn.kids.visible = false;
  }
}
