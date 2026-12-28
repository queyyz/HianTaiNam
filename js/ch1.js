// Chapter 1. The keeper's house: read, unlock, lower the water, fetch the key, and be caught by the flood.
import { House, GROUND, LOW, MID, HIGH } from './house.js';
import { LOG } from './script.js';
const DOOR = [4.6, 1.3, .5];
export function chapter1(E) {
  const { G, P, U, V, $, clamp, lerp, ease, snd, water, ghost, after, once, say, think, hush, talking, setPhase, choice, die, hunt, paper, lockOpen, flash, cam, film, opt } = E; let W, D;
  const spin = a => { D.crank.rotation.x += a; D.drum.rotation.x -= a; };
  const marks = '<h3>รอยบากระดับน้ำ</h3><ul><li><b>๒๕๒๖</b>๒๑๔ ซม.</li><li><b>๒๔๘๕</b>๑๗๖ ซม.</li><li><b>๒๕๑๘</b>๑๓๙ ซม.</li><li><b>๒๕๐๒</b>๙๘ ซม.</li></ul><p>ปีนี้ยังไม่มีใครมาบาก</p>';

  async function door() {
    if (G.phase === 0) {
      G.busy = true; snd.play('knock', { v: .6, at: DOOR }); if (!await say('k1')) return; for (const id of ['y2', 'y3', 'y4']) if (!await say(id, DOOR)) return; G.busy = false;
      if (G.phase === 0) { setPhase(1); after(2.5, () => { knocks(); after(2.4, () => think('มีอะไรเคาะอยู่ใต้พื้นบ้าน')); }); }
    } else if (G.phase === 5) { snd.play('key', { v: .7 }); G.bed = .01; W.bedCol.on = false; snd.play('door', { v: .8, at: DOOR }); setPhase(6); after(3, () => say('r3')); after(1.2, () => think('ไม่มีใครอยู่ในห้อง')); }
    else if (!talking()) say(G.phase < 3 ? 'y3' : G.phase === 3 ? 'y5' : 'y7', DOOR);
  }
  function knocks() { for (const [i, t] of [0, .55, 1.1].entries()) snd.play('knock', { v: 1 - i * .1, delay: t, at: [1.9, -.3, -1], rev: .6 }); water.ripple(1.9, -1, .7); }
  function winch() {
    if (G.phase < 2) { think(G.phase ? 'กว้านไม่มีมือหมุน ใครถอดเก็บไว้' : 'กว้านประตูน้ำ แต่ไม่มีมือหมุน'); return; }
    setPhase(3); water.to(LOW, 12); G.gate = 1.5; snd.play('burst', { v: .55, at: [4.4, -.5, -11], rate: .7 }); after(5, () => say('y5', [5, .5, -3])); after(9, () => snd.steps('creak', { v: .7, at: [1, 0, -2] }));
  }
  function underCall() {
    snd.play('knock', { v: .4, at: [-5, -1.5, -1] }); G.fear = .4; say('n1', () => { const a = P.yaw + 2.4; return [P.pos.x - Math.sin(a) * 4, -1.8, P.pos.z - Math.cos(a) * 4]; });
    after(1.6, () => choice(a => { G.answered = !!a; if (a) { think('ครับ ผมอยู่ตรงนี้', 2); after(1.8, () => { hush(); say('n2', [P.pos.x, -1.9, P.pos.z]); water.ripple(P.pos.x + .6, P.pos.z, 1); G.fear = .7; }); } else think('อย่าขานรับ', 2); }));
  }
  function takeKey() {
    snd.play('key', { v: .7 }); setPhase(4); choice(null); G.fear = .8; think('ได้แล้ว');
    after(.9, () => { snd.play('clank', { v: 1, rate: .5, at: [4.5, .6, -7.3], rev: .8 }); snd.play('burst', { v: .95, rate: .8, at: [4.4, -1, -10] }); G.gate = 0; D.crank.rotation.x += 9; water.to(MID, G.answered ? 17 : 20); });
    after(1.7, () => { hush(); say('y6', [6.5, .5, -5]); ghost.show('chase', -7.5, U.uWater.value - .3, -.4, -Math.PI / 2); });
  }
  function flood7(restore) {
    G.alert = 0; G.wp = null; ghost.show('hunt', restore ? -2.6 : -1.5, .1, restore ? -1.6 : -2, 2);
    if (restore) { water.set(HIGH - .3); water.to(HIGH, 3); return; }
    say('r4'); G.fear = .6; after(3.2, () => { snd.play('burst', { v: 1.1 }); snd.play('thunder', { v: .6 }); flash(.7); water.to(HIGH, 11); G.shake = 1; }); after(9.5, () => say('y8', () => [ghost.pos.x, .4, ghost.pos.z])); after(15, () => { if (G.phase === 7) think('เธอตามจากคลื่นน้ำ ถ้ายืนนิ่งบนของแห้ง เธอจะหาไม่เจอ', 5); });
  }
  function leave() { // cutting loose, and what takes hold of the boat
    G.phase = 8; G.busy = true; G.hold = 0; $('hud').hidden = true; G.timers.length = 0; hush(); snd.steps('creak', { v: .8 }); D.rope.visible = false; ghost.off(); G.fear = .25; let t = 0; const from = cam.position.clone(), y0 = P.yaw; $('touch').hidden = true;
    after(5, () => say('r5')); after(10.5, () => say('r6')); after(12.5, () => snd.play('knock', { v: .8, at: [cam.position.x, .3, cam.position.z + 1] })); after(17.5, () => { snd.play('sting', { v: 1 }); snd.play('hum', { v: .5 }); });
    G.cine = dt => { t += dt; const w = U.uWater.value, k = clamp(t / 2.2, 0, 1), e = k * k * (3 - 2 * k), bz = 7.4 + Math.max(0, t - 2) * .62, b = D.boat; b.rotation.y = lerp(0, Math.PI / 2, clamp(t / 6, 0, 1)); b.position.set(lerp(1.2, .3, clamp(t / 4, 0, 1)), w, bz); b.rotation.z = Math.sin(t * 1.1) * .03;
      const seat = V(b.position.x, w + 1.12 + Math.sin(t * 1.2) * .02, bz + .55); cam.position.lerpVectors(from, seat, e); P.yaw = lerp(y0, Math.round(y0 / 6.283) * 6.283 + Math.sin(t * .3) * .05, e); P.pitch = lerp(P.pitch, -.05, dt * 2);
      if (t > 14.5) { const q = clamp((t - 14.5) / 2.6, 0, 1), s = q * q * (3 - 2 * q); P.pitch = lerp(-.05, -.46, s); P.yaw = lerp(P.yaw, -.30 + Math.round((P.yaw + .30) / 6.28319) * 6.28319, s); const h = ghost.hand; h.visible = true; h.position.set(b.position.x + .62, w - .62 + clamp((t - 15.5) / 1.4, 0, 1) * .34, bz - .50); h.rotation.set(.15, 2.0, .42); }
      if (t > 19) film.f.fade.value = clamp(1 - (t - 19) * 1.4, 0, 1); if (t > 20.4) { G.cine = null; ghost.hand.visible = false; E.next(2); } };
  }
  // ---- the other ending: behind the door
  function behind() {
    let done = false; const call = () => { if (done) return; done = true; G.busy = true; say('k7').then(ok => { if (!ok) return; let t = 0; G.cine = dt => { t += dt; film.f.fade.value = clamp(1 - t / 2.5, 0, 1); if (t > 3.2) E.finish('ตอนจบ คนหลังประตู', 'คุณไม่ได้ขานรับ บานกลางจึงไม่เคยเปิด\nคืนน้ำหลากปีถัดมา มีคนเห็นตะเกียงแกว่งอยู่ที่บ้านหลังสุดท้ายในคุ้งน้ำ และมีเสียงผู้ชายเรียกอยู่หลังประตู', true); }; }); };
    E.behindCall = call; G.phase = 30; W.bedCol.on = true; D.bed.rotation.y = Math.PI / 2; D.lock.visible = true; D.knife.visible = false; G.bed = 0; water.set(MID); P.pos.set(5.6, 0, .6); P.y = P.eyeY = 0; P.yaw = Math.PI / 2; P.pitch = 0; P.on = false; P.depth = 0; G.busy = false; $('goal').textContent = '';
    film.f.fade.value = 0; after(1.5, () => think('ห้องนี้... ประตูล็อกจากข้างนอก')); after(6, () => say('y14', [7, .8, 1.8])); after(10.5, () => { snd.play('knock', { v: .6, at: [0, -.2, 6.5] }); }); for (let i = 0; i < 7; i++) after(12 + i * .62, () => snd.steps('step', { v: .8, at: [i * .35, .1, 5.2 - i * .7] })); after(12.5, () => think('มีคนพายเรือมา')); after(17, () => { think('เรียกเขาสิ'); $('goal').textContent = 'เรียกคนข้างนอก'; }); after(32, call);
  }

  const things = [
    { p: V(4.14, 1.05, .5), r: 1.9, when: () => G.phase === 30, label: () => 'เรียกคนข้างนอก', use: () => E.behindCall() },
    { p: V(3.93, 1.05, .5), r: 1.7, when: () => G.phase < 6 && !G.bed, label: () => G.phase === 5 ? 'ไขกุญแจ' : G.phase === 0 ? 'เรียกคนในห้อง' : 'คุยกับยาย', hold: () => G.phase === 5 ? 1.4 : 0, use: door },
    { p: V(3.0, .78, -2.5), r: 1.7, when: () => G.phase < 9, label: () => 'อ่านสมุดบันทึก', use: () => paper(LOG) },
    { p: V(0, 1.25, -.2), r: 1.55, when: () => G.phase < 9, label: () => 'ดูรอยระดับน้ำที่เสา', use: () => paper(marks) },
    { p: V(-3.42, 1.05, -1.25), r: 1.6, when: () => G.phase < 2 && !G.cab, label: () => 'หมุนรหัสตู้', use: () => lockOpen('214', 'ตู้ล็อกด้วยรหัสสามหลัก', () => { G.cab = .01; D.pad.visible = false; snd.play('clank', { v: .6 }); snd.play('door', { v: .4, rate: 1.4 }); }) },
    { p: V(-3.6, .75, -1.2), r: 1.8, when: () => G.cab && G.phase < 2, label: () => 'หยิบมือหมุนกว้าน', use: () => { snd.play('clank', { v: .5 }); setPhase(2); think('มือหมุนกว้าน ใช้กับกว้านหลังบ้านได้'); } },
    { p: V(4.6, .7, -7.3), r: 1.8, when: () => G.phase < 3, label: () => G.phase === 2 ? 'หมุนกว้านลดน้ำ' : 'ดูกว้าน', hold: () => G.phase === 2 ? 3.2 : 0, use: winch, tick: d => { D.crank.visible = true; spin(d * 3); if ((G.cl = (G.cl || 0) - d) < 0) { G.cl = .42; snd.play('clank', { v: .45, rate: .8 + Math.random() * .2, at: [4.5, .6, -7.3] }); } } },
    { p: V(-1.3, -.9, 3.1), r: 1.7, when: () => G.phase === 3, label: () => 'แกะกุญแจออกจากเส้นผม', hold: () => 1.8, use: takeKey, tick: () => { G.fear = Math.max(G.fear, .45); } },
    { p: V(6.4, 1.45, -2.9), r: 1.9, when: () => G.phase >= 6, label: () => 'ดูรูปบนผนัง', use: () => think('นางแม้น ผู้เฝ้าประตูน้ำ เสียไปตั้งแต่ปีสองหก แล้วเมื่อกี้เราคุยกับใคร', 5) },
    { p: V(5.0, .78, -2.5), r: 1.7, when: () => G.phase === 6, label: () => 'หยิบมีด', use: () => { snd.play('clank', { v: .3, rate: 1.7 }); setPhase(7); flood7(); } },
    { p: V(.78, .78, 5.93), r: 1.75, when: () => G.phase < 9, label: () => G.phase === 7 ? 'ตัดเชือกเรือ' : 'ดูเชือกเรือ', hold: () => G.phase === 7 ? 2.4 : 0, from: () => G.cut || 0, use: () => G.phase === 7 ? leave() : think(G.phase >= 4 ? 'ปมตึงจนแกะไม่ออก ต้องหาอะไรมาตัด' : 'ผูกไว้แน่นดี ยังไปไม่ได้ มีคนรออยู่ข้างใน'), tick: d => { G.cut = G.hold; if ((G.cl = (G.cl || 0) - d) < 0) { G.cl = .3; snd.steps('creak', { v: .35, rate: 2.2 }); } } },
  ];
  function chase(dt) {
    const d = Math.hypot(P.pos.x - ghost.pos.x, P.pos.z - ghost.pos.z); let tx = P.pos.x, tz = P.pos.z; if (ghost.pos.x < -4.1) { tx = -3.6; tz = -.4; }
    if (P.y > -.6) { G.fear = .5; ghost.swim(7.25, -3.9, 1.6, dt, .2, water); if (once('p4out')) { snd.play('sting', { v: .7 }); for (let i = 0; i < 3; i++) after(i * .4, () => { snd.play('knock', { v: .9, at: [7.2, -.6, -4.5] }); }); setPhase(5); after(2.4, () => { ghost.off(); say('y7', DOOR); }); } return; }
    ghost.reach = clamp(1.8 - d, 0, 1); ghost.swim(tx, tz, G.answered ? 2.3 : 2.0, dt, .22, water); G.fear = Math.max(G.fear, clamp(1.2 - d / 7, .4, 1)); if (d < .85 && P.depth > .12) die('พอแกะกุญแจได้แล้ว ให้วิ่งไปหาแสงตะเกียงที่บันไดทันที'); else if (cam.position.y < U.uWater.value + .02) die('น้ำท่วมเร็วกว่าที่คิด ให้วิ่งไปหาแสงตะเกียงที่บันไดทันที');
  }

  return {
    id: 1, roof: [-4.5, 8.5, -8.1, 6.6], slabs: [[-4, 8, -3, 6, 0]], things, behind,
    spawn: { 0: [0, 5.1, 0], 1: [2.6, .4, -1.2], 2: [-3.0, -1.25, 1.2], 3: [5.4, -6.4, -.6], 5: [7.2, -7.1, 1.2], 7: [5.4, -.4, 1.2] },
    goals: {
      0: ['เข้าไปดูในบ้าน', 'ประตูหน้าบ้านเปิดอยู่ มีเสียงคนอยู่หลังประตูห้องด้านขวา'],
      1: ['หามือหมุนกว้านเพื่อลดน้ำ', 'อ่านสมุดบนโต๊ะ แล้วดูรอยระดับน้ำที่เสากลางบ้าน'],
      2: ['ไปหมุนกว้านที่ชานหลังบ้าน', 'ผ่านครัวออกไปทางขวา กว้านอยู่ติดราว ใต้ตะเกียง'],
      3: ['ลงใต้ถุนไปหากุญแจ', 'บันไดลงอยู่ข้างกว้าน กุญแจผูกไว้กับเสาฝั่งหน้าบ้าน'],
      4: ['น้ำกำลังขึ้น กลับขึ้นบันได', 'บันไดอยู่ตรงแสงตะเกียง'],
      5: ['เอากุญแจไปไขห้องยาย', 'ประตูอยู่ในห้องใหญ่ ฝั่งขวา'],
      6: ['ดูในห้อง', 'มีของวางอยู่บนโต๊ะข้างวิทยุ'],
      7: ['ตัดเชือกเรือที่หน้าชาน', 'เธอตามจากคลื่นน้ำ ขึ้นยืนบนของแห้งแล้วรอให้เธอว่ายห่างก่อน ม้านั่งหน้าชานอยู่ใกล้เชือก'],
    },
    nav: { room: p => p.x > 4 ? 'bed' : p.z > 3 ? 'ver' : 'main', doors: [{ a: 'main', b: 'bed', x: 4, z: .48, nx: 1, nz: 0 }, { a: 'main', b: 'ver', x: 0, z: 3, nx: 0, nz: 1 }], odds: ['main', 'main', 'ver', 'bed'], wander: { bed: [[5, -1], [6.8, -.6]], main: [[-1, .2], [2, 1], [1.2, -2.1], [-2.4, -1.6]], ver: [[-2, 4.2], [2.4, 4.3]] } },
    canCatch: () => water.level > .2,
    tip: p => p.pos.z > 4.2 ? 'ตัดเชือกจากบนม้านั่งได้ ไม่ต้องยืนในน้ำ หรือตัดทีละนิดแล้วรีบขึ้นที่แห้ง รอยเดิมไม่หาย' : 'ยืนบนของแห้ง เช่น เตียง หีบ หรือม้านั่ง แล้วรอให้เธอว่ายห่างก่อนค่อยลงน้ำ',
    deepOk: () => G.phase === 4, stone: () => P.y < -.6, outside: p => p.z > 3.05 || p.z < -3 && p.x > 2,
    unload() { W = D = null; },
    build() { W = new House(E.scene); D = W.dyn; E.rig.a.position.set(0, 1.92, .9); E.rig.a.color.set(0xff9a45); E.rig.a.distance = 9; E.rig.b.position.set(6.4, 1.3, -6.9); E.rig.b.color.set(0xff8a3c); E.rig.b.distance = 6; E.rig.c.position.set(-7, 5.5, 13); E.rig.c.color.set(0xa9c4cf); E.rig.c.distance = 26; return W; },
    phase(n) { D.crankItem.visible = n < 2; D.crank.visible = n >= 3; D.key.visible = n < 4; D.knife.visible = n < 7; D.lock.visible = n < 6; },
    restore(n) {
      G.cab = n >= 2 ? 1 : 0; D.cabL.rotation.y = n >= 2 ? 1.9 : 0; D.cabR.rotation.y = n >= 2 ? -1.9 : 0; D.pad.visible = n < 2; G.bed = n >= 6 ? 1 : 0; W.bedCol.on = n < 6; D.bed.rotation.y = Math.PI / 2 + (n >= 6 ? 1.75 : 0);
      water.set(n === 3 ? LOW : n >= 7 ? HIGH - .3 : MID); U.uWater.value = water.level; W.gap.on = true; G.gate = n === 3 ? 1.5 : 0; D.gate.position.y = G.gate; D.boat.position.set(1.2, U.uWater.value, 7.3); D.rope.visible = true;
    },
    restored(n) { if (n === 7) flood7(true); },
    events(dt) {
      if (G.phase === 30) return; const { x, z } = P.pos, up = P.y > -.7;
      if (G.phase === 0 && once('p0radio')) after(1.2, () => { say('r1'); say('r2'); });
      if (G.phase === 0 && z < 2.6 && up && once('p0y1')) { hush(); say('y1', DOOR); }
      if (G.phase >= 1 && G.phase < 3 && !G.hole && up && Math.hypot(x - 1.9, z + 1.05) < 2.1 && P.pitch < -.22 && once('p1hole')) { G.hole = 1; ghost.show('pass', 1.9, U.uWater.value - .5, 1.6, 0); ghost.speed = 0; snd.play('hum', { v: .22, at: [1.9, -.4, -1], rev: .7 }); }
      if (ghost.mode === 'pass') { const near = Math.abs(ghost.pos.z + 1.25) < .55; ghost.reach = near ? .8 : 0; if (near && once('p1face')) { snd.play('sting', { v: .55 }); G.fear = .9; } ghost.swim(1.9, -4.2, near ? .24 : .95, dt, .115, water); if (ghost.pos.z < -3.6) { ghost.off(); G.hole = 0; think('มีคนอยู่ใต้น้ำ'); } }
      if (G.phase === 2 && x < 1 && z < -4.2 && z > -7 && up && once('p2kit')) for (let i = 0; i < 9; i++) after(.8 + i * .42, () => { const k = Math.max(.12, 1 - i / 9), a = P.yaw; water.ripple(P.pos.x + Math.sin(a) * (3.4 * k + .5), P.pos.z + Math.cos(a) * (3.4 * k + .5), .55); snd.steps('wade', { v: .5, at: [P.pos.x + Math.sin(a) * (3.4 * k + .5), -.3, P.pos.z + Math.cos(a) * (3.4 * k + .5)], lp: 1400 }); G.fear = Math.max(G.fear, .5 * (1 - k)); });
      if (G.phase === 3 && !up && z > -1.6 && once('p3call')) underCall();
      if (G.phase === 6 && x > 4.6 && once('p6in')) G.fear = .4;
      if (G.phase >= 5 && G.phase < 8 && cam.position.y < U.uWater.value + .02) return die('ใต้ถุนจมหมดแล้ว อยู่บนเรือนไว้');
      if (ghost.mode === 'chase') chase(dt); else if (ghost.mode === 'hunt') hunt(dt);
    },
    light(rig, t, fk) {
      const c = cam.position, below = c.y < -.25, inBed = c.x > 4 && c.z > -3 && c.z < 3; rig.c.intensity = G.play ? 0 : 26; rig.a.intensity = 5 * fk * (below ? .05 : inBed && (G.phase < 6 || G.phase === 30) ? G.phase === 30 ? 1.2 : .1 : 1) * (G.phase >= 7 ? .55 : 1); rig.b.intensity = 2.6 * fk; D.lamp.rotation.z = Math.sin(t * .9) * .03;
    },
    dynamics(dt) {
      if (G.cab && G.cab < 1) G.cab = Math.min(1, G.cab + dt * .8); if (G.cab) { D.cabL.rotation.y = 1.9 * ease(G.cab); D.cabR.rotation.y = -1.9 * ease(G.cab); } if (G.bed && G.bed < 1) G.bed = Math.min(1, G.bed + dt * .45); if (G.bed) D.bed.rotation.y = Math.PI / 2 + 1.75 * ease(G.bed); if (G.gate !== undefined) D.gate.position.y += (G.gate - D.gate.position.y) * Math.min(1, dt * .8); if (water.moving && G.phase === 4) spin(-dt * 14);
      if (!G.cine || G.dead) { const b = D.boat; b.position.set(1.2, U.uWater.value + Math.sin(U.uTime.value * .9) * .02, 7.3); b.rotation.set(Math.sin(U.uTime.value * .8) * .03, .08, Math.sin(U.uTime.value * .6) * .02); }
    },
  };
}
