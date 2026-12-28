// Nuan, who went under the house to save things from the flood in B.E. 2526.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { flood, U } from './gfx.js';
import data from './ghostdata.js';

const SWAY = `float sw=max(0.,1.35-position.y); transformed.x+=sin(uTime*2.1+position.y*4.2)*.075*sw*uSwim; transformed.z+=sin(uTime*1.7+position.y*3.1+1.)*.06*sw*uSwim;`;
let glb; export class Ghost {
  constructor(scene, o = {}) { this.o = { hair: 0x0a0908, tint: 0x747f78, ...o }; this.root = new THREE.Group(); this.root.visible = false; scene.add(this.root); this.uSwim = { value: 1 }; this.pos = this.root.position; this.mode = 'off'; this.yaw = 0; this.speed = 0; this.seen = 0; this.wake = 0; this.v = new THREE.Vector3(); this.reach = 0; }
  async load() {
    const g = await (glb ||= new GLTFLoader().parseAsync(Uint8Array.from(atob(data), c => c.charCodeAt(0)).buffer, '')), get = n => g.scene.getObjectByName(n).geometry;
    const skin = flood(new THREE.MeshStandardMaterial({ vertexColors: true, color: this.o.tint, roughness: 1, envMapIntensity: 0 }), { stain: 0, vert: SWAY, vertHead: 'uniform float uSwim;', uniforms: { uSwim: this.uSwim } });
    const still = flood(new THREE.MeshStandardMaterial({ vertexColors: true, color: this.o.tint, roughness: .42 }), { stain: 0 });
    this.fig = new THREE.Group(); this.fig.position.y = -1.2; this.tilt = new THREE.Group(); this.tilt.add(this.fig); this.root.add(this.tilt);
    const body = new THREE.Mesh(get('body'), skin); this.head = new THREE.Group(); this.head.position.set(0, 1.42, -.02); const h = new THREE.Mesh(get('head'), still); h.position.set(0, -1.42, .02); this.head.add(h); this.fig.add(body, this.head);
    this.arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(.165 * s, 1.345, -.02); const a = new THREE.Mesh(get('arm'), still); a.scale.x = -s; p.add(a); this.fig.add(p); return p; });
    this.hair(); this.root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } });
    this.hand = new THREE.Mesh(get('arm'), still); this.hand.visible = false; this.root.parent.add(this.hand);
  }
  hair() {
    const gs = []; let s = 3; const R = (a, b) => { s = (s * 16807) % 2147483647; return a + s / 2147483647 * (b - a); };
    for (let i = 0; i < 230; i++) {
      const th = R(0, 6.283), ph = R(0, 1.32), nx = Math.sin(ph) * Math.cos(th), ny = Math.cos(ph), nz = Math.sin(ph) * Math.sin(th);
      if (nz > .62 && ny < .62) continue;                                   // leave most of the face open
      const root = [nx * .084, .185 + ny * .102, .003 + nz * .102], L = R(.55, 1.05), n = 11, w = R(.007, .016), g = new THREE.PlaneGeometry(1, 1, 1, n), p = g.attributes.position, fl = new Float32Array(p.count * 3), front = nz > .25; let a0 = Math.atan2(nz, nx); if (nz > 0) a0 = nx > 0 ? Math.min(a0, .52 + (i % 5) * .07) : Math.max(a0, Math.PI - .46 - (i % 7) * .06);
      for (let k = 0; k < p.count; k++) {
        const t = .5 - p.getY(k), side = p.getX(k) * w * (1 - t * .6), out = .035 * Math.min(1, t * 5) + .02 * Math.sin(t * 5 + i), tx = -Math.sin(a0) * side, tz = Math.cos(a0) * side, fall = Math.max(0, t - .06) * L;
        const bx = nx * .02 + Math.cos(a0) * (out + (ny > .5 ? Math.min(t * 6, 1) * .055 : 0)), bz = nz * .02 + Math.sin(a0) * (out + (ny > .5 ? Math.min(t * 6, 1) * .065 : 0));
        p.setXYZ(k, root[0] + bx + tx + (front ? Math.sign(nx || 1) * t * .04 : 0), root[1] + .02 * Math.min(1, t * 8) - fall, root[2] + bz + tz + (front ? .0 : -.02 * t));
        const sp = t * L; fl[k * 3] = root[0] + nx * .03 + Math.cos(a0) * sp * .52 + tx; fl[k * 3 + 1] = root[1] + ny * .03 - sp * .50 + sp * sp * .1; fl[k * 3 + 2] = root[2] + nz * .02 + sp * (.30 + .30 * Math.sin(a0)) + tz;
      }
      g.setAttribute('fl', new THREE.BufferAttribute(fl, 3)); g.setAttribute('k', new THREE.BufferAttribute(new Float32Array(p.count).map((_, k) => .5 - (.5 - Math.floor(k / 2) / n)), 1)); g.computeVertexNormals(); gs.push(g);
    }
    const m = flood(new THREE.MeshStandardMaterial({ color: this.o.hair, roughness: .58, side: THREE.DoubleSide }), { stain: 0, vertHead: 'attribute vec3 fl; attribute float k; uniform float uSwim;', uniforms: { uSwim: this.uSwim }, vert: 'transformed=mix(position,fl,uSwim); transformed+=vec3(sin(uTime*1.6+fl.x*9.+k*4.),cos(uTime*1.2+fl.z*8.+k*3.),sin(uTime*1.4+fl.y*7.))*.05*k*(.12+uSwim);' });
    this.head.add(new THREE.Mesh(mergeGeometries(gs), m));
  }
  /** 'swim': on her back just under the surface, face up. 'stand': upright. */
  pose(p, t = 1) {
    const sw = p === 'swim'; this.tilt.rotation.x += ((sw ? -Math.PI / 2 : 0) - this.tilt.rotation.x) * t; this.uSwim.value += ((sw ? 1 : .12) - this.uSwim.value) * t; const time = U.uTime.value;
    this.arms.forEach((a, i) => { const s = i ? 1 : -1, r = this.reach; const X = sw ? .35 + r * .9 + Math.sin(time * 1.3 + i * 2) * .22 : Math.PI - (.15 + r * 1.45), Z = sw ? -s * (.5 - r * .25 + Math.sin(time * 1.1 + i) * .15) : s * (.10 - r * .05); a.rotation.x += (X - a.rotation.x) * t; a.rotation.z += (Z - a.rotation.z) * t; });
    this.head.rotation.x += ((sw ? -.28 : .06) - this.head.rotation.x) * t; this.head.rotation.z = Math.sin(time * .7) * .10;
  }
  show(mode, x, y, z, yaw = 0, pose = 'swim') { this.mode = mode; this.root.visible = true; this.pos.set(x, y, z); this.yaw = yaw; this.root.rotation.y = yaw; this.pose(pose, 1); }
  off() { this.mode = 'off'; this.root.visible = false; this.root.rotation.z = 0; }
  /** upright, feet at y */
  walk(tx, tz, speed, dt, y) {
    const dx = tx - this.pos.x, dz = tz - this.pos.z, d = Math.hypot(dx, dz); if (d > .05) { let e = Math.atan2(dx, dz) - this.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); this.yaw += e * Math.min(1, dt * 5); const st = Math.min(d, speed * dt); this.pos.x += dx / d * st; this.pos.z += dz / d * st; }
    this.step = (this.step || 0) + dt * speed * 2.4; this.pos.y += (y + 1.2 + Math.abs(Math.sin(this.step)) * .04 - this.pos.y) * Math.min(1, dt * 6); this.root.rotation.y = this.yaw; this.root.rotation.z = Math.sin(this.step) * .05; this.pose('stand', Math.min(1, dt * 5)); return d < .2;
  }
  /** swim towards a point; true on arrival */
  swim(tx, tz, speed, dt, depth, water) {
    const dx = tx - this.pos.x, dz = tz - this.pos.z, d = Math.hypot(dx, dz); this.speed += (speed - this.speed) * Math.min(1, dt * 1.6);
    if (d > .05) { const y = Math.atan2(-dx, -dz); let e = y - this.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); this.yaw += e * Math.min(1, dt * 3); const st = Math.min(d, this.speed * dt * (.45 + .55 * Math.max(0, Math.cos(e)))); this.pos.x += dx / d * st; this.pos.z += dz / d * st; }
    this.pos.y += (U.uWater.value - depth - this.pos.y) * Math.min(1, dt * 3); this.root.rotation.y = this.yaw; this.pose('swim', Math.min(1, dt * 4));
    if ((this.wake -= dt) < 0) { this.wake = .55 / Math.max(.5, this.speed); water.ripple(this.pos.x - Math.sin(this.yaw) * .4, this.pos.z - Math.cos(this.yaw) * .4, .22 + .16 * this.speed); }
    return d < .15;
  }
}
