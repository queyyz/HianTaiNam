// Chapter 2. The school: she stands before the staff room calling the roll. Only the flood signal, seven strokes on the bell, moves her.
import { School, LOW2, HIGH2, SAG, PADDLES, BIRDS, CHAIRS } from './school.js';
import { RULES, DIARY, BOARD } from './script.js';
import { sheet } from './map.js';
const TH = n => String(n).replace(/\d/g, d => '๐๑๒๓๔๕๖๗๘๙'[d]), POST = [6.5, 4.35], BELL = [-13.2, 3.7], BACK = p => p.z < -3.05 || p.x < -12 && p.z < 2;
export function chapter2(E) {
  const { G, P, U, V, $, clamp, lerp, ease, snd, water, ghost, after, once, say, think, hush, setPhase, choice, die, hunt, paper, lockOpen, flash, cam, film, yai, creep, doubles: [nu, ma] } = E, S = () => E.S; let W, D;
  const at = p => [p[0], 1.2, p[1]], fromRoom = () => [-6, 1.2, -1.5], swing = v => { G.sw = v; };

  async function roll() {
    G.fear = Math.max(G.fear, .2); for (const [id, p] of [['t1', at(POST)], ['c1', fromRoom()], ['t2', at(POST)], ['c2', fromRoom()], ['t3', at(POST)], ['c3', fromRoom()], ['t4', at(POST)]]) if (!await say(id, p)) return;
    if (G.phase > 12) return; G.fear = .5;
    choice(async a => {
      if (a) { G.bag.said = 1; E.keep(); think('มาครับ', 1.6); after(1.6, () => { if (G.phase > 12) return; G.fear = .8; snd.play('sting', { v: .5 }); for (let i = 0; i < 6; i++) after(i * .22, () => snd.foot('wood', 0, .3, { v: 1, damp: 1, at: [-6 + i * .4, .1, -1] })); }); after(3.4, async () => { if (G.phase > 12 || !await say('k3')) return; say('y9', [P.pos.x, .3, P.pos.z]); }); }
      else { if (!await say('t5', at(POST))) return; if (!await say('k3')) return; if (!await say('y9', () => [P.pos.x - 1, -.6, P.pos.z])) return; say('r9'); }
    }, { ask: 'เสียงครูขานชื่อคุณ', secs: 8 });
  }
  function kidsRun(x0, x1, z, n = 9) { for (let i = 0; i < n; i++) after(.5 + i * .19 + Math.random() * .1, () => snd.foot('wood', 0, .5, { v: 1, damp: 1, at: [lerp(x0, x1, i / n), .1, z] })); }
  function ringEnd() {
    const n = G.ring; G.ring = 0;
    if (n === 7) return seven();
    if (n === 3) { kidsRun(-3, -8, 0, 14); after(2.4, () => { say('c1', fromRoom()); say('c3', fromRoom()); }); G.fear = .4; after(1, () => think('เสียงเด็กวิ่งเข้าห้องเรียน แต่ครูยังไม่ขยับ')); }
    else if (n === 4 || n === 5) { kidsRun(-7, 3, 4.3, 14); G.fear = .4; after(1, () => think('เสียงเด็กวิ่งออกไป แต่ครูยังไม่ขยับ')); }
    else think(`ตีไป ${TH(n)} ที ไม่มีอะไรเกิดขึ้น ต้องตีให้ตรงสัญญาณ`);
  }
  function seven() {
    yai.off(); yai.m = null; S().reset(); setPhase(13); hush(); choice(null); G.fear = .5; say('n3', at(POST)); after(1.4, () => { snd.play('burst', { v: .9, rate: .8 }); water.to(HIGH2, 9); G.shake = .7; }); G.lureT = G.t + 48;
    ghost.show('stand', POST[0], ghost.pos.y, POST[1], Math.PI, 'stand'); after(2.2, () => { ghost.mode = 'hunt'; ghost.speed = .4; }); after(4, () => think('เธอกำลังมาที่ระฆัง อ้อมไปทางห้องเรียน', 4));
  }
  function mother(dt) {
    if (G.phase === 13 || G.phase > 14) return;
    if (G.phase === 14) { if (G.t < G.hold13 || !yai.m) return; return creep(dt, yai, { speed: .8, gap: 22 }); }
    if (!BACK(P.pos)) { if (yai.root.visible && Math.hypot(yai.pos.x - P.pos.x, yai.pos.z - P.pos.z) > 5) { yai.off(); yai.m.gone = 5; } if (!yai.root.visible) return; } else if (!yai.m) yai.m = { lit: 0, gone: G.ev.p11yai ? 6 : 8 };
    if (yai.root.visible && once('p11yai')) { G.fear = .8; say('y20', () => [yai.pos.x, 1.4, yai.pos.z]); } creep(dt, yai, { speed: .85, zone: BACK, gap: 18 });
  }
  function openStaff() { snd.play('door', { v: .8, at: [6.5, 1, 3] }); G.staff = .01; W.staffCol.on = false; }
  function takeKey() {
    snd.play('key', { v: .7 }); setPhase(14); G.fear = .7; hush(); G.staff = 0; W.staffCol.on = true; D.staff.rotation.y = 0; snd.play('burst', { v: .5, rate: 1.4, at: [6.5, 1, 3] }); snd.play('knock', { v: 1, at: [6.5, 1, 3], rate: .7 });
    ghost.show('hunt', 6.5, U.uWater.value - .17, 4.3, 0); G.hold13 = G.t + 9; yai.m = { lit: 0, gone: 6 }; after(.9, () => S().outOf(nu, 7.7, 1.62, -2.95, 0)); say('c4', [8, 1, 2]); after(1.5, () => think('ประตูปิดเอง ออกทางเดิมไม่ได้แล้ว')); after(4, () => { for (let i = 0; i < 3; i++) snd.play('knock', { v: .9, delay: i * .5, at: [6.5, 1, 3] }); say('t5', [6.5, 1, 3.3]); });
  }
  function leave() {
    G.phase = 15; G.busy = true; $('hud').hidden = true; $('touch').hidden = true; G.timers.length = 0; hush(); ghost.off(); yai.off(); S().reset(); choice(null); G.fear = .2; let t = 0; const from = cam.position.clone(), y0 = P.yaw, y1 = Math.round(y0 / 6.283) * 6.283; D.kids2.visible = true; snd.steps('creak', { v: .8 });
    after(3.6, () => { flash(1); snd.play('thunder', { v: .8 }); }); after(4.2, () => { ghost.show('stand', -1, 1.22, 5.0, 0, 'stand'); }); after(6.4, () => { flash(1); snd.play('sting', { v: .8 }); snd.play('thunder', { v: .7, rate: .8 }); }); after(8.2, () => say('t5', () => [-1, 1.2, 5]));
    G.cine = dt => { t += dt; const w = U.uWater.value, b = D.boat, e = ease(clamp(t / 2, 0, 1)), bz = 8.9 + Math.max(0, t - 1.2) * .5; b.position.set(-6 + Math.max(0, t - 1.2) * .33, w, bz); b.rotation.set(0, .08 + t * .02, Math.sin(t * 1.1) * .03);
      cam.position.lerpVectors(from, V(b.position.x, w + 1.12 + Math.sin(t * 1.2) * .02, bz), e); P.yaw = lerp(y0, y1 - .06 - t * .008, e); P.pitch = lerp(P.pitch, -.01, dt * 2); if (t > 11.5) film.f.fade.value = clamp(1 - (t - 11.5) * 1.2, 0, 1); if (t > 13) { G.cine = null; E.next(3); } };
  }

  const pad = () => { if (G.phase === 10) setPhase(11); lockOpen(`${PADDLES}${BIRDS}${CHAIRS}`, 'ตู้เก็บของล็อกด้วยรหัสสามหลัก', () => { G.cab = .01; D.pad.visible = false; snd.play('clank', { v: .6 }); snd.play('door', { v: .4, rate: 1.4 }); }); };
  /** three of them are still hiding. Come close or put the light on one, and there is nobody */
  const HIDE = [['hideA', [-11.5, -11.45], 'h2'], ['hideB', [-4.12, -11.05], 'h3'], ['hideC', [-16.45, -4.02], 'h1']];
  function hiding(dt) {
    for (const [n, [x, z], line] of HIDE) { if (!D[n].visible) continue; const d = Math.hypot(P.pos.x - x, P.pos.z - z), v = V(x, .8, z).sub(cam.position), see = v.length() < 7 && v.normalize().dot(V(0, 0, -1).applyQuaternion(cam.quaternion)) > .9 && E.clear(cam.position, V(x, .85, z));
      if (n === 'hideC' && d < 9 && P.pos.x < -11.6 && P.pos.z < 1.5 && !E.talking() && !G.ask && once('count')) say(line, [x, .9, z]);
      if (see && d < 5) G['l_' + n] = (G['l_' + n] || 0) + dt; if (d < 1.7 || G['l_' + n] > 1.5) { G.ev[n] = true; G['l_' + n] = 0; E.blink(.22); D[n].visible = false; G.fear = Math.max(G.fear, .55); snd.play('stab', { v: .22, rate: .7 }); for (let i = 0; i < 5; i++) after(.25 + i * .17, () => snd.foot('wood', 0, .4, { v: .9, damp: 1, at: [x + i * .45, .1, z + (n === 'hideC' ? 0 : i * .3)] })); if (n !== 'hideC') after(.5, () => { if (!E.talking() && !G.ask) say(line, [x, .8, z]); }); } }
  }
  const early = () => G.phase < 13, note = k => { if (!G.bag[k]) { G.bag[k] = 1; E.keep(); } };
  const CLUES = [['shed', 'oar', [-19.9, 1.3, 2.0], 'ไม้พาย', 'นับไม้พายบนราว ท่าเรือเก่า'], ['lib', 'bird', [-8.2, 1.9, -9], 'นก', 'นับนกกระดาษ ห้องสมุด'], ['can', 'chair', [-1, 1.4, -8.6], 'เก้าอี้', 'นับเก้าอี้ที่ยกขึ้นโต๊ะ โรงอาหาร']];
  const things = [
    { p: V(-7.85, 1.35, 5.7), r: 2.4, flat: true, when: () => P.pos.z > 5.5, label: () => 'ดูแผนที่', use: () => { paper(sheet(2)); if (!G.bag.map2) { G.bag.map2 = 1; E.keep(); } } },
    { p: V(-7.0, 1.5, 2.9), r: 1.7, label: () => 'อ่านระเบียบการตีระฆัง', use: () => { paper(RULES); note('rules'); } },
    { p: V(-8.85, 1.5, .3), r: 3.2, label: () => 'ดูกระดานดำ', use: () => think('รายชื่อ ๑๒ คน มีเครื่องหมายมาแล้ว ๑๑ คน ชื่อสุดท้ายถูกวงไว้... เข้ม', 4.5) },
    { p: V(-1.0, 1.55, -2.85), r: 4.4, when: early, label: () => 'อ่านกระดานดำ', use: () => { paper(BOARD); if (G.phase === 10) setPhase(11); note('board'); } },
    { p: V(-18.55, .7, 5.0), r: 1.9, label: () => 'ดูเชือกที่ขาด', use: () => { think('เชือกผูกเรือขาดคาหลัก... มีเรือหายไปลำหนึ่ง เรือแบบเดียวกับที่คว่ำอยู่ใต้ถุนบ้านยาย', 5); G.fear = Math.max(G.fear, .3); } },
    { p: V(-20.95, .3, 6.2), r: 1.8, label: () => 'เปิดผ้าใบดู', use: () => { snd.foot('wet', 0, .5); think('ใต้ผ้าใบไม่มีใคร มีแต่รอยเปียกเป็นรูปเด็กนอนขด', 4); if (once('tarp')) after(2.2, () => say('h3', [-20.9, .5, 6.2])); } },
    { p: V(-20.9, .95, 1.9), r: 1.9, label: () => 'อ่านรอยชอล์ก', use: () => think('ที่ซ่อนของเข้ม ห้ามบอกใคร... ลายมือเหมือนของเราเลย', 4) },
    { p: V(-16.45, 1.1, -3.5), r: 1.8, label: () => 'ดูรอยที่ต้นไม้', use: () => think('รอยมือเด็กทาบอยู่บนต้นไม้ คนที่เป็นคนหายืนปิดตานับตรงนี้ ขีดไว้สิบเอ็ดขีด', 4.5) },
    { p: V(-13.3, .1, 5.7), r: 1.8, when: early, label: () => 'ดูรองเท้า', use: () => { think('รองเท้านักเรียนสิบเอ็ดคู่ เปียกทุกคู่ เรียงไว้เรียบร้อย เว้นที่ว่างไว้อีกหนึ่งคู่', 5); G.fear = Math.max(G.fear, .35); } },
    { p: V(-11.4, .75, -6.5), r: 1.8, when: early, label: () => 'อ่านกระดาษในเครื่องพิมพ์ดีด', use: () => { think('พิมพ์ซ้ำอยู่ประโยคเดียวเต็มหน้า... นับให้ครบ นับให้ครบ นับให้ครบ', 4.5); if (once('type')) after(1.6, () => { let i = 0; const k = () => { if (i++ < 7) { snd.play('clank', { v: .3, rate: 2.4, at: [-11.4, .7, -6.5] }); after(.16, k); } }; k(); }); } },
    { p: V(-4.8, 1.0, -11.2), r: 1.7, when: early, label: () => 'เปิดตู้หนังสือ', use: () => { snd.play('door', { v: .5, rate: 1.2 }); if (once('lcab')) S().outOf(nu, -4.95, 1.45, -11.2, -Math.PI / 2); else think('มีแต่สมุดเรียนเปียกน้ำ'); } },
    { p: V(3.5, .9, -10.2), r: 1.6, when: early, label: () => 'เปิดฝาโอ่ง', use: () => { snd.play('clank', { v: .4 }); if (once('jar')) { think('น้ำเต็มโอ่ง มองไม่เห็นก้น', 1.6); after(1.1, () => S().hands(2, { x: 3.5, y: .55, z: -10.2 })); } else think('ไม่อยากเปิดอีกแล้ว'); } },
    { p: V(-2.42, 1.05, 2.3), r: 1.7, when: () => G.phase < 12 && !G.cab, label: () => 'หมุนรหัสตู้', use: pad },
    { p: V(-2.6, 1.0, 2.25), r: 1.8, when: () => G.phase < 12 && G.cab, label: () => 'หยิบไม้ตีระฆัง', use: () => { snd.play('clank', { v: .4, rate: 1.4 }); setPhase(12); think('ไม้ตีระฆัง ระฆังแขวนอยู่ที่ศาลาสุดระเบียงอีกฝั่ง'); } },
    { p: V(-13.25, 1.7, 4.6), r: 2.0, when: early, label: () => G.phase < 12 ? 'ดูระฆัง' : G.ring ? `ตีระฆัง (ตีแล้ว ${TH(G.ring)} ที)` : 'ตีระฆัง', use: () => { if (G.phase < 12) return think('ระฆังทำจากรางรถไฟ ไม่มีไม้ตี'); G.ring = (G.ring || 0) + 1; G.ringT = G.t; swing(1); snd.play('bell', { v: .8, at: [-13.25, 1.7, 4.6], rate: .97 + Math.random() * .04, rev: .5 }); } },
    { p: V(6.5, 1.05, 3.1), r: 1.8, when: () => G.phase === 13 && !G.staff, label: () => 'เปิดประตูห้องพักครู', hold: () => 1.2, use: openStaff },
    { p: V(7.5, .8, -1.85), r: 1.8, when: () => G.phase >= 13, label: () => 'อ่านบันทึกครูใหญ่', use: () => { paper(DIARY); G.read = 1; note('diary'); if (once('hidelast')) after(.8, () => say('k8')); } },
    { p: V(7.7, 1.62, -2.9), r: 2.0, when: () => G.phase >= 13, label: () => 'ดูรูปนักเรียน', use: () => think('นักเรียน ๑๒ คน คนสุดท้ายหน้าถูกขูดออก ใต้รูปเขียนว่า เข้ม', 4.5) },
    { p: V(6.35, 1.36, -2.86), r: 1.8, when: () => G.phase === 13, label: () => 'หยิบกุญแจห้องเครื่อง', use: takeKey },
    { p: V(3.1, 1.05, .9), r: 1.7, when: () => G.phase === 14 && !G.inner, label: () => 'ถอดกลอนประตูข้าง', hold: () => 1.6, use: () => { snd.play('clank', { v: .5 }); snd.play('door', { v: .7, at: [3, 1, .9] }); G.inner = .01; W.innerCol.on = false; }, tick: d => { if ((G.cl = (G.cl || 0) - d) < 0) { G.cl = .35; snd.play('clank', { v: .25, rate: 1.5 }); } } },
    { p: V(-6, .35, 8.3), r: 2.0, when: () => G.phase === 14, label: () => 'ลงเรือ', hold: () => .8, use: leave },
    { p: V(-6, .35, 8.3), r: 2.0, when: early, label: () => 'ดูเรือ', use: () => think('น้ำแรงเกินไป ต้องได้กุญแจห้องเครื่องของประตูน้ำก่อน') },
  ];
  const DOORS = [{ a: 'b', b: 'bw', x: .95, z: -3, nx: 0, nz: -1 }, { a: 'bw', b: 'lib', x: -8.4, z: -5, nx: 0, nz: -1 }, { a: 'bw', b: 'can', x: -.5, z: -5, nx: 0, nz: -1 }, { a: 'lib', b: 'can', x: -4.5, z: -8.5, nx: 1, nz: 0 }, { a: 'bw', b: 'wb', x: -13.4, z: -3, nx: 0, nz: 1 }, { a: 'wb', b: 'pav', x: -13.4, z: 2.6, nx: 0, nz: 1 }, { a: 'a', b: 'ver', x: -6, z: 3, nx: 0, nz: 1 }, { a: 'b', b: 'ver', x: 1.7, z: 3, nx: 0, nz: 1 }, { a: 'a', b: 'b', x: -3, z: 0, nx: 1, nz: 0 }, { a: 'ver', b: 'pav', x: -10.2, z: 4.6, nx: -1, nz: 0 }, { a: 'pav', b: 'shed', x: -15, z: 4.6, nx: -1, nz: 0 }, { a: 'shed', b: 'nb', x: -18.05, z: 1.8, nx: 0, nz: -1 }, { a: 'nb', b: 'nbe', x: -17.45, z: -4.4, nx: 1, nz: 0 }, { a: 'nbe', b: 'bw', x: -14, z: -4.4, nx: 1, nz: 0 }], CD = { a: 'c', b: 'ver', x: 6.5, z: 3, nx: 0, nz: 1 }, CB = { a: 'b', b: 'c', x: 3, z: .9, nx: 1, nz: 0 };

  return {
    id: 2, roof: [[-9.6, 9.6, -3.6, 6.2], [-12.7, 4.6, -12.7, -3], [-15.4, -11.1, 2.2, 7.0], [-22.0, -16.6, 1.4, 8.5]],
    director: () => G.phase === 10 || G.phase === 11 || G.phase === 12,
    scares: [
      { id: 'ver', when: () => G.phase < 13 && P.pos.z > 3 && P.pos.x > -4.6 && P.pos.x < 0, run: () => S().peek(ma, -2.0, 0, 2.2, { wait: 8, hold: .5, jaw: .9 }) },
      { id: 'desk', when: () => G.phase < 13 && P.pos.x < -4 && P.pos.x > -8.6 && P.pos.z < 1.4 && P.pos.z > -2.5, run: () => S().crawl(nu) },
      { id: 'aisle', when: () => G.phase < 13 && P.pos.z < -7.6 && P.pos.x < -6.6 && P.pos.x > -10, run: () => S().peek(nu, P.pos.x < -8.4 ? -9.2 : -7.3, 0, -11.4, { wait: 10, hold: .45, hard: .6 }) },
      { id: 'lib2', when: () => G.phase < 13 && P.pos.z < -5.6 && P.pos.x < -4.8 && G.ev.s_aisle, run: () => S().hang(ma) },
      { id: 'counter', when: () => G.phase < 13 && P.pos.z < -8.6 && P.pos.x > -4, run: () => S().rush(ma, 4.5) },
      { id: 'canteen', when: () => G.phase < 13 && P.pos.z < -5.4 && P.pos.x > -4 && P.pos.z > -8, run: () => S().peek(nu, .3, 0, -11.4, { wait: 12, hold: .6, jaw: 1 }) },
      { id: 'walk', when: () => G.phase < 13 && P.pos.z < -3.1 && P.pos.z > -5 && P.pos.x < -9.5, run: () => S().hands(3) },
      { id: 'wb', when: () => G.phase < 13 && P.pos.x < -12.8 && P.pos.z > -2.6 && P.pos.z < 1.6, run: () => S().cross(nu, { x: P.pos.x, y: 0, z: P.pos.z + 5 }) },
      { id: 'shed', when: () => G.phase < 13 && P.pos.x < -17.2 && P.pos.z > 2.2 && G.bag.oar, run: () => S().hands(3, { x: -19.5, y: -.3, z: 5.1 }) },
      { id: 'nb', when: () => G.phase < 13 && P.pos.x < -17.4 && P.pos.z < .6 && P.pos.z > -3, run: () => S().peek(ma, -15.2, 0, -4.4, { wait: 9, hold: .5, hard: .5 }) },
      { id: 'cabin', when: () => G.phase === 12 && P.pos.x < .5 && P.pos.x > -2.4 && P.pos.z < 2.9 && P.pos.z > -2.8, run: () => S().behind(ma) },
      { id: 'staff', when: () => G.phase === 13 && P.pos.x > 3.2 && P.pos.z < 1.5, run: () => S().hang(nu) },
    ], slabs: [[-9, 9, -3, 3, 0]], things,
    mapAt: { id: 'map2', phase: 10, p: [-7.85, 1.35, 5.7] },
    spawn: { 10: [-6, 7.2, 0], 11: [-1.4, 4.2, -.9], 12: [-1.0, 1.4, 1.4], 13: [-4.2, 1.6, -1.2], 14: [5.4, -.6, .6] },
    marks() {
      const n = G.phase, b = G.bag, w = E.way, r = this.nav.room(P.pos); if (n === 10) return [{ p: w(.4, 1.4, 4.3) }]; // as far as one may go: she stands at the end
      if (n === 11) { if (G.cab) return [{ p: w(-2.6, 1.1, 2.25), t: 'ไม้ตีระฆัง' }]; if (!b.board) return [{ p: w(-1, 1.6, -2.85), t: 'กระดาน' }]; const left = CLUES.filter(c => !b[c[1]]); return left.length ? left.map(c => ({ p: w(...c[2]), t: c[3] })) : [{ p: w(-2.42, 1.1, 2.3), t: 'ตู้' }]; }
      if (n === 12) return [b.rules ? { p: w(-13.25, 1.8, 4.6), t: 'ระฆัง' } : { p: w(-7, 1.6, 2.9), t: 'ระเบียบ' }];
      if (n === 13) { if (G.staff) return [{ p: w(6.35, 1.45, -2.86), t: 'กุญแจ' }]; const by = r === 'pav' || r === 'ver' && P.pos.x < -5 ? [-6, 1.35, 2.7] : r === 'a' ? [-2.7, 1.35, 0] : r === 'b' ? [1.7, 1.35, 3.2] : null; return [{ p: by || w(6.5, 1.15, 3.1) }]; } // through the classrooms, not along the veranda where she comes
      return n === 14 ? [G.inner ? { p: w(-6, .6, 8.3), t: 'เรือ' } : { p: [3.1, 1.15, .9], t: 'ประตูข้าง' }] : [];
    },
    goalNow: n => n === 11 && G.cab ? ['หยิบไม้ตีระฆัง', 'อยู่ในตู้ที่เปิดแล้ว ห้อง ป.๒'] : null,
    steps() {
      const n = G.phase, b = G.bag; if (n === 11 && G.cab) return { s: [['เปิดตู้เก็บของ ห้อง ป.๒', true], ['หยิบไม้ตีระฆังในตู้', false]] };
      if (n === 11) return { s: [['อ่านกระดานดำ ห้อง ป.๒', !!b.board], ...(b.board ? CLUES.map(c => [c[4], !!b[c[1]]]) : []), ['เปิดตู้เก็บของ ห้อง ป.๒', false]] };
      if (n === 12) return { s: [['อ่านระเบียบการตีระฆัง ห้อง ป.๑', !!b.rules], ['ตีระฆังด้วยสัญญาณน้ำมา', false]] }; if (n === 13) return { s: [['เปิดประตูห้องพักครู', !!G.staff], ['หยิบกุญแจห้องเครื่อง', false]] }; if (n === 14) return { s: [['ถอดกลอนประตูข้าง', !!G.inner], ['ลงเรือที่ท่าน้ำ', false]] };
    },
    items() { const n = G.phase, b = G.bag; return ['torch', b.board && n < 12 && 'board', b.rules && n < 13 && 'rules', n === 12 && 'mallet', n >= 14 && 'gkey', b.diary && 'diary'].filter(Boolean); },
    goals: {
      10: ['ไปห้องพักครูที่สุดระเบียง', 'ขึ้นจากท่าแล้วเดินไปทางขวาจนสุด'],
      11: ['หาทางเรียกครูออกจากหน้าห้อง', 'เปิดตู้ในห้อง ป.๒ วิธีหารหัสอยู่บนกระดาน ต้องออกไปนับของสามที่ ห้องสมุด โรงอาหาร และท่าเรือเก่าถัดจากศาลาระฆัง'],
      12: ['ไปตีระฆังที่ศาลา', 'ศาลาอยู่สุดระเบียงฝั่งซ้าย จำนวนครั้งอยู่ในระเบียบที่ผนังห้อง ป.๑'],
      13: ['เข้าห้องพักครูตอนที่เธอไม่อยู่', 'เดินลัดผ่านห้องเรียน ป.๑ และ ป.๒ แล้วเข้าไปหยิบกุญแจที่ผนังด้านใน'],
      14: ['หนีกลับไปที่เรือ', 'ถอดกลอนประตูข้างในห้องพักครู แล้วลัดห้องเรียน ขึ้นยืนบนโต๊ะเรียนได้ถ้าเธอตามมา ถ้ายายมาให้ส่องไฟ'],
    },
    nav: { room: p => p.x < -15 && p.z > 1.8 ? 'shed' : p.x < -14 && p.z < 1.8 ? p.x < -17.45 ? 'nb' : 'nbe' : p.z < -5 ? p.x < -4.5 ? 'lib' : 'can' : p.z < -3 ? 'bw' : p.x < -12 && p.z < 2.6 ? 'wb' : p.x < -10.2 ? 'pav' : p.z > 3 ? 'ver' : p.x < -3 ? 'a' : p.x < 3 ? 'b' : 'c', get doors() { return [...DOORS, ...(G.staff ? [CD] : []), ...(G.inner ? [CB] : [])]; }, odds: ['ver', 'a', 'b', 'ver', 'bw'], get creep() { const c = { lib: [[-11.2, -7.8], [-9.2, -11.3], [-7.3, -11.3], [-5.4, -7.8]], can: [[-3.8, -8.6], [.2, -10.6], [2.6, -8.8]], bw: [[-11.5, -4], [-5, -4], [2.8, -4.2]], wb: [[-13.4, 0]], nb: [[-18.05, -1]], nbe: [[-15.4, -4.4]] }; return G.phase < 13 ? c : { ...c, ver: this.wander.ver, b: this.wander.b, a: this.wander.a }; }, wander: { bw: [[-6, -4.2], [-1, -4.2]], ver: [[-8, 4.3], [-2.6, 4.2], [1.6, 4.3], [3.6, 4.3]], a: [[-8, 1.6], [-4, 1.4], [-5.4, .5]], b: [[-1.4, 1.6], [1.8, 0], [2, -2.2]] } },
    canCatch: () => water.level > .2 && !(G.phase === 14 && P.pos.x > 3 && !G.inner),
    tip: () => G.phase === 13 ? 'พอระฆังครบ ให้เข้าห้อง ป.๑ ก่อนที่เธอจะมาถึง แล้วเดินช้า ๆ ลัดห้องเรียน เธอตามจากคลื่นน้ำ' : 'โต๊ะเรียนและม้านั่งสูงพ้นน้ำ ขึ้นไปยืนนิ่ง ๆ แล้วเธอจะหาไม่เจอ',
    outside: p => p.x < -11.5 && p.z > 2.4 && p.z < 6.8 && !(p.x > -17 && p.x < -15) || p.x < -17 && p.x > -21.6 && p.z > 1.8 && p.z < 8 ? false : p.z > 3.05 || (p.z < -3 ? !(p.z < -5 && p.z > -12 && p.x > -12 && p.x < 4) : p.x < -9),
    unload() { W = D = null; },
    build() { W = new School(E.scene); D = W.dyn; const r = E.rig; r.a.position.set(-4.2, 1.92, 4.4); r.a.color.set(0xff9a45); r.a.distance = 9; r.b.position.set(-12.4, 1.9, 3.4); r.b.color.set(0xff8a3c); r.b.distance = 7; r.c.position.set(8.1, 1.05, -1.8); r.c.color.set(0xffa050); r.c.distance = 9; return W; },
    phase(n) { D.striker.visible = n < 12; D.gkey.visible = n < 14; },
    restore(n) {
      D.kids.visible = D.kids2.visible = false; for (const h of HIDE) D[h[0]].visible = n < 13 && !G.ev[h[0]]; G.count = 0; yai.off(); yai.m = null; G.ring = 0; G.sw = 0; G.cab = n >= 12 ? 1 : 0; D.cab.rotation.y = n >= 12 ? 1.9 : 0; D.pad.visible = n < 12; G.staff = 0; G.inner = 0; W.staffCol.on = W.innerCol.on = true; D.staff.rotation.y = 0; D.inner.rotation.y = Math.PI / 2;
      water.set(n >= 13 ? HIGH2 : LOW2); U.uWater.value = water.level; if (n < 13) ghost.show('called', POST[0], SAG + 1.2, POST[1], Math.PI, 'stand');
      if (n === 13) { ghost.show('hunt', -.5, HIGH2 - .17, 4.3, Math.PI / 2); G.lureT = G.t + 42; } if (n === 14) { ghost.show('hunt', 4.5, HIGH2 - .17, 4.3, 0); G.hold13 = G.t + 6; yai.m = { lit: 0, gone: 14 }; }
    },
    events(dt) {
      if (G.phase < 12 && G.bag.board) { const c = CLUES.find(c => c[0] === this.nav.room(P.pos)); if (c && Math.hypot(P.pos.x - c[2][0], P.pos.z - c[2][2]) < 3.4) note(c[1]); }
      const { x, z } = P.pos, onVer = z > 3 && x > -9 && x < 9;
      if (G.phase === 10 && once('p10radio')) after(1, async () => { if (await say('r7')) say('r8'); });
      if (G.phase < 13 && z < 5.2 && !G.ask && !E.talking() && once('p10roll')) after(1, roll);
      if (G.phase === 10 && onVer && x > -1.2 && !E.talking() && !G.ask) { setPhase(11); think('มีคนยืนอยู่หน้าห้องพักครู'); G.fear = .5; snd.play('sting', { v: .35 }); }
      if (ghost.mode === 'called') { // she waits at the door and does not leave
        const d = Math.hypot(x - ghost.pos.x, z - ghost.pos.z); ghost.pose('stand', Math.min(1, dt * 3)); ghost.pos.y = SAG + 1.2 + Math.sin(U.uTime.value * .8) * .01; if (z > 3) { G.fear = Math.max(G.fear, clamp(1.1 - d / 5, 0, .9)); if (d < 4.6) { let e = Math.atan2(x - ghost.pos.x, z - ghost.pos.z) - ghost.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); ghost.yaw += e * dt * .9; ghost.root.rotation.y = ghost.yaw; ghost.reach = clamp(1.2 - d / 4, 0, 1); if (once('p11near')) { snd.play('breath', { v: .7, at: at(POST) }); think('เข้าไปใกล้กว่านี้ไม่ได้'); } } else ghost.reach = 0; if (d < 2.5 && !E.S.covers()) return die('เธอเฝ้าหน้าห้องพักครู ต้องหาทางเรียกเธอไปที่อื่นก่อน'); }
      }
      if (!G.dead) mother(dt);
      if (G.ring && G.t - G.ringT > 2.3) ringEnd(); if (G.phase < 13) hiding(dt);
      if (G.phase === 13) { if (x > -8.8 && x < -3.2 && z < 2.4 && once('p13kids')) { D.kids.visible = true; after(.5, () => { flash(1); snd.play('sting', { v: 1 }); snd.play('thunder', { v: .7, delay: .15 }); G.fear = 1; }); after(1.25, () => { D.kids.visible = false; }); } if (x > 3 && z < 2.8 && once('p13in')) { after(1, () => say('r10')); } }
      if (ghost.mode === 'stand') { ghost.pose('stand', 1); ghost.pos.y += (U.uWater.value + .3 - ghost.pos.y) * dt * .3; }
      if (ghost.mode === 'hunt') { const o = {}; if (G.phase === 13 && G.t < G.lureT) { o.to = V(BELL[0], 0, BELL[1]); o.slow = ghost.pos.x > -9 ? 2 : .7; o.deaf = .22; } if (G.phase === 14 && G.t < G.hold13) { ghost.swim(6.5, 3.6, .3, dt, .17, water); G.fear = Math.max(G.fear, .5); return; } o.soft = .35; hunt(dt, o); }
    },
    light(rig, t, fk) { const c = cam.position, back = G.play && c.x < -14.2 && !(c.z > 2 && c.x > -15.6) ? D.lampF : G.play && c.z < -3 ? c.z > -5 ? D.lampC : c.x < -4.5 ? D.lampD : D.lampE : D.lampA; rig.a.position.set(back.position.x, back.position.y - .7, back.position.z); for (const [i, l] of [D.lampC, D.lampD, D.lampE, D.lampF].entries()) l.rotation.z = Math.sin(t * (.7 + i * .1) + i) * .04; rig.a.intensity = (back === D.lampA ? 4.6 : 3.4) * fk * (G.phase >= 13 ? .5 : 1); rig.b.intensity = 3 * fk; rig.c.intensity = 3.4 * fk; D.lampA.rotation.z = Math.sin(t * .9) * .04; D.lampB.rotation.z = Math.sin(t * .8 + 1) * .04; },
    dynamics(dt) {
      if (G.cab && G.cab < 1) G.cab = Math.min(1, G.cab + dt * .8); if (G.cab) D.cab.rotation.y = 1.9 * ease(G.cab); if (G.staff) { G.staff = Math.min(1, G.staff + dt * .6); D.staff.rotation.y = 1.7 * ease(G.staff); } if (G.inner) { G.inner = Math.min(1, G.inner + dt * .7); D.inner.rotation.y = Math.PI / 2 - 1.7 * ease(G.inner); }
      if (G.sw) { G.sw = Math.max(0, G.sw - dt * .5); D.bell.rotation.x = Math.sin(G.t * 6) * .09 * G.sw; }
      if (!G.cine || G.dead) { const b = D.boat; b.position.set(-6, U.uWater.value + Math.sin(U.uTime.value * .9) * .02, 8.9); b.rotation.set(Math.sin(U.uTime.value * .8) * .03, .05, Math.sin(U.uTime.value * .6) * .02); }
    },
  };
}
