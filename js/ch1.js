// Chapter 1. The keeper's house: read, unlock, lower the water, fetch the key, and be caught by the flood.
import { House, GROUND, LOW, MID, HIGH } from './house.js';
import { LOG, LEVELS } from './script.js';
import { sheet } from './map.js';
const DOOR = [4.6, 1.3, .5], WEST = p => p.x < -4.15, PHONE = [11.4, .85, 3.72];
export function chapter1(E) {
  const { G, P, U, V, $, clamp, lerp, ease, snd, water, ghost, after, once, say, think, hush, talking, setPhase, choice, die, hunt, paper, lockOpen, flash, cam, film, opt, yai, creep, lit, doubles: [nu, ma] } = E, S = () => E.S; let W, D;
  const spin = a => { D.crank.rotation.x += a; D.drum.rotation.x -= a; };
  const marks = '<h3>รอยบากระดับน้ำ</h3><ul><li><b>๒๕๒๖</b><i>ถูกขูดออก</i></li><li><b>๒๔๘๕</b>๑๗๖ ซม.</li><li><b>๒๕๑๘</b>๑๓๙ ซม.</li><li><b>๒๕๐๒</b>๙๘ ซม.</li></ul><p>รอยสูงสุดอยู่เหนือหัวพอดี แต่ตัวเลขถูกมีดขูดจนอ่านไม่ออก</p>';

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
    if (!G.bag.pin) { think('สลักกว้านก็หายไปด้วย ในสมุดเขียนว่าแขวนไว้ที่โรงเรือ', 4); E.goal(); return; }
    yai.off(); setPhase(3); water.to(LOW, 12); G.gate = 1.5; snd.play('burst', { v: .55, at: [4.4, -.5, -11], rate: .7 }); after(5, () => say('y5', [5, .5, -3])); after(9, () => snd.steps('creak', { v: .7, at: [1, 0, -2] }));
  }
  function underCall() {
    snd.play('knock', { v: .4, at: [-5, -1.5, -1] }); G.fear = .4; say('n1', () => { const a = P.yaw + 2.4; return [P.pos.x - Math.sin(a) * 4, -1.8, P.pos.z - Math.cos(a) * 4]; });
    after(1.6, () => choice(a => { G.answered = !!a; if (a) { think('ครับ ผมอยู่ตรงนี้', 2); after(1.8, () => { hush(); say('n2', [P.pos.x, -1.9, P.pos.z]); water.ripple(P.pos.x + .6, P.pos.z, 1); G.fear = .7; }); } else think('อย่าขานรับ', 2); }));
  }
  function takeKey() {
    snd.play('key', { v: .7 }); setPhase(4); choice(null); G.fear = .8; think('ได้แล้ว');
    after(.9, () => { snd.play('clank', { v: 1, rate: .5, at: [4.5, .6, -7.3], rev: .8 }); snd.play('burst', { v: .95, rate: .8, at: [4.4, -1, -10] }); G.gate = 0; D.crank.rotation.x += 9; water.to(MID, G.answered ? 17 : 20); });
    after(1.7, () => { hush(); say('y6', [6.5, .5, -5]); ghost.show('chase', -7.5, U.uWater.value - .3, -.4, -Math.PI / 2); ghost.att = 1; });
  }
  function flood7(restore) {
    G.alert = 0; G.wp = null; W.frontCol.on = true; G.front = restore ? 1 : .01; yai.off(); yai.m = { lit: 0, gone: 1e9 }; ghost.show('hunt', restore ? -2.6 : -1.5, .1, restore ? -1.6 : -2, 2);
    if (restore) { water.set(HIGH - .3); water.to(HIGH, 3); return; }
    say('r4'); G.fear = .6; after(3.2, () => { snd.play('burst', { v: 1.1 }); snd.play('thunder', { v: .6 }); flash(.7); water.to(HIGH, 11); G.shake = 1; }); after(2, () => { snd.play('slam', { v: 1.2, at: [0, 1, 3] }); G.shake = .5; }); after(9.5, () => say('y8', () => [ghost.pos.x, .4, ghost.pos.z])); after(15, () => { if (G.phase === 7) think('เธอตามจากคลื่นน้ำ ถ้ายืนนิ่งบนของแห้ง เธอจะหาไม่เจอ', 5); });
  }
  function leave() { // cutting loose, and what takes hold of the boat
    G.phase = 8; G.busy = true; G.hold = 0; $('hud').hidden = true; G.timers.length = 0; hush(); snd.steps('creak', { v: .8 }); D.rope.visible = false; ghost.off(); yai.off(); S().reset(); G.fear = .25; let t = 0; const from = cam.position.clone(), y0 = P.yaw; $('touch').hidden = true;
    after(5, () => say('r5')); after(10.5, () => say('r6')); after(12.5, () => snd.play('knock', { v: .8, at: [cam.position.x, .3, cam.position.z + 1] })); after(17.5, () => { snd.play('sting', { v: 1 }); snd.play('hum', { v: .5 }); });
    G.cine = dt => { t += dt; const w = U.uWater.value, k = clamp(t / 2.2, 0, 1), e = k * k * (3 - 2 * k), bz = 7.4 + Math.max(0, t - 2) * .62, b = D.boat; b.rotation.y = lerp(0, Math.PI / 2, clamp(t / 6, 0, 1)); b.position.set(lerp(1.2, .3, clamp(t / 4, 0, 1)), w, bz); b.rotation.z = Math.sin(t * 1.1) * .03;
      const seat = V(b.position.x, w + 1.12 + Math.sin(t * 1.2) * .02, bz + .55); cam.position.lerpVectors(from, seat, e); P.yaw = lerp(y0, Math.round(y0 / 6.283) * 6.283 + Math.sin(t * .3) * .05, e); P.pitch = lerp(P.pitch, -.05, dt * 2);
      if (t > 14.5) { const q = clamp((t - 14.5) / 2.6, 0, 1), s = q * q * (3 - 2 * q); P.pitch = lerp(-.05, -.46, s); P.yaw = lerp(P.yaw, -.30 + Math.round((P.yaw + .30) / 6.28319) * 6.28319, s); const h = ghost.hand; h.visible = true; h.position.set(b.position.x + .62, w - .62 + clamp((t - 15.5) / 1.4, 0, 1) * .34, bz - .50); h.rotation.set(.15, 2.0, .42); }
      if (t > 19) film.f.fade.value = clamp(1 - (t - 19) * 1.4, 0, 1); if (t > 20.4) { G.cine = null; ghost.hand.visible = false; E.next(2); } };
  }
  // ---- the other ending: behind the door
  function behind() {
    let done = false; const call = () => { if (done) return; done = true; G.busy = true; say('k7').then(ok => { if (!ok) return; let t = 0; G.cine = dt => { t += dt; film.f.fade.value = clamp(1 - t / 2.5, 0, 1); if (t > 3.2) E.finish('ตอนจบ คนหลังประตู', 'คุณไม่ได้ขานรับ บานกลางจึงไม่เคยเปิด\nคืนน้ำหลากปีถัดมา มีคนเห็นตะเกียงแกว่งอยู่ที่บ้านหลังสุดท้ายในคุ้งน้ำ และมีเสียงผู้ชายเรียกอยู่หลังประตู', true); }; }); };
    E.behindCall = call; G.phase = 30; W.bedCol.on = true; D.bed.rotation.y = Math.PI / 2; D.lock.visible = true; D.knife.visible = false; G.bed = 0; water.set(MID); P.pos.set(5.6, 0, .6); P.y = P.eyeY = 0; P.yaw = Math.PI / 2; P.pitch = 0; P.on = false; P.depth = 0; G.busy = false; G.calling = false; E.goal();
    film.f.fade.value = 0; after(1.5, () => think('ห้องนี้... ประตูล็อกจากข้างนอก')); after(6, () => say('y14', [7, .8, 1.8])); after(10.5, () => { snd.play('knock', { v: .6, at: [0, -.2, 6.5] }); }); for (let i = 0; i < 7; i++) after(12 + i * .62, () => snd.foot('wood', 0, .6, { v: 1.3, damp: 1, at: [i * .35, .1, 5.2 - i * .7] })); after(12.5, () => think('มีคนพายเรือมา')); after(17, () => { think('เรียกเขาสิ'); G.calling = true; E.goal(); }); after(32, call);
  }

  function bookRead() { paper(LEVELS); if (!G.bag.lv) { G.bag.lv = 1; E.keep(); after(.2, () => E.goal()); after(1.6, () => { if (G.phase < 3) { G.ringing = 24; G.rt = 0; G.fear = Math.max(G.fear, .3); } }); } }
  async function phoneUp() {
    if (!G.ringing) return think('โทรศัพท์ของกรม สายขาดห้อยอยู่ใต้โต๊ะ', 3.5);
    G.ringing = 0; snd.play('click', { v: .8, at: PHONE }); G.fear = .5; if (!await say('p1', PHONE)) return; if (!await say('p2', PHONE)) return; think('สายขาดอยู่แบบนี้... แล้วใครโทรมา', 3.5); G.ev.phone = true;
  }
  const things = [
    { p: V(10.82, .8, 3.86), r: 1.7, when: () => G.phase < 9, label: () => 'อ่านสมุดวัดน้ำ', use: bookRead },
    { p: V(...PHONE), r: 1.6, when: () => G.phase < 9, label: () => G.ringing ? 'รับโทรศัพท์' : 'ดูโทรศัพท์', use: phoneUp },
    { p: V(2.6, -1.75, -.7), r: 1.9, when: () => G.phase === 3, label: () => 'ดูเรือคว่ำ', use: () => { think('เรือของโรงเรียน ผ้าใบขาดคลุมอยู่... กลิ่นผ้าใบเปียกนี่ เหมือนเคยได้กลิ่นมาก่อน', 4.5); G.fear = Math.max(G.fear, .35); } },
    { p: V(1.3, -1.2, 3.1), r: 1.6, when: () => G.phase === 3, label: () => 'ดูรอยเล็บที่เสา', use: () => { think('รอยเล็บเด็ก มีเศษเสื้อนักเรียนพันอยู่ มีเด็กเกาะเสาต้นนี้ไว้ทั้งคืน', 4.5); G.fear = Math.max(G.fear, .4); } },
    { p: V(4.62, .05, -.62), r: 1.9, when: () => G.phase === 6, label: () => 'ดูร่องกระดาน', use: () => think('ห้องนี้ล็อกจากข้างใน ร่องกว้างพอให้กุญแจหล่น... ยายหย่อนกุญแจลงไปเอง', 5) },
    { p: V(1.15, 1.5, 3.12), r: 2, flat: true, label: () => 'ดูแผนที่', use: () => { paper(sheet(1)); if (!G.bag.map1) { G.bag.map1 = 1; E.keep(); } } },
    { p: V(4.14, 1.05, .5), r: 1.9, when: () => G.phase === 30, label: () => 'เรียกคนข้างนอก', use: () => E.behindCall() },
    { p: V(3.93, 1.05, .5), r: 1.7, when: () => G.phase < 6 && !G.bed, label: () => G.phase === 5 ? 'ไขกุญแจ' : G.phase === 0 ? 'เรียกคนในห้อง' : 'คุยกับยาย', hold: () => G.phase === 5 ? 1.4 : 0, use: door },
    { p: V(-13.5, .78, 2.35), r: 1.7, when: () => G.phase < 9, label: () => 'อ่านสมุดบันทึก', use: () => { paper(LOG); G.bag.log = 1; E.keep(); after(.2, () => E.goal()); } },
    { p: V(0, 1.1, 2.95), r: 1.7, when: () => G.phase === 7, label: () => 'ดันประตู', use: () => { snd.play('slam', { v: .9, at: [0, 1, 3] }); G.shake = .3; think('มีอะไรดันไว้จากข้างนอก ต้องอ้อมไปทางครัว ข้ามเรือนเล็กไปหน้าชาน', 4.5); } },
    { p: V(13.35, .83, -8.4), r: 1.8, when: () => G.phase < 3 && !G.bag.pin, label: () => 'หยิบสลักกว้าน', use: () => { G.bag.pin = 1; E.keep(); D.pin.visible = false; snd.play('key', { v: .6, rate: .7 }); think(G.phase < 2 ? 'สลักกว้าน เหลือแต่มือหมุน' : 'สลักกว้าน ครบแล้ว ไปหมุนกว้านได้'); E.goal(); after(1.3, () => { snd.play('slam', { v: 1.2, at: [10.2, 1, -7.1] }); G.shake = .5; G.fear = .6; }); after(2.6, () => S().busy() || S().crawl(ma, { x: 11.1, y: -.1, z: -7.1 })); } },
    { p: V(-10.3, 1.12, 1.72), r: 1.7, when: () => G.phase < 7, label: () => 'ส่องกระจก', use: () => { if (once('mirror')) { think('กระจกฝ้า เห็นแต่เงาตัวเอง... กับอีกคน', 2.2); after(1.5, () => S().outOf(nu, -10.3, 1.15, 1.70, 0)); } else think('ไม่มีใคร มีแต่เงาตัวเอง'); } },
    { p: V(-10.9, 1.0, 5.5), r: 1.5, when: () => G.phase < 7, label: () => 'ดูจักรเย็บผ้า', use: () => { think('ผ้ายังคาจักรอยู่ เสื้อเด็กนักเรียน ปักชื่อไว้ครึ่งเดียว', 4); snd.play('clank', { v: .2, rate: 2 }); } },
    { p: V(-12.0, 1.6, 5.9), r: 1.8, when: () => G.phase < 7, label: () => 'ดูรูปถ่าย', use: () => think('ผู้หญิงผมขาวกับลูกสาว หลังรูปเขียนว่า แม่แม้น กับ นวล', 4) },
    { p: V(0, 1.25, -.2), r: 1.55, when: () => G.phase < 9, label: () => 'ดูรอยระดับน้ำที่เสา', use: () => { paper(marks); if (!G.bag.marks) { G.bag.marks = 1; E.keep(); } } },
    { p: V(-13.42, 1.05, -1.25), r: 1.6, when: () => G.phase < 2 && !G.cab, label: () => 'หมุนรหัสตู้', use: () => lockOpen('214', 'ตู้ล็อกด้วยรหัสสามหลัก', () => { G.cab = .01; D.pad.visible = false; snd.play('clank', { v: .6 }); snd.play('door', { v: .4, rate: 1.4 }); after(.75, () => S().outOf(nu, -13.75, 1.45, -1.25, Math.PI / 2)); }) },
    { p: V(-13.6, .75, -1.2), r: 1.8, when: () => G.cab && G.phase < 2, label: () => 'หยิบมือหมุนกว้าน', use: () => { snd.play('clank', { v: .5 }); setPhase(2); think(G.bag.pin ? 'มือหมุนกว้าน ใช้กับกว้านหลังบ้านได้' : 'มือหมุนกว้าน ยังขาดสลัก ในสมุดบอกว่าอยู่ที่โรงเรือ', 4); after(3, () => { if (G.phase === 2 && !yai.m && !yai.root.visible) weep(); }); } },
    { p: V(4.6, .7, -7.3), r: 1.8, when: () => G.phase < 3, label: () => G.phase === 2 ? 'หมุนกว้านลดน้ำ' : 'ดูกว้าน', hold: () => G.phase === 2 ? 3.2 : 0, use: winch, tick: d => { D.crank.visible = true; spin(d * 3); if ((G.cl = (G.cl || 0) - d) < 0) { G.cl = .42; snd.play('clank', { v: .45, rate: .8 + Math.random() * .2, at: [4.5, .6, -7.3] }); } } },
    { p: V(-1.3, -.9, 3.1), r: 1.7, when: () => G.phase === 3, label: () => 'แกะกุญแจออกจากเส้นผม', hold: () => 1.8, use: takeKey, tick: () => { G.fear = Math.max(G.fear, .45); } },
    { p: V(6.4, 1.45, -2.9), r: 1.9, when: () => G.phase >= 6, label: () => 'ดูรูปบนผนัง', use: () => { think('นางแม้น ผู้เฝ้าประตูน้ำ เสียไปตั้งแต่ปีสองหก แล้วเมื่อกี้เราคุยกับใคร', 5); if (once('portrait')) after(4.2, () => { if (G.phase === 6) S().outOf(ma, 6.4, 1.56, -2.93, 0); }); } },
    { p: V(5.0, .78, -2.5), r: 1.7, when: () => G.phase === 6, label: () => 'หยิบมีด', use: () => { snd.play('clank', { v: .3, rate: 1.7 }); setPhase(7); flood7(); } },
    { p: V(.78, .78, 5.93), r: 1.75, when: () => G.phase < 9, label: () => G.phase === 7 ? 'ตัดเชือกเรือ' : 'ดูเชือกเรือ', hold: () => G.phase === 7 ? 2.4 : 0, from: () => G.cut || 0, use: () => G.phase === 7 ? leave() : think(G.phase >= 4 ? 'ปมตึงจนแกะไม่ออก ต้องหาอะไรมาตัด' : 'ผูกไว้แน่นดี ยังไปไม่ได้ มีคนรออยู่ข้างใน'), tick: d => { G.cut = G.hold; if ((G.cl = (G.cl || 0) - d) < 0) { G.cl = .3; snd.steps('creak', { v: .35, rate: 2.2 }); } } },
  ];
  /** somebody is crying by the way out of the little house */
  function weep() { yai.show('weep', -9.0, 1.2, 2.95, -2.2, 'sit'); yai.gaze = 0; G.wt = 0; }
  function mother(dt) {
    if (yai.mode === 'weep') { const d = Math.hypot(P.pos.x - yai.pos.x, P.pos.z - yai.pos.z); if ((G.wt -= dt) < 0) { G.wt = 2.4; snd.play('breath', { v: .9, rate: 1.5, at: [yai.pos.x, .6, yai.pos.z], rev: .5 }); } if (!WEST(P.pos)) return yai.off(); if (d < 3.1 && P.pos.z > 1.2) { yai.mode = 'creep'; yai.gaze = 1; yai.fast = 2; yai.m = { lit: 0, gone: 0, wait: 2.2 }; yai.pose('stand'); snd.play('stab', { v: .8 }); snd.play('bone', { v: 1, at: [yai.pos.x, 1, yai.pos.z] }); G.fear = .9; say('y16', [yai.pos.x, 1.4, yai.pos.z]); } return; }
    if (G.phase === 2) { if (WEST(P.pos)) { if (!yai.m && !yai.root.visible && !G.lines.length && Math.hypot(P.pos.x + 9, P.pos.z - 2.95) > 3.6) return weep(); if (yai.m) creep(dt, yai, { speed: .85, zone: WEST }); } else { if (!G.bag.out) { G.bag.out = 1; E.keep(); } if (yai.root.visible) { yai.off(); if (yai.m) yai.m.gone = 5; } } }
    else if (G.phase === 7) { if (yai.m.gone > 1e6 && (P.pos.z < -3.1 || WEST(P.pos))) yai.m.gone = 5; creep(dt, yai, { speed: .8, gap: 20 }); }
  }
  function chase(dt) {
    const d = Math.hypot(P.pos.x - ghost.pos.x, P.pos.z - ghost.pos.z); let tx = P.pos.x, tz = P.pos.z; if (ghost.pos.x < -4.1) { tx = -3.6; tz = -.4; }
    if (P.y > -.6) { G.fear = .5; ghost.swim(7.25, -3.9, 1.6, dt, .2, water); if (once('p4out')) { snd.play('sting', { v: .7 }); for (let i = 0; i < 3; i++) after(i * .4, () => { snd.play('knock', { v: .9, at: [7.2, -.6, -4.5] }); }); setPhase(5); after(2.4, () => { ghost.off(); say('y7', DOOR); }); } return; }
    ghost.reach = clamp(1.8 - d, 0, 1); ghost.swim(tx, tz, G.answered ? 2.3 : 2.0, dt, .22, water); G.fear = Math.max(G.fear, clamp(1.2 - d / 7, .4, 1)); if (d < .85 && P.depth > .12 && !E.S.covers()) die('พอแกะกุญแจได้แล้ว ให้วิ่งไปหาแสงตะเกียงที่บันไดทันที'); else if (cam.position.y < U.uWater.value + .02) die('น้ำท่วมเร็วกว่าที่คิด ให้วิ่งไปหาแสงตะเกียงที่บันไดทันที');
  }

  return {
    id: 1, roof: [[-4.5, 8.5, -8.1, 6.6], [-14.5, -7.5, -3.6, 6.6], [9.7, 15.5, -9.6, -2.9], [8.5, 12.9, 2.8, 7.4]], slabs: [[-4, 8, -3, 6, 0]], things, behind,
    director: () => [1, 2, 3, 5, 6].includes(G.phase),
    scares: [
      { id: 'door1', when: () => G.phase === 0 && P.pos.z < 2 && P.pos.x > -1, run: () => { snd.play('slam', { v: .8, at: [-2.1, 1, -3] }); G.fear = .4; } },
      { id: 'west', when: () => G.phase < 3 && P.pos.x < -4.6 && P.pos.x > -7 && P.pos.z > 3.4, run: () => S().peek(nu, -10.6, 0, 4.3, { wait: 9, hold: .55, jaw: .8 }) },
      { id: 'bridge', when: () => G.phase < 3 && P.pos.x < -5 && P.pos.x > -7.6 && P.pos.z > 3.4 && G.ev.s_west, run: () => S().hands(3) },
      { id: 'bed', when: () => G.phase < 3 && P.pos.x < -11.8 && P.pos.z > 1.8, run: () => S().crawl(ma, { x: -12.3, y: 0, z: 5.2 }) },
      { id: 'loom', when: () => G.phase === 2 && P.pos.x < -8 && P.pos.z < 1.2, run: () => S().noise() },
      { id: 'walk', when: () => G.phase < 3 && P.pos.x < -5 && P.pos.z < -4.4, run: () => S().cross(ma) },
      { id: 'kitchen', when: () => G.phase >= 1 && G.phase < 3 && P.pos.x > -3.4 && P.pos.x < 1 && P.pos.z < -4 && P.y > -.7, run: () => S().hang(nu) },
      { id: 'shed', when: () => G.phase < 3 && P.pos.x > 10.8, run: () => S().peek(ma, 14.3, -.1, -6.6, { wait: 12, hold: .5, hard: .5 }) },
      { id: 'hut', when: () => G.phase < 3 && G.ev.phone && P.pos.x > 9.2 && P.pos.z > 3.2, run: () => S().behind(ma) },
      { id: 'under', when: () => G.phase === 3 && P.y < -1.8 && P.pos.z > -2.6, run: () => S().peek(ma, -2.4, -2.2, 1.6, { wait: 14, range: 7, hold: .4, hard: .7 }) },
      { id: 'mud', when: () => G.phase === 3 && P.y < -1.8 && P.pos.z > .8 && P.pos.x < 2.5, run: () => S().hands(3) },
      { id: 'back', when: () => G.phase === 5 && P.pos.z > -2.4 && P.pos.x < 4, run: () => S().rush(nu, 5) },
      { id: 'yaibed', when: () => G.phase === 6 && P.pos.x > 5.4 && P.pos.z > -1, run: () => S().behind(nu) },
    ],
    marks() {
      const n = G.phase, w = E.way, up = [7.25, .9, -6.9]; if (P.y < -.7) return [n === 3 ? { p: [-1.3, -.9, 3.1], t: 'กุญแจ' } : { p: P.pos.x > 6.6 && P.pos.z < -3 ? up : [7.25, P.y + 1.3, -3.2], t: 'บันได' }];
      if (n === 1) return [G.cab ? { p: w(-13.6, .9, -1.2) } : !G.bag.log ? { p: w(-13.5, .95, 2.35) } : !G.bag.lv ? { p: w(10.82, .95, 3.86), t: 'สมุดวัดน้ำ' } : { p: w(-13.42, 1.05, -1.25) }];
      if (n === 2) return [{ p: G.bag.pin ? w(4.6, .8, -7.3) : w(13.35, .95, -8.4) }]; if (n === 3) return [{ p: w(...up), t: 'บันได' }];
      return n === 0 || n === 5 ? [{ p: w(3.93, 1.15, .5) }] : n === 6 ? [{ p: w(5, .85, -2.5) }] : n === 7 ? [{ p: w(.78, .9, 5.93), t: 'เรือ' }] : n === 30 ? [{ p: [4.14, 1.15, .5] }] : [];
    },
    steps() {
      if (G.phase === 1 && G.cab) return { s: [['เปิดตู้ในห้องหลังของเรือนเล็ก', true], ['หยิบมือหมุนกว้าน', false]] };
      if (G.phase === 1) return { s: [['อ่านสมุดบันทึกที่เรือนเล็ก', !!G.bag.log], ['อ่านสมุดวัดน้ำที่เรือนวัดน้ำ', !!G.bag.lv], ['เปิดตู้ในห้องหลังของเรือนเล็ก', false]] };
      if (G.phase === 2) return { s: [['หยิบมือหมุนกว้าน', true], ['หาสลักกว้านในโรงเรือ', !!G.bag.pin], ['หมุนกว้านที่ชานหลังบ้าน', false]] };
    },
    items() { const n = G.phase, b = G.bag; return n === 30 ? ['torch'] : ['torch', b.log && 'log', n < 3 && b.pin && 'pin', n === 2 && 'crank', (n === 4 || n === 5) && 'key', n === 7 && 'knife'].filter(Boolean); },
    goalNow: n => n === 1 && G.cab ? ['หยิบมือหมุนกว้าน', 'มือหมุนอยู่ในตู้ที่เปิดแล้ว ในห้องหลังของเรือนเล็ก'] : n === 30 ? G.calling ? ['เรียกคนข้างนอก', 'เดินไปที่ประตู'] : null : n === 1 && G.bag.log ? ['เปิดตู้ในห้องหลังของเรือนเล็ก', 'รหัสคือระดับน้ำของปีที่นวลหายไป เปิดสมุดที่เรือนวัดน้ำดู ข้ามสะพานทางขวาของหน้าชาน'] : n === 2 && !G.bag.pin ? ['หาสลักกว้านในโรงเรือ', 'โรงเรืออยู่สุดชานหลังบ้าน เดินผ่านครัวแล้วข้ามสะพานไปทางขวา'] : null,
    mapAt: { id: 'map1', phase: 0, p: [1.15, 1.5, 3.12] },
    spawn: { 0: [0, 5.1, 0], 1: [2.6, .4, -1.2], 2: [-3.0, -1.25, 1.2], 3: [5.4, -6.4, -.6], 5: [7.2, -7.1, 1.2], 7: [5.4, -.4, 1.2] },
    goals: {
      0: ['เข้าไปดูในบ้าน', 'ประตูหน้าบ้านเปิดอยู่ มีเสียงคนอยู่หลังประตูห้องด้านขวา'],
      1: ['หามือหมุนกว้านเพื่อลดน้ำ', 'ออกหน้าชาน ข้ามสะพานฝั่งซ้ายไปเรือนเล็ก ในนั้นมีสมุดบันทึกวางอยู่บนโต๊ะ'],
      2: ['ไปหมุนกว้านที่ชานหลังบ้าน', 'ผ่านครัวออกไปทางขวา กว้านอยู่ติดราว ใต้ตะเกียง'],
      3: ['ลงใต้ถุนไปหากุญแจ', 'บันไดลงอยู่ข้างกว้าน กุญแจผูกไว้กับเสาฝั่งหน้าบ้าน'],
      4: ['น้ำกำลังขึ้น กลับขึ้นบันได', 'บันไดอยู่ตรงแสงตะเกียง'],
      5: ['เอากุญแจไปไขห้องยาย', 'ประตูอยู่ในห้องใหญ่ ฝั่งขวา'],
      6: ['ดูในห้อง', 'มีของวางอยู่บนโต๊ะข้างวิทยุ'],
      7: ['ตัดเชือกเรือที่หน้าชาน', 'ประตูหน้าบ้านถูกดันปิด ให้อ้อมครัว เลี้ยวซ้ายไปเรือนเล็ก แล้วข้ามสะพานมาหน้าชาน ตัวในน้ำตามคลื่น ส่วนยายกลัวแสง'],
    },
    nav: {
      room: p => p.x > 8 && p.z < -3.4 ? 'shed' : p.z < -3 ? p.x > 2 ? 'deck' : p.x > -4 ? 'kit' : p.x > -8.4 ? 'ww' : 'wc' : p.x < -8 ? p.z > 1.5 ? 'wf' : p.z < -1.6 ? 'wb' : p.x < -11.3 ? 'wbN' : 'wbE' : p.x < -4 ? 'br' : p.z > 3 ? p.x > 9 ? 'hut' : p.x > 4 ? 'hw' : 'ver' : p.x > 4 ? 'bed' : 'main',
      get doors() { return [{ a: 'main', b: 'bed', x: 4, z: .48, nx: 1, nz: 0 }, ...(G.front ? [] : [{ a: 'main', b: 'ver', x: 0, z: 3, nx: 0, nz: 1 }]), { a: 'ver', b: 'hw', x: 4, z: 4.5, nx: 1, nz: 0 }, { a: 'hw', b: 'hut', x: 9, z: 4.5, nx: 1, nz: 0 }, { a: 'main', b: 'kit', x: -2.1, z: -3, nx: 0, nz: -1 }, { a: 'kit', b: 'deck', x: 2, z: -5, nx: 1, nz: 0 }, { a: 'deck', b: 'shed', x: 8, z: -7.17, nx: 1, nz: 0 }, { a: 'kit', b: 'ww', x: -4, z: -5.1, nx: -1, nz: 0 }, { a: 'ww', b: 'wc', x: -8.4, z: -5.1, nx: -1, nz: 0 }, { a: 'wc', b: 'wb', x: -9.1, z: -3, nx: 0, nz: 1 }, { a: 'wb', b: 'wbN', x: -12.2, z: -1.6, nx: 0, nz: 1 }, { a: 'wb', b: 'wbE', x: -9.0, z: -1.6, nx: 0, nz: 1 }, { a: 'wbN', b: 'wbE', x: -11.3, z: .95, nx: 1, nz: 0 }, { a: 'wbN', b: 'wf', x: -12.2, z: 1.5, nx: 0, nz: 1 }, { a: 'wf', b: 'br', x: -8, z: 4.3, nx: 1, nz: 0 }, { a: 'br', b: 'ver', x: -4, z: 4.3, nx: 1, nz: 0 }]; },
      /** she mostly searches where you have already been, so the way on tends to open up */
      get odds() { const o = ['bed', 'main', 'kit', 'ww', 'wb', 'wbN', 'wf', 'br', 'ver'], i = Math.max(1, o.indexOf(this.room(P.pos).replace('wc', 'ww').replace('wbE', 'wbN'))); return [...o.slice(0, i), ...o.slice(0, i), ...o.slice(0, i), ...o.slice(i)]; },
      wander: { bed: [[5, -1], [6.4, -.6]], main: [[-1, .2], [2, 1], [1.8, -1.9], [-2.2, -1.6]], ver: [[-2, 4.2], [2.4, 4.3]], kit: [[-1.2, -5.6], [.6, -5]], ww: [[-6.4, -5.1]], wb: [[-9.0, -2.2]], wbN: [[-11.9, -.4]], wf: [[-11.6, 3.4], [-9.4, 4.4]], br: [[-6, 4.3]] },
    },
    canCatch: () => water.level > .2,
    tip: p => p.pos.z > 4.2 ? 'ตัดเชือกจากบนม้านั่งได้ ไม่ต้องยืนในน้ำ หรือตัดทีละนิดแล้วรีบขึ้นที่แห้ง รอยเดิมไม่หาย' : 'ยืนบนของแห้ง เช่น เตียง หีบ หรือม้านั่ง แล้วรอให้เธอว่ายห่างก่อนค่อยลงน้ำ',
    deepOk: () => G.phase === 4, stone: () => P.y < -.6, outside: p => p.x > 8.05 ? !(p.x > 10.2 && p.z > -9 && p.z < -3.5 || p.x > 9 && p.z > 3.3 && p.z < 6.9) : p.x < -4.05 ? !(p.x < -8 && p.z > -3 && p.z < 6) : p.z > 3.05 || p.z < -3 && p.x > 2,
    unload() { W = D = null; },
    build() { W = new House(E.scene); D = W.dyn; E.rig.a.position.set(0, 1.92, .9); E.rig.a.color.set(0xff9a45); E.rig.a.distance = 9; E.rig.b.position.set(6.4, 1.3, -6.9); E.rig.b.color.set(0xff8a3c); E.rig.b.distance = 6; E.rig.c.position.set(-7, 5.5, 13); E.rig.c.color.set(0xa9c4cf); E.rig.c.distance = 26; return W; },
    phase(n) { if (n >= 3) G.bag.pin = 1; D.pin.visible = !G.bag.pin; D.crankItem.visible = n < 2; D.crank.visible = n >= 3; D.key.visible = n < 4; D.knife.visible = n < 7; D.lock.visible = n < 6; },
    restore(n) {
      G.ringing = 0; G.cab = n >= 2 ? 1 : 0; D.cabL.rotation.y = n >= 2 ? 1.9 : 0; D.cabR.rotation.y = n >= 2 ? -1.9 : 0; D.pad.visible = n < 2; G.bed = n >= 6 ? 1 : 0; W.bedCol.on = n < 6; D.bed.rotation.y = Math.PI / 2 + (n >= 6 ? 1.75 : 0);
      water.set(n === 3 ? LOW : n >= 7 ? HIGH - .3 : MID); U.uWater.value = water.level; W.gap.on = true; G.front = n >= 7 ? 1 : 0; W.frontCol.on = n >= 7; G.gate = n === 3 ? 1.5 : 0; D.gate.position.y = G.gate; D.boat.position.set(1.2, U.uWater.value, 7.3); D.rope.visible = true;
    },
    restored(n) { if (n === 2 && !G.bag.out) { P.pos.set(-12.6, 0, -1.2); P.y = P.pos.y = P.eyeY = 0; P.yaw = -2.6; } if (n === 7) { flood7(true); if (G.bag.far) { P.pos.set(-8.5, 0, 1.0); P.y = P.pos.y = P.eyeY = .47; P.yaw = 1.6; ghost.pos.set(-2.6, .1, -5); yai.m.gone = 14; } } },
    events(dt) {
      if (G.phase === 30) return; const { x, z } = P.pos, up = P.y > -.7;
      if (G.ringing) { if (G.phase > 2 || (G.ringing -= dt) <= 0) G.ringing = 0; else if ((G.rt -= dt) < 0) { G.rt = 3.4; for (let i = 0; i < 22; i++) snd.play('bell', { v: .16, rate: i % 2 ? 3.1 : 2.75, delay: i * .052, at: PHONE }); } }
      if (G.phase === 0 && once('p0radio')) after(1.2, () => { say('r1'); say('r2'); });
      if (G.phase === 0 && z < 2.6 && up && once('p0y1')) { hush(); say('y1', DOOR); }
      if (G.phase >= 1 && G.phase < 3 && !G.hole && up && Math.hypot(x - 1.9, z + 1.05) < 2.1 && P.pitch < -.22 && once('p1hole')) { G.hole = 1; ghost.show('pass', 1.9, U.uWater.value - .5, 1.6, 0); ghost.speed = 0; snd.play('hum', { v: .22, at: [1.9, -.4, -1], rev: .7 }); }
      if (ghost.mode === 'pass') { const near = Math.abs(ghost.pos.z + 1.25) < .55; ghost.reach = near ? .8 : 0; if (near && once('p1face')) { snd.play('sting', { v: .55 }); G.fear = .9; } ghost.swim(1.9, -4.2, near ? .24 : .95, dt, .115, water); if (ghost.pos.z < -3.6) { ghost.off(); G.hole = 0; think('มีคนอยู่ใต้น้ำ'); } }
      if (G.phase === 2 && x < 1 && z < -4.2 && z > -7 && up && once('p2kit')) for (let i = 0; i < 9; i++) after(.8 + i * .42, () => { const k = Math.max(.12, 1 - i / 9), a = P.yaw; water.ripple(P.pos.x + Math.sin(a) * (3.4 * k + .5), P.pos.z + Math.cos(a) * (3.4 * k + .5), .55); snd.foot('wood', .2, .4, { v: 1.1, at: [P.pos.x + Math.sin(a) * (3.4 * k + .5), -.3, P.pos.z + Math.cos(a) * (3.4 * k + .5)], lp: 1800 }); G.fear = Math.max(G.fear, .5 * (1 - k)); });
      if (G.phase === 3 && !up && z > -1.6 && once('p3call')) underCall();
      if (G.phase === 6 && x > 4.6 && once('p6in')) G.fear = .4;
      if (G.phase >= 5 && G.phase < 8 && cam.position.y < U.uWater.value + .02) return die('ใต้ถุนจมหมดแล้ว อยู่บนเรือนไว้');
      if (ghost.mode === 'chase') chase(dt); else if (ghost.mode === 'hunt') { hunt(dt, { slow: P.depth < .1 ? .95 : .58, ear: .5, soft: .3 }); if (G.phase === 7 && !G.bag.far && P.pos.x < -8.2 && P.pos.z > .3) { G.bag.far = 1; E.keep(); } } if (!G.dead) mother(dt);
    },
    light(rig, t, fk) {
      const c = cam.position, below = c.y < -.25, inBed = c.x > 4 && c.z > -3 && c.z < 3; const hut = c.x > 4.1 && c.z > 3.02, east = hut || c.x > 8.5, L = hut ? D.lamp5 : east ? D.lamp4 : D.lamp3; if (G.play) { rig.c.position.set(L.position.x, L.position.y - .75, L.position.z); rig.c.color.setHex(0xff9a45); rig.c.distance = 8; rig.c.intensity = (c.x < -4 || east) ? 3.0 * fk * (G.phase >= 7 ? .5 : 1) : 0; } else { rig.c.position.set(-7, 5.5, 13); rig.c.color.setHex(0xa9c4cf); rig.c.distance = 26; rig.c.intensity = 26; } D.lamp3.rotation.z = Math.sin(t * .8 + 2) * .03; D.lamp4.rotation.x = Math.sin(t * .7) * .05; D.lamp5.rotation.z = Math.sin(t * .75 + 1) * .04; rig.a.intensity = 5 * fk * (below ? .05 : inBed && (G.phase < 6 || G.phase === 30) ? G.phase === 30 ? 1.2 : .1 : 1) * (G.phase >= 7 ? .55 : 1); rig.b.intensity = 2.6 * fk; D.lamp.rotation.z = Math.sin(t * .9) * .03;
    },
    dynamics(dt) {
      if (G.front && G.front < 1) G.front = Math.min(1, G.front + dt * 3.5); { const k = G.front ? ease(G.front) : 0; D.front.rotation.y = lerp(-1.9, 0, k); D.front2.rotation.y = Math.PI + lerp(1.75, 0, k); }
      if (G.cab && G.cab < 1) G.cab = Math.min(1, G.cab + dt * .8); if (G.cab) { D.cabL.rotation.y = 1.9 * ease(G.cab); D.cabR.rotation.y = -1.9 * ease(G.cab); } if (G.bed && G.bed < 1) G.bed = Math.min(1, G.bed + dt * .45); if (G.bed) D.bed.rotation.y = Math.PI / 2 + 1.75 * ease(G.bed); if (G.gate !== undefined) D.gate.position.y += (G.gate - D.gate.position.y) * Math.min(1, dt * .8); if (water.moving && G.phase === 4) spin(-dt * 14);
      if (!G.cine || G.dead) { const b = D.boat; b.position.set(1.2, U.uWater.value + Math.sin(U.uTime.value * .9) * .02, 7.3); b.rotation.set(Math.sin(U.uTime.value * .8) * .03, .08, Math.sin(U.uTime.value * .6) * .02); }
    },
  };
}
