import * as THREE from 'three';
import { Film, TIERS, U, coarse, tex, roofs, sharpen } from './gfx.js';
import { Water } from './water.js';
import { Weather } from './kit.js';
import { Ghost } from './ghost.js';
import { Sound } from './audio.js';
import { makeScares } from './scares.js';
import { LINES, WHO } from './script.js';
import { makeBag } from './bag.js';
import { makeCut } from './cut.js';
import { makeTally, ENDS } from './tally.js';
import { chapter1 } from './ch1.js';
import { chapter2 } from './ch2.js';
import { chapter3 } from './ch3.js';

// The engine: player, camera, voices, saving, screens. Everything that belongs to one place lives in ch1.js, ch2.js and ch3.js.
// Phases 0-8 are chapter 1, 10-14 chapter 2, 20-24 chapter 3. L is the loaded chapter.
const $ = i => document.getElementById(i), V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('namkhuen.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('namkhuen.' + k, JSON.stringify(v)); } catch { } } };
// the checkpoint lives in memory; storage is only a copy, because it may be blocked or full
const SPAWNS = {}; // filled from the chapters; only these phases are checkpoints
let ck; const save = { get() { if (ck === undefined) { const s = store.get('save', null); ck = s && SPAWNS[s.phase] ? { phase: s.phase, answered: !!s.answered, bag: { ...s.bag }, run: s.run } : null; } return ck; }, set(v, run = tally.id) { ck = v && { ...v, run }; store.set('save', ck); } }, tally = makeTally(store);
const opt = Object.assign({ mark: true, vol: .9, bright: 1.15, sens: 1, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, q: coarse ? 'low' : 'high' }, store.get('opt', {}));
if (!TIERS[opt.q]) opt.q = 'mid';
if (coarse) document.body.classList.add('touch');

sharpen(TIERS[opt.q].aniso);
const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: false, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.NoToneMapping; renderer.info.autoReset = true;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(66, innerWidth / innerHeight, .06, 70); cam.rotation.order = 'YXZ'; scene.add(cam); scene.background = new THREE.Color(.004, .006, .008); scene.fog = new THREE.FogExp2(new THREE.Color(.006, .009, .012), .045);
const film = new Film(renderer, opt.q), snd = new Sound(); let world, water, ghost, yai, cast = [], S, weather, L; // cast: Nuan, Maen, and their two doubles
const torch = new THREE.SpotLight(0xfff0d4, 62, 26, .60, .55, 1.55); torch.castShadow = true; torch.shadow.bias = -.0009; torch.shadow.normalBias = .02; torch.shadow.camera.near = .15; torch.shadow.mapSize.setScalar(TIERS[opt.q].shadow); scene.add(torch, torch.target);
const bounce = new THREE.PointLight(0xffe2b8, 0, 6, 1.6); scene.add(bounce);
// the same few lights serve every chapter, so changing chapter never recompiles the materials
const rig = { hemi: new THREE.HemisphereLight(0x5f7f8c, 0x1a1712, .22), moon: new THREE.DirectionalLight(0x8fb4d0, .14), a: new THREE.PointLight(0xff9a45, 0, 9, 1.7), b: new THREE.PointLight(0xff8a3c, 0, 6, 1.8), c: new THREE.PointLight(0xa9c4cf, 0, 26, 1.1) }; rig.moon.position.set(-8, 14, 12); scene.add(...Object.values(rig));

const P = { pos: V(0, 0, 5), eye: 1.58, y: 0, vy: 0, yaw: 0, pitch: 0, step: 0, bob: 0, on: true, lamp: 1, speed: 0, depth: 0, surf: null, air: 1, sx: 0, sz: 0 };
const G = { phase: 0, play: false, busy: false, answered: false, t: 0, lt: 0, fear: 0, lines: [], ev: {}, timers: [], hold: 0, target: null, alert: 0, noise: V(0, 0, 0), goal: '', goalT: 0, dead: false, cine: null, bag: {}, fails: 0 };
const key = {}, stick = { x: 0, y: 0 }; let useHeld = false, usedOnce = false, tapped = false, lockAt = 0, noLock = coarse;
const press = () => { useHeld = true; usedOnce = false; tapped = true; }; // a quick tap can start and end between two frames, so it is remembered

// ---------- time helpers: everything runs on game time, so pausing really pauses
const after = (s, fn) => G.timers.push({ t: G.t + s, fn });
const once = k => G.ev[k] ? false : (G.ev[k] = true);
// ---------- lines and subtitles. G.lt is their clock: it also runs while reading a paper or turning the lock, as the voice does
let subT = 0, talk = null;
function say(id, at) { return new Promise(res => { G.lines.push({ id, at, res }); }); }
function think(text, s = 0) { $('sub').className = 'on'; $('sub').textContent = text; subT = G.lt + (s || 1.6 + text.length * .065); }
function runLines() {
  if (talk && G.lt > talk.end) { const r = talk.res; talk = null; $('sub').classList.remove('on'); r(true); }
  if (!talk && G.lines.length) { const l = G.lines.shift(), [who, text] = LINES[l.id]; talk = { ...l, end: G.lt + 1.6 + text.length * .07 }; const me = talk; $('sub').className = 'on ' + who; $('sub').innerHTML = `<em>${WHO[who]}</em>`; $('sub').append(text); subT = 0; const at = typeof l.at === 'function' ? l.at() : l.at; snd.line(l.id, at, () => talk === me).then(d => { if (d && talk === me) talk.end = G.lt + Math.max(d + .15, 1.2); }); }
  if (!talk && subT && G.lt > subT) { subT = 0; $('sub').classList.remove('on'); }
}
function hush() { const cut = [talk, ...G.lines]; G.lines.length = 0; talk = null; for (const l of cut) l?.res(false); try { snd.now?.stop(); } catch { } $('sub').className = ''; subT = 0; }
// ---------- goals
const goalOf = () => L.goalNow?.(G.phase) ?? L.goals[G.phase];
let bag; function goal() { bag?.goal(); }
// ---------- chapters and phases. A phase can be entered live or restored from a save.
const chapterOf = n => n < 10 || n === 30 ? 1 : n < 20 ? 2 : 3; let chapters;
function load(id, fresh) {
  if (L?.id === id && !fresh) return; world?.dispose(); L?.unload?.(); L = chapters[id]; world = L.build(); roofs(L.roof); U.uMurk.value = L.murk ?? 1.35; for (const k of ['a', 'b', 'c']) rig[k].intensity = 0; for (const g of cast) g.off(); S?.reset(); water.set(water.level);
}
function keep() { if (SPAWNS[G.phase]) save.set({ phase: G.phase, answered: G.answered, bag: { ...G.bag } }); }
function setPhase(n, restore) {
  load(chapterOf(n)); G.phase = n; keep(); L.phase?.(n);
  if (restore) {
    for (const g of cast) { g.off(); g.m = null; } S.reset(); G.dark = 0; G.alert = 0; G.wp = null; G.hole = G.cut = G.shake = G.face = 0; G.hs = null; P.air = 1; P.sunk = false; G.bub = 0; L.restore(n);
    const s = SPAWNS[n]; P.pos.set(s[0], 2, s[1]); P.yaw = s[2]; P.pitch = 0; const y = s[3] ?? 9; ground(y); P.y = P.pos.y = P.eyeY = P.surf ?? 0; P.vy = P.sx = P.sz = P.speed = 0; P.depth = Math.max(0, U.uWater.value - P.y); P.on = true;
    for (const k of Object.keys(G.ev)) { const m = /^p(\d+)/.exec(k); if (m && +m[1] >= n) delete G.ev[k]; }
    L.restored?.(n); bag?.reset();
  }
  goal();
}
function restart(n) { hush(); G.timers.length = 0; G.dead = false; G.cine = null; G.fear = 0; G.busy = false; G.hold = 0; choice(null); film.f.fade.value = 0; film.f.under.value = 0; film.f.red.value = 0; ghost.hand.visible = false; weather.rainM.visible = true; dawn(0); P.eye = 1.58; cam.rotation.z = 0; $('hud').hidden = false; setPhase(n, true); }
const sky = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, transparent: true, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); }', fragmentShader: `uniform float k; varying vec3 d; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  void main(){ vec3 v=normalize(d); float y=max(v.y,0.); vec3 c=mix(vec3(.36,.21,.115),vec3(.10,.12,.14),smoothstep(0.,.55,y)); vec2 p=v.xz/(y+.16); float cl=n(p*1.3)*.55+n(p*3.1)*.3+n(p*7.)*.15; c=mix(c,vec3(.17,.12,.10),smoothstep(.42,.75,cl)*.7*smoothstep(.0,.12,y)); float s=max(dot(v,normalize(vec3(1.,.10,.16))),0.); c+=vec3(1.,.52,.20)*(pow(s,18.)*.22+pow(s,220.)*.9); gl_FragColor=vec4(c,k); }` })); sky.visible = false; sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
/** 0 = this night, 1 = morning */
function dawn(k) { const c = (a, b) => a + (b - a) * k; scene.background.setRGB(c(.004, .30), c(.006, .20), c(.008, .13)); scene.fog.color.setRGB(c(.006, .24), c(.009, .17), c(.012, .12)); scene.fog.density = c(.045, .020); rig.moon.color.setRGB(c(.27, 1), c(.46, .48), c(.63, .20)); rig.moon.position.set(c(-8, 5), c(14, 4), c(12, 26)); rig.dawn = k; const s = scene.background; U.uSky.value.setRGB(k ? s.r * .82 : .0055, k ? s.g * .82 : .0085, k ? s.b * .86 : .0115); sky.visible = k > 0; sky.material.uniforms.k.value = k; }

// ---------- world queries
function ground(from) { // highest standable surface within a step of the feet
  let best = null, tag = null; const { x, z } = P.pos; for (const f of world.floors) { if (x < f.x0 || x > f.x1 || z < f.z0 || z > f.z1) continue; const y = f.ramp ? f.ramp(z, x) : f.y; if (y <= from + .60 && (best === null || y > best)) { best = y; tag = f.tag; } } P.surf = best; P.tag = tag; return best;
}
function push(p, r, y0, y1, skipLow) { for (let k = 0; k < 2; k++) for (const c of world.cols) { if (!c.on || c.y1 + (c.rail ? 1.2 : 0) <= y0 || c.y0 >= y1 || (skipLow && c.y1 < 1.2)) continue; const nx = clamp(p.x, c.x0, c.x1), nz = clamp(p.z, c.z0, c.z1), dx = p.x - nx, dz = p.z - nz, d = dx * dx + dz * dz; if (d >= r * r) continue; if (d > 1e-9) { const l = Math.sqrt(d); p.x = nx + dx / l * r; p.z = nz + dz / l * r; } else { const e = [p.x - c.x0 + r, c.x1 - p.x + r, p.z - c.z0 + r, c.z1 - p.z + r], m = Math.min(...e); m === e[0] ? p.x = c.x0 - r : m === e[1] ? p.x = c.x1 + r : m === e[2] ? p.z = c.z0 - r : p.z = c.z1 + r; } } }
/** nothing solid on the straight line from a to b. soft: how deep b itself may sit inside something (an item in a cabinet) */
function clear(a, b, ignore, soft = .12) {
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, len = Math.hypot(dx, dy, dz) || 1e-6;
  for (const s of L.slabs || []) if ((a.y > s[4]) !== (b.y > s[4] - .05)) { const t = clamp((s[4] - a.y) / (dy || 1e-6), 0, 1), x = a.x + dx * t, z = a.z + dz * t; if (x > s[0] && x < s[1] && z > s[2] && z < s[3]) return false; }
  for (const c of world.cols) {
    if (!c.on || c === ignore || c.y1 - c.y0 <= 1.5) continue; let t0 = 0, t1 = 1, ok = true;
    for (const [p, d, lo, hi] of [[a.x, dx, c.x0, c.x1], [a.y, dy, c.y0, c.y1], [a.z, dz, c.z0, c.z1]]) { if (Math.abs(d) < 1e-7) { if (p <= lo || p >= hi) { ok = false; break; } continue; } let u = (lo - p) / d, v = (hi - p) / d; if (u > v) [u, v] = [v, u]; if (u > t0) t0 = u; if (v < t1) t1 = v; if (t0 >= t1) { ok = false; break; } }
    if (ok && !(t1 >= 1 && (1 - t0) * len < soft)) return false;
  } return true;
}

// ---------- things to use: each chapter lists its own
function pick() {
  let best = null, bs = .80; const e = cam.position, f = V(0, 0, -1).applyQuaternion(cam.quaternion), d = V(0, 0, 0); for (const t of L.things) { if (t.when && !t.when()) continue; d.subVectors(t.p, e); const l = d.length(); if (l > t.r + .25) continue; const s = d.normalize().dot(f) + (l < .7 && !t.flat ? .1 : 0); if (s > bs && clear(e, t.p, null, t.deep || .45)) { bs = s; best = t; } } return best;
}

// ---------- a question with two answers and a clock
function choice(done, o = {}) {
  if (!done) { G.ask = null; $('choice').hidden = true; return; } const secs = o.secs || 7; G.ask = { t: G.t + secs, secs, done }; const c = $('choice'); c.firstElementChild.textContent = o.ask || 'เสียงใต้น้ำเรียกชื่อคุณ'; c.hidden = false;
}
function answer(a) { const k = G.ask; if (!k) return; choice(null); k.done(a); }
function die(why, who = ghost) {
  if (G.dead) return; G.dead = true; G.fails++; tally.died(); G.busy = true; G.timers.length = 0; hush(); choice(null); G.fear = 1; const f = V(-Math.sin(P.yaw), 0, -Math.cos(P.yaw)); G.dieT = 0; P.pitch = 0; if (who !== ghost) ghost.off();
  const w = Math.max(U.uWater.value, P.y + .1), sunk = cam.position.y < U.uWater.value; S.reset(); if (who !== yai) yai.off(); who.show('grab', cam.position.x + f.x * .9, w - 1.1, cam.position.z + f.z * .9, Math.atan2(-f.x, -f.z), 'grab'); snd.play('shriek' + (who.old ? 1 : 0), { v: 1, rev: .5 }); snd.play('stab', { v: .9 }); snd.play('sting', { v: .7 }); snd.steps('wade', { v: 1 });
  $('deadTip').textContent = why; G.cine = dt => { G.dieT += dt; const t = G.dieT; S.stick(who, lerp(.95, .37, clamp(t * 4.5, 0, 1)) - .03 * Math.sin(t * 9), Math.min(1, .25 + t * 4)); film.f.red.value = clamp((t - .5) * .5, 0, .35); if (t > .75) { const d = sunk ? .35 : 2.6; cam.position.y -= dt * d; cam.updateMatrixWorld(); if (cam.position.y < U.uWater.value) film.f.under.value = 1; } if (t > 1.5) film.f.fade.value = clamp(1 - (t - 1.5) * 1.3, 0, 1); if (t > 2.5) { G.cine = null; G.play = false; who.off(); unlock(); show('dead'); } };
}
// ---------- her mind. A chapter gives nav: { room(p), doors: [{a,b,x,z,nx,nz}], wander: {room: [[x,z]...]} }; nx,nz points from a to b
function route(from, to, nav = L.nav) {
  const { room, doors } = nav, a = room(from), b = room(to); if (a === b || !a || !b) return to; const seen = { [a]: null }, q = [a];
  while (q.length && !(b in seen)) { const r = q.shift(); for (const d of doors) { const n = d.a === r ? d.b : d.b === r ? d.a : null; if (n && !(n in seen)) { seen[n] = [r, d]; q.push(n); } } } if (!(b in seen)) return to;
  let r = b; while (seen[r][0] !== a) r = seen[r][0]; const d = seen[r][1], s = d.a === a ? 1 : -1, near = Math.abs((from.x - d.x) * d.nz) + Math.abs((from.z - d.z) * d.nx) < .3; return near ? V(d.x + d.nx * .5 * s, 0, d.z + d.nz * .5 * s) : V(d.x - d.nx * .35 * s, 0, d.z - d.nz * .35 * s);
}
/** where a mark for that spot belongs: on it, or on the next doorway along the way there */
function way(x, y, z, nav) { const t = route(P.pos, V(x, 0, z), nav); return t.x === x && t.z === z ? [x, y, z] : [t.x, P.y + 1.35, t.z]; }
function wander() { if (!G.wp || G.t > G.wpT || Math.hypot(G.wp.x - ghost.pos.x, G.wp.z - ghost.pos.z) < .5) { G.wpT = G.t + 14; const ks = L.nav.odds || Object.keys(L.nav.wander), r = L.nav.wander[ks[Math.random() * ks.length | 0]], p = r[Math.random() * r.length | 0]; G.wp = V(p[0], 0, p[1]); } return G.wp; }
/** nothing solid between her and you */
const reachable = p => clear(V(P.pos.x, P.y + 1, P.pos.z), V(p.x, P.y + 1, p.z));
/** she follows waves: walk in water and she comes, stand on something dry and she forgets */
function hunt(dt, o = {}) {
  const ease = Math.max(.5, .86 - .14 * G.fails); // she tires a little each time she wins
  const wet = P.depth > .1, d = Math.hypot(P.pos.x - ghost.pos.x, P.pos.z - ghost.pos.z), loud = wet && P.speed > .35;
  if (loud) { G.noise.copy(P.pos); G.alert = Math.min(1, G.alert + dt * ease * (o.ear ?? 1) * (P.speed > 1.5 ? 1.0 : o.soft ?? .5) * (d < 5 ? 1.3 : d < 9 ? .8 : .35) * (o.deaf ? L.nav.room(P.pos) === L.nav.room(ghost.pos) ? o.deaf : 0 : 1)); } else if (wet && d < 2.2) { G.alert = Math.min(1, G.alert + dt * .22); G.noise.copy(P.pos); } else G.alert = Math.max(0, G.alert - dt * .30);
  const t = V(0, 0, 0).copy(route(ghost.pos, G.alert > (o.deaf ? .5 : .12) ? G.noise : o.to || wander())), x0 = ghost.pos.x, z0 = ghost.pos.z, h = G.hs ||= { slow: 0, side: 0, dir: 1 }; if (h.side > 0) { h.side -= dt; const a = Math.atan2(t.x - x0, t.z - z0) + h.dir * 1.4; t.x = x0 + Math.sin(a) * 2; t.z = z0 + Math.cos(a) * 2; }
  ghost.reach = clamp(1.6 - d, 0, 1); ghost.att = G.alert; ghost.swim(t.x, t.z, lerp(o.slow ?? .58, o.top ?? (G.answered ? 1.85 : 1.6), G.alert) * ease, dt, .17, water); push(ghost.pos, .26, .1, .5); { const far = Math.hypot(t.x - x0, t.z - z0) > .6, went = Math.hypot(ghost.pos.x - x0, ghost.pos.z - z0); h.slow = far && went < .12 * dt ? h.slow + dt : Math.max(0, h.slow - dt); if (h.slow > .8) { h.slow = 0; h.side = .9 + Math.random() * .7; h.dir = -h.dir; } } // caught on furniture: go round it
  G.fear = Math.max(G.fear, clamp(1.15 - d / 5, 0, 1) * (.5 + .5 * G.alert)); if (wet && d < .80 && !S.covers() && L.canCatch() && reachable(ghost.pos)) die(L.tip(P));
}
/** the floor somebody else would stand on there */
function floorY(x, z, ref) { let b = null; for (const f of world.floors) { if (f.tag === 'isle' || f.tag === 'mud' || x < f.x0 || x > f.x1 || z < f.z0 || z > f.z1) continue; const y = f.ramp ? f.ramp(z, x) : f.y; if (y <= ref + .8 && y > ref - 2.6 && (b === null || y > b)) b = y; } return b; }
/** what is underfoot there: the floor's own tag wins, then the chapter's ground */
function surface(x, z, y) { let b = null, t = null; for (const f of world.floors) { if (x < f.x0 || x > f.x1 || z < f.z0 || z > f.z1) continue; const h = f.ramp ? f.ramp(z, x) : f.y; if (h <= y + .1 && (b === null || h > b)) { b = h; t = f; } } return t?.on || ({ mud: 'mud', conc: 'conc' })[t?.tag] || (L.stone?.({ x, y, z }) ? 'conc' : 'wood'); }
/** the torch fails for a moment; whoever stood there is gone when it comes back */
function blink(s) { G.dark = Math.max(G.dark || 0, s); }
/** is your light on that body? */
function lit(who, far = 9, cone = .91) { if (P.lamp < .5) return false; const d = V(who.pos.x, who.pos.y + .05, who.pos.z).sub(cam.position), l = d.length(); return l < far && d.normalize().dot(V(0, 0, -1).applyQuaternion(cam.quaternion)) > cone && clear(cam.position, V(who.pos.x, who.pos.y + .1, who.pos.z)); }
/** walk a body through the rooms towards a point, stepping aside when furniture is in the way */
function stalkTo(who, m, to, v, dt, pose) {
  const t = route(who.pos, to), x0 = who.pos.x, z0 = who.pos.z, y = floorY(x0, z0, who.pos.y - 1.2) ?? who.pos.y - 1.2; let tx = t.x, tz = t.z; if (m.side > 0) { m.side -= dt; const a = Math.atan2(tx - x0, tz - z0) + m.dir * 1.35; tx = x0 + Math.sin(a) * 2; tz = z0 + Math.cos(a) * 2; }
  who.walk(tx, tz, v, dt, y, pose); push(who.pos, .24, y + .25, y + 1.6); const went = Math.hypot(who.pos.x - x0, who.pos.z - z0); m.slow = went < v * dt * .3 && v > .2 ? (m.slow || 0) + dt : Math.max(0, (m.slow || 0) - dt); if (m.slow > .45) { m.slow = 0; m.side = .7 + Math.random() * .5; m.dir = m.dir === 1 ? -1 : 1; }
  if ((m.st = (m.st || 0) - v * dt) < 0) { m.st = .55; snd.foot(surface(x0, z0, y), Math.max(0, U.uWater.value - y), .5, { v: 1.1, damp: 1, at: [who.pos.x, y + .1, who.pos.z] }); if (U.uWater.value > y) water.ripple(who.pos.x, who.pos.z, .4); }
}
/** the old woman comes for you wherever you stand, dry or wet, but she cannot bear the light for long */
function creep(dt, who, o = {}) {
  const m = who.m ||= { lit: 0, gone: 0 }, d = Math.hypot(who.pos.x - P.pos.x, who.pos.z - P.pos.z);
  if (!who.root.visible && !(m.gone > 0)) m.gone = 4; // never hunts unseen
  if (m.gone > 0) {
    m.gone -= dt; if (who.root.visible) { m.run += dt; const a = Math.atan2(who.pos.x - P.pos.x, who.pos.z - P.pos.z); who.walk(who.pos.x + Math.sin(a) * 3, who.pos.z + Math.cos(a) * 3, 4.6, dt, floorY(who.pos.x, who.pos.z, who.pos.y - 1.2) ?? who.pos.y - 1.2, 'crawl'); push(who.pos, .24, who.pos.y - .9, who.pos.y + .3); if (m.run > .8) { blink(.14); who.root.visible = false; } }
    if (m.gone <= 0) { const all = Object.values(L.nav.creep || L.nav.wander).flat().map(p => V(p[0], 0, p[1])).filter(p => { const l = Math.hypot(p.x - P.pos.x, p.z - P.pos.z); return l > 4.5 && l < 13 && (!o.zone || o.zone(p)) && !clear(cam.position, V(p.x, P.y + 1.3, p.z)); }); if (!all.length) { m.gone = 2; return; } const p = all[Math.random() * all.length | 0], y = floorY(p.x, p.z, P.y) ?? P.y; who.show('creep', p.x, y + 1.2, p.z, Math.atan2(P.pos.x - p.x, P.pos.z - p.z), 'stand'); m.lit = 0; snd.play('bone', { v: .6, at: [p.x, y + 1, p.z] }); } return;
  }
  if (m.wait > 0) { m.wait -= dt; who.turn(Math.atan2(P.pos.x - who.pos.x, P.pos.z - who.pos.z), .1); who.jaw = .7; if (!lit(who, 8.5)) return; m.wait = 0; } // she looks at you first
  const on = lit(who, 8.5), need = o.need ?? 1.25; m.lit = Math.max(0, m.lit + (on ? dt : -dt * .4)); if (on && once('creepTip')) think('แกกลัวแสง ส่องค้างไว้แล้วแกจะหนี', 3.5);
  if (m.lit > need) { m.gone = o.gap || 17; m.run = 0; m.lit = 0; snd.play('shriek1', { v: .8, at: [who.pos.x, who.pos.y, who.pos.z] }); G.fear = Math.max(G.fear, .7); if (!talk && once('y17')) say('y17', [who.pos.x, 1.3, who.pos.z]); return; }
  if (on) { who.pose('stand'); who.reach = 1; who.vel = 0; who.jaw = .3 + m.lit * .5; who.fast = 3; } else { who.jaw = null; who.fast = 1; who.reach = clamp(1.9 - d * .8, 0, 1); const away = V(-Math.sin(P.yaw), 0, -Math.cos(P.yaw)).dot(V(who.pos.x - P.pos.x, 0, who.pos.z - P.pos.z).normalize()) < 0; stalkTo(who, m, P.pos, (o.speed ?? .95) * (away ? 1.35 : 1) * Math.max(.6, .95 - .11 * G.fails), dt, d < 2.4 ? 'run' : 'walk'); }
  G.fear = Math.max(G.fear, clamp(1.15 - d / 5.5, 0, 1) * (on ? .7 : 1)); if (d < .78 && !on && !S.covers() && Math.abs(who.pos.y - 1.2 - P.y) < .9 && reachable(who.pos)) die('นางแม้นกลัวแสง ส่องไฟฉายที่ตัวแกค้างไว้ราวหนึ่งวินาที แกจะร้องแล้วหนีไปพักใหญ่', who);
}
let cut, fl = 0, nextFl = 9; function flash(v) { fl = opt.calm ? v * .22 : v; }
// ---------- moving about
function move(dt) {
  let fx = (key.KeyD ? 1 : 0) - (key.KeyA ? 1 : 0) + stick.x, fz = (key.KeyW ? 1 : 0) - (key.KeyS ? 1 : 0) + stick.y; const l = Math.hypot(fx, fz); if (l > 1) { fx /= l; fz /= l; } const run = key.ShiftLeft || key.ShiftRight || Math.hypot(stick.x, stick.y) > .93;
  if (G.busy || G.hold > 0) fx = fz = 0;
  P.depth = Math.max(0, U.uWater.value - P.y); const drag = 1 - .52 * clamp(P.depth / .8, 0, 1), sp = (run ? 3.25 : 1.85) * drag, s = Math.sin(P.yaw), c = Math.cos(P.yaw), k = Math.min(1, dt * 9); P.sx += ((c * fx - s * fz) * sp - P.sx) * k; P.sz += ((-s * fx - c * fz) * sp - P.sz) * k;
  const ox = P.pos.x, oz = P.pos.z; P.pos.x += P.sx * dt; P.pos.z += P.sz * dt; push(P.pos, .25, P.y + .60, P.y + 1.6); const g = ground(P.y); const deep = g !== null && !L.deepOk?.() && U.uWater.value - g > 1.15 && g < P.y - .005; if (deep && once('deep')) think('น้ำลึกเกินไป ลงไปตอนนี้ไม่ได้'); if (g === null || deep) { P.pos.x = ox; P.pos.z = oz; ground(P.y); } const dist = Math.hypot(P.pos.x - ox, P.pos.z - oz); P.speed += (dist / Math.max(dt, .001) - P.speed) * Math.min(1, dt * 10);
  const f = P.surf ?? P.y; if (P.y > f + .02) { P.vy = Math.max(-5, P.vy - 12 * dt); P.y = Math.max(f, P.y + P.vy * dt); if (P.y === f && P.vy < -1.5) { snd.foot(surface(P.pos.x, P.pos.z, P.y), P.depth, 1, { v: 1.2 }); } } else { P.vy = 0; P.y += (f - P.y) * Math.min(1, dt * 9); }
  P.step += dist; P.bob += dist * 4.4; if (P.step > (run ? 1.05 : .78)) { P.step = 0; const wet = P.depth > .02; P.damp = wet ? 1 : Math.max(0, (P.damp || 0) - .07); snd.foot(surface(P.pos.x, P.pos.z, P.y), P.depth, run ? 1 : .4, { v: .8, lp: P.sunk ? 500 : 0, damp: P.damp }); if (P.depth > .05) water.ripple(P.pos.x, P.pos.z, run ? .8 : .45); }
  P.eyeY = (P.eyeY ?? P.y) + (P.y - (P.eyeY ?? P.y)) * Math.min(1, dt * 11); const b = Math.min(1, P.speed / 2); cam.position.set(P.pos.x + Math.cos(P.bob * .5) * .012 * b, P.eyeY + P.eye + Math.sin(P.bob) * .022 * b, P.pos.z);
  if (G.shake > 0) { G.shake -= dt * .35; const k = Math.max(0, G.shake) * (opt.calm ? .2 : 1); cam.position.x += Math.sin(G.t * 47) * .008 * k; cam.position.y += Math.sin(G.t * 39) * .010 * k; }
  if (L.dive) breathe(dt);
}
function breathe(dt) { // under water there is one breath
  const sunk = cam.position.y < U.uWater.value - .015; if (sunk && !P.sunk) { snd.play('splash', { v: .5 }); G.bub = .6; } if (!sunk && P.sunk) { snd.play(P.air < .55 ? 'gasp' : 'splash', { v: .8 }); water.ripple(P.pos.x, P.pos.z, .9); } P.sunk = sunk;
  P.air = clamp(P.air + (sunk ? -dt / L.dive : dt * .45), 0, 1); film.f.under.value += ((sunk ? 1 : 0) - film.f.under.value) * Math.min(1, dt * 9); if (sunk) { G.fear = Math.max(G.fear, clamp(.55 - P.air, 0, .5) * 1.7); if ((G.bub -= dt) < 0) { G.bub = 1.1 + Math.random(); snd.play('bubble', { v: .35 }); } if (P.air <= 0) die('หายใจไม่ทัน โผล่ขึ้นมาพักบนแท่นวาล์วหรือบันได แล้วค่อยลงใหม่'); }
}
const tmp = V(0, 0, 0), tq = new THREE.Quaternion();
function lights(dt) {
  if (G.film) { fl = Math.max(0, fl - dt * (fl > .4 ? 2.6 : .9)); U.uFlash.value = fl * (opt.calm ? 1 : .55 + .45 * Math.sign(Math.sin(U.uTime.value * 34))); return cut.light(U.uTime.value, U.uFlash.value); }
  const t = U.uTime.value; tq.copy(cam.quaternion); torch.lag ||= tq.clone(); torch.lag.slerp(tq, 1 - Math.exp(-dt * 13)); const f = tmp.set(0, 0, -1).applyQuaternion(torch.lag); torch.position.copy(cam.position).add(V(.20, -.17, .02).applyQuaternion(cam.quaternion)); torch.target.position.copy(torch.position).addScaledVector(f, 5);
  G.dark = Math.max(0, (G.dark || 0) - dt); P.lamp += ((P.on ? G.dark ? opt.calm ? .55 : 0 : 1 : 0) - P.lamp) * Math.min(1, dt * (opt.calm ? 7 : G.dark ? 60 : 24)); const nerv = G.fear > .55 && !opt.calm ? (Math.sin(t * 41) + Math.sin(t * 17.3) > 1.15 ? .35 : 1) : 1, I = P.lamp * nerv; { let r = 6; for (let i = 1; i < 14; i++) { const l = i * .42, x = cam.position.x + f.x * l, y = cam.position.y + f.y * l, z = cam.position.z + f.z * l; if (y < Math.max(P.surf ?? -9, -9) || world.cols.some(c => c.on && x > c.x0 - .05 && x < c.x1 + .05 && z > c.z0 - .05 && z < c.z1 + .05 && y > c.y0 && y < c.y1)) { r = l; break; } } P.near = (P.near ?? 3) + (r - (P.near ?? 3)) * Math.min(1, dt * 5); } for (const g of cast) if (g.root.visible) { const d = Math.hypot(g.pos.x - cam.position.x, g.pos.z - cam.position.z); if (d < 1.6 && g.mode !== 'hunt') P.near = Math.min(P.near, .8); } const near = lerp(.10, 1, clamp((P.near - .45) / 3.4, 0, 1)); torch.intensity = 78 * I * near; U.uTI.value = I; U.uTP.value.copy(torch.position); U.uTD.value.copy(f);
  bounce.position.copy(cam.position).addScaledVector(f, 1.5); bounce.intensity = (.35 + .3 * near) * I; bounce.distance = 6; if (G.face > 0) { G.face -= dt; torch.intensity *= .10; bounce.position.copy(cam.position).add(V(-.10, .16, .02).applyQuaternion(cam.quaternion)); bounce.intensity = .55; bounce.distance = 2.5; } /* a face this close is lit from the camera, or its own hair would shade it */ const fk = .82 + .12 * Math.sin(t * 9.1) * Math.sin(t * 5.3) + .06 * Math.sin(t * 23); L.light(rig, t, fk, dt);
  if ((nextFl -= dt) < 0 && !rig.dawn) { nextFl = 14 + Math.random() * 22; flash(.5 + Math.random() * .5); snd.play('thunder', { v: .25 + Math.random() * .3, delay: .7 + Math.random() * 1.8, rate: .8 + Math.random() * .3 }); } fl = Math.max(0, fl - dt * (fl > .4 ? 2.6 : .9)); const F = fl * (opt.calm ? 1 : .55 + .45 * Math.sign(Math.sin(t * 34))), D = rig.dawn || 0; U.uFlash.value = F + D * .55; const out = L.outside(cam.position) || (G.cine && !G.dead); rig.hemi.intensity = .22 + (L.lift?.() || 0) + F * (out ? 2.2 : .5) + D * 1.5; rig.moon.intensity = .14 + F * (out ? 5 : .6) + D * 2.2;
}
const ease = x => x * x * (3 - 2 * x);
// ---------- screens
const sheets = ['load', 'title', 'cards', 'paper', 'lock', 'bag', 'pause', 'help', 'dead', 'end']; let open = 'load', paperBack = null, dropTouch = () => { };
const frozen = () => open === 'pause' || open === 'help' || open === 'bag' || open === 'paper' && !!paperBack; // voices, rain and clocks all stop; a paper read on the spot only stops the danger
function show(id) { open = id; for (const s of sheets) { $(s).classList.toggle('show', s === id); $(s).inert = s !== id; } const inGame = !id; $('hud').hidden = !(G.play && !G.film && (inGame || id === 'paper' && !paperBack || id === 'lock')); $('touch').hidden = !(coarse && G.play && !G.film && inGame); if (id) { for (const k in key) key[k] = false; stick.x = stick.y = 0; useHeld = tapped = false; G.hold = 0; dropTouch(); } $('sub').style.visibility = id && frozen() ? 'hidden' : ''; }
function lockMouse() { if (coarse) return; lockAt = performance.now(); try { const r = $('view').requestPointerLock(); r?.catch?.(() => { }); } catch { noLock = true; } } function unlock() { if (document.pointerLockElement) document.exitPointerLock(); }
let paperT = 0; function paper(html, then) { paperBack = then || null; $('paper').firstElementChild.innerHTML = html; paperT = performance.now(); unlock(); show('paper'); if (!then) snd.play('click', { v: .3, rate: .5 }); }
$('paper').onclick = () => { if (performance.now() - paperT > 350) back(); };
function back() { if (open === 'paper' && paperBack) { const f = paperBack; paperBack = null; return f(); } show(null); if (!document.hidden && !turned.matches) snd.wake(); lockMouse(); }
const dial = [0, 0, 0], TH = '๐๑๒๓๔๕๖๗๘๙'; dial.forEach((_, i) => { const d = document.createElement('div'), b = document.createElement('b'), mk = (t, s, l) => { const e = document.createElement('button'); e.textContent = t; e.setAttribute('aria-label', `${l}หลักที่ ${i + 1}`); e.onclick = () => { dial[i] = (dial[i] + s + 10) % 10; b.textContent = TH[dial[i]]; snd.play('click', { v: .5 }); }; return e; }; b.textContent = TH[0]; d.append(mk('▲', 1, 'เพิ่ม'), b, mk('▼', -1, 'ลด')); $('dials').append(d); });
let lk = null; function lockOpen(code, title, done) { lk = { code, done }; dial.fill(0); document.querySelectorAll('#dials b').forEach(b => b.textContent = TH[0]); $('lockT').textContent = title; unlock(); show('lock'); }
$('lockTry').onclick = () => { if (dial.join('') === lk.code) { back(); lk.done(); } else { snd.play('knock', { v: .35, rate: 2.4 }); $('lock').classList.remove('no'); void $('lock').offsetWidth; $('lock').classList.add('no'); } }; $('lockX').onclick = back;
function pause() { if (!G.play || open || G.cine) return; unlock(); $('pTitle').textContent = 'หยุดพัก'; $('resume').textContent = 'เล่นต่อ'; $('resume').hidden = $('toTitle').hidden = false; show('pause'); snd.hold(); }
$('resume').onclick = () => { snd.wake(); if (G.play) back(); else show('title'); }; $('toTitle').onclick = () => { snd.wake(); toTitle(); };
document.querySelector('.opt').onclick = () => { $('pTitle').textContent = 'ตั้งค่า'; $('resume').textContent = 'กลับ'; $('toTitle').hidden = true; show('pause'); };
// how the buttons work: opens on the device in hand, the other one is a tap away
let helpFrom = 'title', helpBtn = null; function helpFor(h) { $('helpPc').hidden = h !== 'pc'; $('helpTouch').hidden = h !== 'touch'; document.querySelectorAll('#help .tabs button').forEach(b => { b.classList.toggle('on', b.dataset.h === h); b.setAttribute('aria-pressed', b.dataset.h === h); }); $('help').scrollTop = 0; }
document.querySelectorAll('.how').forEach(b => b.onclick = () => { helpFrom = open; helpBtn = b; helpFor(coarse ? 'touch' : 'pc'); show('help'); document.querySelector('#help .tabs .on').focus({ preventScroll: true }); }); document.querySelectorAll('#help .tabs button').forEach(b => b.onclick = () => helpFor(b.dataset.h)); const helpClose = () => { show(helpFrom); helpBtn?.focus({ preventScroll: true }); }; $('helpX').onclick = helpClose;
$('again').onclick = () => { begin(save.get()?.phase || 0); }; $('replay').onclick = () => toTitle(); $('redo').onclick = () => begin(23);
const saveOpt = () => { store.set('opt', opt); snd.setVol(opt.vol); film.f.bright.value = opt.bright; document.querySelectorAll('#sQ button').forEach(b => { b.classList.toggle('on', b.dataset.q === opt.q); b.setAttribute('aria-pressed', b.dataset.q === opt.q); }); };
for (const [id, k] of [['sVol', 'vol'], ['sBri', 'bright'], ['sSen', 'sens']]) { $(id).value = opt[k]; $(id).oninput = e => { opt[k] = +e.target.value; saveOpt(); }; } $('sMark').checked = opt.mark; $('sMark').onchange = e => { opt.mark = e.target.checked; saveOpt(); }; $('sFla').checked = opt.calm; $('sFla').onchange = e => { opt.calm = e.target.checked; saveOpt(); };
document.querySelectorAll('#sQ button').forEach(b => b.onclick = () => { opt.q = b.dataset.q; film.scale = 1; film.setTier(opt.q); sharpen(TIERS[opt.q].aniso); water.build(opt.q); weather.rain(opt.q); torch.shadow.mapSize.setScalar(TIERS[opt.q].shadow); torch.shadow.map?.dispose(); torch.shadow.map = null; saveOpt(); });
let titleT = 0; function toTitle() { tally.keep(); hush(); G.timers.length = 0; G.play = false; G.cine = null; G.dead = false; choice(null); const s = save.get(); $('cont').hidden = !s || !(s.phase || Object.keys(s.bag).length); G.bag = {}; dawn(0); weather.rainM.visible = true; setPhase(0, true); ghost.show('title', -2.2, U.uWater.value - .12, 8.6, 2.2); film.f.fade.value = 0; chapterList(); film.f.under.value = film.f.red.value = 0; ghost.hand.visible = false; titleT = 0; save.set(s, s?.run); show('title'); unlock(); }
function begin(n, resume) { tally.at(chapterOf(n), save.get()?.run); G.answered = n ? !!save.get()?.answered : false; G.play = true; G.bag = (n || resume) && save.get()?.bag ? { ...save.get().bag } : {}; if (!n) { G.ev = {}; G.fails = 0; } restart(n); show(null); lockMouse(); }
const CARDS = [
  ['บทที่ ๑\nบ้านคนเฝ้าประตูน้ำ', 'ปลายฝน พ.ศ. ๒๕๓๘\nน้ำท่วมทั้งอำเภอมาเก้าวันแล้ว', 'คุณชื่อเข้ม เป็นอาสากู้ภัย\nคืนนี้มีสัญญาณไฟขอความช่วยเหลือ จากบ้านหลังสุดท้ายในคุ้งน้ำ', 'เพื่อนในทีมบอกว่าบ้านหลังนั้นไม่มีใครอยู่\nแต่คุณเห็นตะเกียงแกว่งอยู่จริง ๆ'],
  ['คุณหันกลับไปดูในเรือ ไม่มีใคร\nมีแต่รอยน้ำเปียกเป็นรูปคนนั่ง', 'บทที่ ๒\nขานชื่อ', 'น้ำพัดเรือมาติดหน้าโรงเรียนเก่า\nโรงเรียนนี้ปิดไปตั้งแต่น้ำใหญ่ปีสองหก'],
  ['กุญแจห้องเครื่องอยู่กับคุณแล้ว\nชื่อของคุณก็อยู่ในสมุดของโรงเรียนนั้นด้วย', 'บทที่ ๓\nบานกลาง', 'ประตูน้ำใหญ่อยู่ตรงหน้า\nเสียงขานชื่อยังตามเรือมา อยู่ข้างใต้นี่เอง'],
]; let card = 0, deck = [], after2 = null, cardT = 0;
function cards(list, then) { G.play = false; unlock(); deck = list; after2 = then; card = 0; cardT = performance.now(); $('cards').firstElementChild.textContent = list[0]; show('cards'); }
/** end of a chapter: cards, then the first checkpoint of the next one */
function next(ch) { const n = ch * 10 - 10; store.set('max', Math.max(store.get('max', 0), n)); save.set({ phase: n, answered: G.answered, bag: {} }); opening(ch); }
/** what a chapter opens with: that night in pictures, then the cards. The new place is built behind the first card. a: picked from the title, so the old checkpoint is only given up once play begins */
function opening(ch, a) { a === undefined ? tally.at(ch, save.get()?.run) : tally.start(ch); const c = CARDS[ch - 1], n = ch * 10 - 10, rest = ch > 1 ? c.slice(1) : c, first = () => { if (a !== undefined) save.set(n ? { phase: n, answered: a, bag: {} } : null); G.ev = {}; G.fails = 0; begin(n); }, go = () => { cards(rest, first); setTimeout(() => { if (open === 'cards') load(ch); }, 60); }, roll = () => { show(null); cut.play(ch, go); }; ch > 1 ? cards([c[0]], roll) : roll(); }
function chapterList() { const m = store.get('max', 0); $('chapters').hidden = !m; document.querySelectorAll('#chapters button').forEach(b => { b.hidden = +b.dataset.p > m; b.onclick = () => { opening(+b.dataset.p / 10 + 1, !!save.get()?.answered); }; }); }
/** id: one of ENDS */
function finish(id, text, redo) { G.cine = null; G.play = false; unlock(); tally.show($('tally'), id, ['p1', 'p2', 'p3'].filter(k => G.bag[k]).length); $('end').scrollTop = 0; $('endT').textContent = 'ตอนจบ ' + ENDS[id]; $('endText').textContent = text; $('redo').hidden = !redo; show('end'); }
$('start').onclick = () => { opening(1, false); }; $('cont').onclick = () => begin(save.get()?.phase || 0, true);
$('cards').onclick = () => { if (performance.now() - cardT < 350) return; cardT = performance.now(); if (++card < deck.length) $('cards').firstElementChild.textContent = deck[card]; else { const f = after2; after2 = null; f?.(); } };
document.querySelectorAll('#choice button').forEach(b => b.onclick = () => answer(+b.dataset.a));
// ---------- input
addEventListener('keydown', e => { const own = open === 'bag' || open === 'paper' && !!paperBack; if (G.play && (!open || own) && (e.code === 'Tab' || own && e.code.startsWith('Arrow'))) e.preventDefault(); if (e.repeat) return; if (open === 'cards' && (e.code === 'Space' || e.code === 'Enter')) return $('cards').click(); if (G.film && !open) { if (['Space', 'Enter', 'Escape'].includes(e.code)) { e.preventDefault(); cut.stop(); } return; } if (open === 'paper' && (['KeyE', 'Escape', 'Space', 'Enter'].includes(e.code) || own && ['Tab', 'KeyI'].includes(e.code))) { e.preventDefault(); return back(); } if (open === 'lock' && e.code === 'Escape') return back(); if (open === 'bag') return bag.keyDown(e.code); if (open === 'help' && e.code === 'Escape') return helpClose(); if (open) return; if (e.code === 'Tab' || e.code === 'KeyI') return bag.open(); key[e.code] = true; if (e.code === 'KeyE') press(); if (e.code === 'KeyF') lamp(); if (G.ask && (e.code === 'Digit1' || e.code === 'Digit2')) answer(e.code === 'Digit1' ? 1 : 0); if (e.code === 'Escape' || e.code === 'KeyP') pause(); });
addEventListener('keyup', e => { key[e.code] = false; if (e.code === 'KeyE') useHeld = false; });
addEventListener('storage', e => { if (e.key === 'namkhuen.save' && !G.play && open !== 'cards' && open !== 'end') ck = undefined; }); // played further in another tab
addEventListener('blur', () => { for (const k in key) key[k] = false; useHeld = false; stick.x = stick.y = 0; }); document.addEventListener('visibilitychange', () => { if (document.hidden) { tally.keep(); pause(); snd.hold(); } else if (!turned.matches && !(G.play && frozen())) snd.wake(); });
for (const n of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, () => snd.nudge(), true); // iOS can stop the sound at any time; the next touch brings it back
let lockErr = 0; document.addEventListener('pointerlockerror', () => { if (++lockErr > 1) noLock = true; }); // embedded pages may forbid it: then drag to look
document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) { lockErr = 0; noLock = false; } else if (performance.now() - lockAt > 1500 && G.play && !open && !G.cine) pause(); });
const look = (dx, dy, k) => { if (!G.play || open || G.cine) return; P.yaw -= dx * k * opt.sens; P.pitch = clamp(P.pitch - dy * k * opt.sens, -1.45, 1.35); };
addEventListener('mousemove', e => { if (document.pointerLockElement) look(clamp(e.movementX, -200, 200), clamp(e.movementY, -200, 200), .0021); else if (noLock && !coarse && e.buttons & 1) look(-e.movementX, -e.movementY, .0045); });
$('view').addEventListener('mousedown', e => { if (coarse || open || !G.play || G.film) return; if (!document.pointerLockElement) return lockMouse(); if (e.button === 0) press(); }); addEventListener('mouseup', () => { useHeld = false; }); addEventListener('contextmenu', e => e.preventDefault());
function lamp() { P.on = !P.on; snd.play('click', { v: .7 }); }
{ let mv = null, lk = null; const v = $('view'), st = $('stick'), nub = st.firstElementChild, home = () => { st.style.left = st.style.top = ''; nub.style.transform = ''; };
  dropTouch = () => { mv = lk = null; home(); };
  v.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || open || !G.play) return; try { v.setPointerCapture(e.pointerId); } catch { } if (e.clientX < innerWidth * .42 && !mv) { mv = { id: e.pointerId, x: e.clientX, y: e.clientY }; st.style.left = e.clientX + 'px'; st.style.top = e.clientY + 'px'; } else if (!lk) lk = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
  v.addEventListener('pointermove', e => { if (open) return; if (mv?.id === e.pointerId) { let x = (e.clientX - mv.x) / 52, y = (e.clientY - mv.y) / 52; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.x = Math.abs(x) < .12 ? 0 : x; stick.y = Math.abs(y) < .12 ? 0 : -y; nub.style.transform = `translate(${x * 40}px,${y * 40}px)`; } else if (lk?.id === e.pointerId) { look(e.clientX - lk.x, e.clientY - lk.y, .0052); lk.x = e.clientX; lk.y = e.clientY; } });
  const up = e => { if (mv?.id === e.pointerId) { mv = null; stick.x = stick.y = 0; home(); } if (lk?.id === e.pointerId) lk = null; }; v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up); v.addEventListener('lostpointercapture', up);
  const u = $('tUse'); u.addEventListener('pointerdown', e => { e.preventDefault(); press(); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) u.addEventListener(n, () => useHeld = false); $('tLamp').onclick = lamp; $('tPause').onclick = pause; }
function interact(dt) {
  const t = G.busy ? null : pick(); if (t !== G.target) { G.target = t; G.hold = 0; } $('act').hidden = !t; $('tUse').classList.toggle('can', !!t); if (!t) { G.hold = 0; tapped = false; return; } const h = t.hold?.() || 0; $('act').lastElementChild.textContent = t.label() + (h ? ' (ค้างไว้)' : ''); $('act').children[1].textContent = 'E';
  if ((useHeld || tapped) && !usedOnce) { if (h) { G.hold ||= t.from?.() || 0; G.hold += dt; t.tick?.(dt); if (G.hold >= h) { G.hold = 0; usedOnce = true; t.use(); } } else { usedOnce = true; t.use(); } } else G.hold = 0; tapped = false; $('act').firstElementChild.style.setProperty('--h', h ? (G.hold || t.from?.() || 0) / h : 0);
}
addEventListener('resize', () => { cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); film.resize(); });
// ---------- the loop
const timer = new THREE.Timer(); timer.connect(document); let slow = 0, frames = 0;
function tick(dt, real = dt) {
  if (G.play ? open !== 'pause' && open !== 'help' : open === 'cards') tally.add(Math.min(real, 10)); // the clock of the last screen: real time, also where the game itself runs slow, but not a night with the lid closed
  U.uTime.value += dt; const paused = open === 'pause' || open === 'paper' || open === 'lock' || open === 'bag' || open === 'help', still = G.play && paused; if (G.play && !frozen()) { G.lt += dt; if (still) runLines(); }
  if (G.play && !paused) {
    G.t += dt; for (let i = 0; i < G.timers.length; i++) if (G.timers[i].t <= G.t) { const f = G.timers.splice(i--, 1)[0]; f.fn(); }
    G.fear = Math.max(0, G.fear - dt * .13); water.update(dt); if (G.cine) G.cine(dt); else { move(dt); film.f.fade.value = Math.min(1, film.f.fade.value + dt * .8); if (!G.dead) { L.events(dt); if (!G.dead && !G.cine) S.update(dt); } } if (!G.cine && !G.dead) interact(dt); else $('act').hidden = true; runLines(); $('grab').hidden = coarse || !!open || !!G.cine || !!document.pointerLockElement; $('grab').textContent = noLock ? 'ลากเมาส์เพื่อมอง กด E เพื่อใช้' : 'คลิกเพื่อมองไปรอบ ๆ'; if (G.ask) { const k = (G.ask.t - G.t) / G.ask.secs; $('choice').lastElementChild.style.setProperty('--t', k); if (k <= 0) answer(0); }
    if (!G.dead || G.cine) { cam.rotation.set(P.pitch, P.yaw, Math.sin(P.bob * .5) * .0025); }
  } else if (!G.play) {
    titleT += dt; water.update(dt); film.f.fade.value = Math.min(['title', 'pause', 'help'].includes(open) ? 1 : 0, film.f.fade.value + dt * .7); P.on = false; cam.position.set(-4.6 + Math.sin(titleT * .13) * .25, .72 + Math.sin(titleT * .5) * .02, 11.6); cam.rotation.set(.075, -.36 + Math.sin(titleT * .09) * .02, 0); if (ghost.mode === 'title') { const a = titleT * .12; ghost.swim(-1.6 + Math.sin(a) * 1.9, 8.6 + Math.cos(a * 1.7) * .8, .4, dt, .10, water); }
  }
  cam.updateMatrixWorld(); if (!still) { Ghost.look.copy(cam.position); for (const g of cast) g.update(dt); }
  if (still) fl = 0; lights(still ? 0 : dt); if (!still) G.film ? 0 : L.dynamics(dt); $('air').hidden = !G.play || !L.dive || P.air > .995 || !!G.cine; $('air').firstElementChild.style.transform = `scaleX(${P.air})`; cam.updateMatrixWorld(); if (G.play && !still && !G.film) bag.update(); film.f.fear.value += (G.fear * (G.play ? 1 : 0) - film.f.fear.value) * Math.min(1, dt * 4);
  const out = L.outside(cam.position), who = ghost.root.visible ? ghost : yai; if (!still) snd.frame(cam, { dt, out, fear: G.play ? G.fear : 0, wet: P.depth > .05 || cam.position.y < 0, rush: water.moving ? 1 : 0, hum: G.dead || !G.play || G.cine ? 0 : { hunt: .75, lure: .85, chase: .5, called: .8 }[who.mode] || 0, ghost: who.pos, sunk: cam.position.y < U.uWater.value && !!L.dive && G.play, dry: !!rig.dawn });
}
const turned = matchMedia('(orientation:portrait) and (pointer:coarse)'); turned.addEventListener('change', () => { if (turned.matches && G.play) snd.hold(); else if (!document.hidden && !(G.play && frozen())) snd.wake(); }); // the turn-your-phone sheet covers everything, so the night waits
function frame() { timer.update(); if (turned.matches && G.play) return; const raw = timer.getDelta(), dt = clamp(raw, 0, .05); tick(dt, raw); film.render(scene, cam);
  if (raw > 0 && raw < .5 && !document.hidden) { slow += raw; if (++frames === 90) { const ms = slow / 90 * 1000; if (ms > 27 && film.scale > .56) { film.scale = Math.max(.55, film.scale - .12); film.resize(); } else if (ms < 17.6 && film.scale < 1 && (G.upN = (G.upN || 0) + 1) > 4) { film.scale = Math.min(1, film.scale + .06); film.resize(); G.upN = 0; } frames = slow = 0; } } }
// ---------- start
(async () => {
  const bar = p => $('bar').firstElementChild.style.setProperty('--p', p); bar(.1); await Promise.all(['700 44px Sarabun', '400 24px Sarabun', '700 30px Charm'].map(f => document.fonts.load(f, 'น้ำ๒๑๔').catch(() => { }))); bar(.3);
  let total = 0, done = 0; const M = THREE.DefaultLoadingManager; const ready = new Promise(r => { M.onLoad = r; setTimeout(r, 25000); }); M.onProgress = (u, l, t) => { done = l; total = t; bar(.3 + .6 * done / total); };
  water = new Water(scene, opt.q); weather = new Weather(scene, opt.q); torch.map = tex('torch'); ghost = new Ghost(scene); yai = new Ghost(scene, { who: 'maen' }); cast = [ghost, yai, new Ghost(scene), new Ghost(scene, { who: 'maen' })]; await Promise.all(cast.map(g => g.load()));
  const E = { THREE, scene, cam, U, V, $, clamp, lerp, ease, opt, film, snd, G, P, key, water, ghost, yai, weather, rig, after, once, say, think, hush, talking: () => !!talk, setPhase, keep, goal, choice, die, route, wander, hunt, push, clear, reachable, paper, lockOpen, flash, dawn, next, cards, finish, load, ground, unlock, answer, world: () => world, chapter: id => chapters[id], show, L: () => L, doubles: cast.slice(2), hunters: [ghost, yai], floorY, surface, blink, lit, creep, stalkTo, goalOf, back, coarse }; S = E.S = makeScares(E);
  chapters = { 1: chapter1(E), 2: chapter2(E), 3: chapter3(E) }; for (const c of Object.values(chapters)) Object.assign(SPAWNS, c.spawn); E.way = way; bag = makeBag(E); cut = E.cut = makeCut(E, torch, bounce); load(1); await ready; saveOpt();
  toTitle(); show('load'); renderer.compile(scene, cam); for (let i = 0; i < 3; i++) { tick(.016); film.render(scene, cam); await new Promise(r => setTimeout(r, 0)); } bar(1); renderer.setAnimationLoop(frame);
  $('load').classList.add('tap'); $('pct').textContent = 'แตะหรือคลิกเพื่อเริ่ม'; const go = async () => { removeEventListener('keydown', go); $('load').onclick = null; snd.open(); $('pct').textContent = 'ฟังเสียงฝน'; await new Promise(r => setTimeout(r, 40)); try { await snd.start(); snd.preload(); } catch (e) { console.warn('sound is off', e); } if (coarse && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape')).catch(() => { }); toTitle(); }; $('load').onclick = go; addEventListener('keydown', go);
  if (new URLSearchParams(location.search).has('dev')) Object.assign(window, { tally, cut, S, cast, G, P, U, water, ghost, yai, rig, film, renderer, scene, cam, bag, begin, setPhase, die, key, cards, next, finish, store, save, E, opt, tick, snd, press: v => { useHeld = v; usedOnce = false; }, noLock: () => noLock, isOpen: () => open, L: () => L }), Object.defineProperty(window, 'world', { get: () => world });
})().catch(e => { console.error(e); $('pct').textContent = 'เปิดเกมไม่สำเร็จ ลองโหลดหน้านี้ใหม่'; });
