// Chapter 3. The sluice: first the generator on the west bank, where the mother stands among the shelves; then three valves in a drowned tunnel, where light draws her; the mother, who only moves in the dark; and the last name on the roll.
import { Station, VALVE, W3, FL, PL, LAND } from './station.js';
import { roofs } from './gfx.js';
import { ORDER, DUTY, PAGE1, PAGE2, PAGE3 } from './script.js';
import { sheet } from './map.js';
const TH = '๐๑๒๓', SEQ = [3, 1, 2], NUAN = [22.5, -2.05, -5.1];
export function chapter3(E) {
  const { G, P, U, V, $, clamp, lerp, ease, snd, water, ghost, yai, after, once, say, think, hush, setPhase, choice, die, paper, flash, reachable, cam, film, clear, push, route, wander, dawn, stalkTo, doubles: [nu, ma] } = E, S = () => E.S; let W, D;
  const under = () => P.pos.y < -2 || P.y < -1.2, turned = () => G.bag.v || 0, pages = () => (G.bag.p1 ? 1 : 0) + (G.bag.p2 ? 1 : 0) + (G.bag.p3 ? 1 : 0);
  const valveLamps = () => SEQ.forEach((n, i) => { const on = i < turned(); W.wheels[n][0].visible = !on; W.wheels[n][1].visible = on; }), steelLamp = () => { W.lampR.visible = G.phase < 22; W.lampG.visible = G.phase >= 22; };
  function page(k, html) { G.bag[k] = 1; E.keep(); showPages(); paper(html); after(.1, () => think(pages() === 3 ? 'ครบสามหน้าแล้ว... มีคนควรได้ฟังเรื่องนี้' : `หน้าที่ฉีกจากสมุดบันทึกของนางแม้น ได้ ${'๐๑๒๓'[pages()]} จาก ๓ หน้า`, 4)); }
  function showPages() { const m = W.scene.getObjectByName('page1'); if (m) { m.visible = !G.bag.p1; if (G.bag.shut) { m.position.set(4.42, .008, -5.1); m.rotation.set(-Math.PI / 2, 0, .4); } else { m.position.set(1.55, .768, -6.2); m.rotation.set(-Math.PI / 2, 0, .2); } } D.bottle.visible = !G.bag.p2; G.bag.shut ? D.bottle.position.set(19.6, LAND, -4.15) : D.bottle.position.set(3.4, -3.7, -11.3); D.page3.visible = !G.bag.p3; }
  function turn(n) {
    if (SEQ[turned()] === n) {
      G.bag.v = turned() + 1; E.keep(); valveLamps(); snd.play('clank', { v: 1, rate: .6 }); snd.play('burst', { v: .45, rate: .6 }); G.shake = .4; const k = turned();
      if (k === 1) { think('วาล์ว ๓ เปิดแล้ว ต่อไปวาล์ว ๑'); after(3, () => say('n4', () => [ghost.pos.x, ghost.pos.y, ghost.pos.z])); } else if (k === 2) think('วาล์ว ๑ เปิดแล้ว เหลือวาล์ว ๒'); else { think('วาล์วเปิดครบแล้ว... น้ำพัดอะไรมาค้างที่ตะแกรงห้องข้าง ๆ', 4.5); D.book.visible = true; }
    } else { G.bag.v = 0; E.keep(); valveLamps(); snd.play('burst', { v: 1.1 }); snd.play('sting', { v: .6 }); G.shake = 1; G.fear = .9; G.alert = 1; G.noise.copy(P.pos); think('เปิดผิดลำดับ น้ำตีกลับ ต้องเริ่มใหม่ทั้งหมด', 3.5); }
  }
  /** in the tunnel she is drawn to the light, not to waves */
  function lure(dt) {
    const e = Math.max(.5, .9 - .13 * G.fails), below = P.y < -1.6, d = Math.hypot(P.pos.x - ghost.pos.x, P.pos.z - ghost.pos.z), lit = below && P.on && P.pos.x > -1.4; if (lit) { G.noise.copy(P.pos); G.alert = Math.min(1, G.alert + dt * e * (d < 5 ? .55 : d < 9 ? .34 : .2)); } else if (P.sunk && d < .85) { G.noise.copy(P.pos); G.alert = Math.min(1, G.alert + dt * .12); } else G.alert = Math.max(0, G.alert - dt * .42);
    let t = route(ghost.pos, G.alert > .14 ? G.noise : wander()); for (const px of [3, 7]) { const a = ghost.pos, u = (px - a.x) / (t.x - a.x || 1e-6); if (u > 0 && u < 1 && Math.abs(a.x - px) < 1.9 && a.z < -5.9 && a.z > -8.9 && Math.abs(a.z + (t.z - a.z) * u + 7.4) < .66) { t = V(px + Math.sign(t.x - a.x) * .1, 0, -7.4 + (a.z > -7.4 ? 1 : -1) * .95); break; } } ghost.reach = clamp(1.7 - d, 0, 1); ghost.swim(t.x, t.z, lerp(.55, 1.8, G.alert) * e, dt, .42, water); if (!lit && G.alert < .2 && d < 1.5) { const k = dt * 1.1 * (1.5 - d) / Math.max(d, .1); ghost.pos.x += (ghost.pos.x - P.pos.x) * k; ghost.pos.z += (ghost.pos.z - P.pos.z) * k; } /* in the dark she slides past you */ push(ghost.pos, .3, -4, -3); if (ghost.pos.x < .4) ghost.pos.x = .4; if (below) G.fear = Math.max(G.fear, clamp(1.1 - d / 5, 0, 1) * (.45 + .55 * G.alert));
    if (below && d < .8 && G.alert > .2 && !S().covers() && reachable(ghost.pos)) die('เธอว่ายเข้าหาแสง ดับไฟฉายก่อนลงน้ำ แล้วเดินตามหลอดไฟเล็ก ๆ ที่ผนัง');
  }
  /** the mother: stands still while your light is on her */
  function stalk(dt) {
    const dx = yai.pos.x - cam.position.x, dz = yai.pos.z - cam.position.z, d = Math.hypot(dx, dz), f = V(0, 0, -1).applyQuaternion(cam.quaternion), dy = 1.2 - cam.position.y, c = (dx * f.x + dy * f.y + dz * f.z) / Math.hypot(d, dy); const seen = P.on && d < 11 && c > .90 && clear(cam.position, V(yai.pos.x, 1.3, yai.pos.z));
    G.frozen = seen; let tx = P.pos.x, tz = P.pos.z; if (P.pos.x > 4 && yai.pos.x < 4.3) { tx = Math.abs(yai.pos.z + 5.1) > .3 && yai.pos.x < 3.6 ? 3.4 : 5; tz = -5.1; } if (P.y < -.5) { tx = yai.pos.x; tz = yai.pos.z; }
    if (!seen) { yai.reach = clamp(1.8 - d / 1.5, 0, 1); yai.walk(tx, tz, 1.15 * Math.max(.55, .95 - .12 * G.fails), dt, 0); push(yai.pos, .26, .2, 1.6); if ((G.yst = (G.yst || 0) - dt) < 0) { G.yst = .62; snd.foot('conc', 0, .4, { v: 1.2, damp: 1, at: [yai.pos.x, .1, yai.pos.z] }); } } else { yai.root.rotation.z = Math.sin(U.uTime.value * 31) * .006; if (once('p22light')) think('เธอไม่ขยับตอนโดนไฟส่อง', 3); }
    G.fear = Math.max(G.fear, clamp(1.2 - d / 6, 0, 1) * (seen ? .6 : 1)); if (d < .85 && P.y > -.5 && !S().covers() && reachable(yai.pos)) die('ส่องไฟฉายที่นางแม้นไว้ แกจะหยุดนิ่ง แล้วถอยไปที่ประตูเหล็กด้านขวา', yai);
  }
  // the rooms above the water, for the marks; the tunnel has its own graph in nav
  const TOP = { room: p => p.x < -15 ? 'gen' : p.x < -9.5 ? 'store' : p.x < -8 ? p.z > -2 ? 'brS' : 'brN' : p.x > 4.05 && p.z < -3.5 ? 'east' : p.x > -4 && p.x < 4 && p.z < -1 ? 'hall' : 'deck', doors: [{ a: 'deck', b: 'hall', x: -1.25, z: -1, nx: 0, nz: -1 }, { a: 'hall', b: 'east', x: 4, z: -5.1, nx: 1, nz: 0 }, { a: 'deck', b: 'brS', x: -8, z: 1.3, nx: -1, nz: 0 }, { a: 'deck', b: 'brN', x: -8, z: -5.1, nx: -1, nz: 0 }, { a: 'brS', b: 'store', x: -9.5, z: 1.3, nx: -1, nz: 0 }, { a: 'brN', b: 'store', x: -9.5, z: -5.1, nx: -1, nz: 0 }, { a: 'store', b: 'gen', x: -15, z: -2.4, nx: -1, nz: 0 }] };
  const down = () => P.y < -.6 && P.pos.z < 3.2 && P.pos.x > -4.2 && P.pos.x < 15.8, onStair = () => P.pos.x < -2.2 && P.pos.z > -6.4;
  /** in the tunnel: the doorway, but round the two pillars in the middle of the passage */
  const PILLARS = [3, 7], hits = (ax, az, bx, bz, r) => PILLARS.find(px => { const dx = bx - ax, dz = bz - az, u = clamp(((px - ax) * dx + (-7.4 - az) * dz) / (dx * dx + dz * dz || 1e-6), 0, 1); return Math.hypot(ax + dx * u - px, az + dz * u + 7.4) < r; });
  const swim = (x, y, z) => { const t = E.way(x, y, z), a = P.pos, px = hits(a.x, a.z, t[0], t[2], .72); if (px === undefined) return t; let best = t, l = 1e9; for (const cx of [px - 1, px + 1]) for (const cz of [-8.4, -6.4]) { const n = Math.hypot(cx - a.x, cz - a.z), s = n + Math.hypot(t[0] - cx, t[2] - cz) + (n < .4 || hits(a.x + (cx - a.x) / n * .3, a.z + (cz - a.z) / n * .3, cx, cz, .6) !== undefined ? 50 : 0) + (hits(cx, cz, t[0], t[2], .6) !== undefined ? 2 : 0); if (s < l) { l = s; best = [cx, P.y + 1.35, cz]; } } return l > 50 ? t : best; };
  /** upstairs and tunnel are joined by one stair */
  const above = (x, y, z, t) => down() ? { p: onStair() ? [-3.1, .9, -1.5] : P.pos.x < -1.5 ? [-3.1, P.y + 1.6, -5.6] : swim(-3.1, P.y + 1.4, -7.4), t: 'บันได' } : { p: E.way(x, y, z, TOP), t }, below = (x, y, z, t) => down() ? { p: onStair() ? [-3.1, P.y + .9, -7.4] : swim(x, y, z), t } : { p: E.way(-3.1, .5, -2.1, TOP), t: 'ลงอุโมงค์' };
  const STORE = p => p.x < -8.6;
  /** in the store she no longer runs from the light, she only stops */
  function shelves(dt) {
    if (G.bag.pow || !STORE(P.pos)) { if (yai.root.visible && yai.mode === 'shelf' && Math.hypot(yai.pos.x - P.pos.x, yai.pos.z - P.pos.z) > 4) yai.off(); return; }
    if (!yai.root.visible) { if (!(G.bag.f1 || G.bag.f2) || (G.sw = (G.sw ?? 3) - dt) > 0) return; const s = [[-10.6, -3], [-13.6, -1], [-13.6, 1.4], [-18.6, -3.6], [-16, .6]].filter(([x, z]) => { const l = Math.hypot(x - P.pos.x, z - P.pos.z); return l > 3.4 && l < 9 && !clear(cam.position, V(x, 1.3, z)); }); if (!s.length) { G.sw = .5; return; } const [x, z] = s[Math.random() * s.length | 0]; yai.show('shelf', x, 1.2, z, Math.atan2(P.pos.x - x, P.pos.z - z), 'stand'); yai.m = { lit: 0, wait: 2.5 }; G.sw = 3; snd.play('bone', { v: .9, at: [x, 1, z] }); if (once('p21yai')) say('y18', () => [yai.pos.x, 1.4, yai.pos.z]); return; }
    const d = Math.hypot(P.pos.x - yai.pos.x, P.pos.z - yai.pos.z), seen = E.lit(yai, 11, .90); if (seen) { yai.vel = 0; yai.pose('stand'); yai.reach = .8; yai.jaw = .35; yai.fast = 0; if (once('p21light')) think('แกไม่หนีแล้ว... แค่หยุด อย่าละไฟจากแก', 4); }
    else { yai.jaw = null; yai.fast = 1; yai.reach = clamp(1.8 - d / 1.5, 0, 1); if ((yai.m.wait -= dt) < 0) stalkTo(yai, yai.m, P.pos, .9 * Math.max(.55, .95 - .12 * G.fails), dt, 'walk'); }
    G.fear = Math.max(G.fear, clamp(1.2 - d / 6, 0, 1) * (seen ? .6 : 1)); if (d < .8 && !seen && !S().covers() && reachable(yai.pos)) die('ในโกดัง นางแม้นไม่หนีแสงแล้ว แค่หยุดนิ่งตอนโดนส่อง ส่องแกไว้แล้วถอยออกมา หรือเดินอ้อมชั้นวางของ', yai);
  }
  function power() {
    G.bag.pow = 1; E.keep(); mains(); D.lever.rotation.z = -1.3; snd.play('clank', { v: 1, rate: .6 }); snd.play('burst', { v: .8, rate: .5, at: [-17, 1, -5.6] }); G.shake = .8; flash(.6); E.goal(); after(.9, () => { E.blink(.3); if (yai.root.visible) yai.off(); }); after(1.15, () => S().pop(ma)); after(3.6, () => think('ไฟติดแล้ว วาล์วในอุโมงค์หมุนได้แล้ว', 4));
  }
  const mains = () => { const on = !!G.bag.pow; for (const b of W.mains) b.visible = on; W.pwrR.visible = !on; W.pwrG.visible = on; D.f1.visible = !G.bag.f1; D.f2.visible = !G.bag.f2; D.fa.visible = D.fb.visible = !!G.bag.fit; D.lever.rotation.z = on ? -1.3 : 0; if (!G.lk) D.ldoor.rotation.y = 0; };
  function shut() {
    G.bag.shut = 1; E.keep(); W.steelCol.on = true; G.steel = 0; yai.off(); hush(); showPages(); if (!G.bag.p1) after(9, () => { if (G.bag.p1) return; snd.steps('creak', { v: .5, at: [4, .1, -5.1] }); think('มีกระดาษสอดออกมาใต้ประตู'); }); snd.play('door', { v: 1, rate: .7, at: [4, 1, -5.1] }); snd.play('clank', { v: .9, rate: .6 }); for (let i = 0; i < 4; i++) after(1.2 + i * .5, () => snd.play('knock', { v: 1, rate: .8, at: [4, 1.2, -5.1] })); after(3.4, () => say('y13', [3.7, 1.3, -5.1])); E.goal();
  }
  function opened() {
    snd.play('clank', { v: 1, rate: .5 }); snd.play('burst', { v: 1.3, rate: .7 }); G.shake = 1.4; W.foam.visible = true; setPhase(23); after(2.2, () => think('บานกลางเปิดแล้ว... แต่น้ำยังไม่ยอมลด', 3.5)); after(6.5, () => { say('t4', NUAN); });
  }
  function rollCall() {
    G.busy = true; G.ev.p23rc = true; hush(); const face = Math.atan2(-(NUAN[0] - P.pos.x), -(NUAN[2] - P.pos.z)); G.turnTo = face; say('t5', NUAN).then(ok => { if (!ok) return; choice(a => { G.busy = false; a ? home() : silent(); }, { ask: 'ครูนวลขานชื่อคุณ', secs: 14 }); });
  }
  const stage = () => { S().reset(); G.phase = 24; G.busy = true; G.timers.length = 0; $('hud').hidden = true; $('touch').hidden = true; hush(); G.turnTo = null; };
  function home() {
    stage(); const both = !!G.bag.heard; let t = 0; const p0 = cam.position.clone(), p1 = V(20.2, LAND + 1.55, -5.1), y0 = P.yaw, y1 = -Math.PI / 2 + Math.round((y0 + Math.PI / 2) / 6.2832) * 6.2832; const done = [both ? 'ตอนจบ กลับบ้าน' : 'ตอนจบ มาครบแล้ว', both ? 'คราวนี้แม่ขานรับแล้ว นวลพาแม่กับเด็กสิบเอ็ดคนกลับบ้านด้วยกัน\nเช้าวันที่สิบ น้ำลดหมดทั้งอำเภอ ชื่อสุดท้ายในสมุดมีเครื่องหมายแล้ว\nที่บ้านหลังสุดท้ายในคุ้งน้ำ ไม่มีใครจุดตะเกียงอีกเลย' : 'เช้าวันที่สิบ น้ำลดหมดทั้งอำเภอ ชื่อสุดท้ายในสมุดมีเครื่องหมายแล้ว\nแต่คนเฝ้าประตูน้ำยังเล่าว่า ได้ยินเสียงเคาะจากหลังประตูเหล็ก\nเหมือนมีใครรอให้คนมาอ่านอะไรให้ฟัง'];
    say('k9'); say('k5'); say('n5', NUAN); if (both) { say('n7', NUAN); say('y19', () => [yai.pos.x, 0, yai.pos.z]); say('n6', NUAN); } D.kids.visible = true; after(both ? 27 : 15.5, () => { G.go = 1; water.to(-4.6, 26); }); after(both ? 38 : 27, () => { say('r12'); say('k6'); }); let T = both ? 49 : 38, dw = both ? 27.5 : 16, gy = NUAN[1];
    if (both) yai.show('stand', 21.6, LAND + 1.2, -3.2, Math.PI / 2, 'stand'); let wx = 0; G.go = 0;
    G.cine = dt => { t += dt; const e = ease(clamp(t / 2.5, 0, 1)); cam.position.lerpVectors(p0, p1, e); P.yaw = lerp(y0, y1, e) + (t > dw + 6 ? Math.sin((t - dw - 6) * .2) * .05 : 0); P.pitch = lerp(P.pitch, -.03 + clamp((t - dw - 7) / 9, 0, 1) * .09, Math.min(1, dt * 2)); G.fear = Math.max(0, .15 - t * .01);
      if (t > dw) { const k = clamp((t - dw) / 11, 0, 1); dawn(ease(k)); E.weather.rainM.visible = k < .35; P.on = k < .3; if (W.foam.visible) W.foam.material.uniforms.k.value = 1 - k; }
      if (G.go) { wx += dt * .75; const s = clamp(wx / .75, 0, 1); ghost.walk(NUAN[0] + 14, NUAN[2] - 1, .75 * s, dt, NUAN[1] - 1.2 - Math.max(0, wx - 4) * .16); D.kids.position.x = 24.6 + wx * 1.0; D.kids.position.y = -3.15 - Math.max(0, wx - 3) * .18; D.kids.rotation.y += ((Math.PI / 2) - D.kids.rotation.y) * Math.min(1, dt * 1.4) * (wx > .1 ? 1 : 0); if (both) yai.walk(NUAN[0] + 14, NUAN[2] + .4, .72 * s, dt, LAND - Math.max(0, yai.pos.x - 21.4) * .4 - Math.max(0, wx - 4) * .1); if (wx > 11) { ghost.off(); yai.off(); D.kids.visible = false; } } else { ghost.pose('stand', Math.min(1, dt * 3)); ghost.reach = 0; if (both) yai.pose('stand', Math.min(1, dt * 3)); }
      if (t > T - 1.6) film.f.fade.value = clamp((T - t) / 1.6, 0, 1); if (t > T) E.finish(done[0], done[1], false); };
  }
  function silent() {
    stage(); let t = 0; const y0 = P.yaw, up = V(cam.position.x, cam.position.y, cam.position.z); snd.play('burst', { v: 1, rate: .5 }); snd.play('hum', { v: .6 }); water.to(W3 + 2.4, 8); after(1.5, () => { flash(1); snd.play('thunder', { v: .8 }); ghost.off(); }); after(3.4, () => say('y14', () => { const a = P.yaw; return [cam.position.x + Math.sin(a) * .8, cam.position.y, cam.position.z + Math.cos(a) * .8]; }));
    G.cine = dt => { t += dt; G.fear = .8; P.pitch = lerp(P.pitch, -.05, dt * 2); cam.position.copy(up); if (t > 4.6) P.yaw = lerp(y0, y0 + Math.PI, ease(clamp((t - 4.6) / 1.1, 0, 1))); if (t > 4.5 && !G.ybk) { G.ybk = 1; const a = y0; yai.show('grab', cam.position.x + Math.sin(a) * .9, cam.position.y - .35, cam.position.z + Math.cos(a) * .9, a + Math.PI, 'grab'); yai.reach = .7; } if (t > 5.5 && t < 8.4) S().stick(yai, lerp(.8, .38, clamp((t - 5.5) * 2.2, 0, 1)), 1); if (t > 5.6 && G.ybk === 1) { G.ybk = 2; snd.play('sting', { v: 1 }); } if (t > 6.8) film.f.fade.value = clamp(1 - (t - 6.8) * 1.6, 0, 1); if (t > 8.4) { G.ybk = 0; G.cine = null; yai.off(); film.f.under.value = 0; film.f.red.value = 0; E.cards(['คุณไม่ได้ขานรับ\nเสียงขานชื่อเงียบไป แล้วน้ำก็ขึ้นต่อ', 'หนึ่งปีต่อมา'], () => { G.play = true; G.busy = false; G.fear = 0; G.timers.length = 0; E.load(1); $('hud').hidden = false; E.show(null); E.chapter(1).behind(); }); } };
  }

  const valve = n => ({ p: V(VALVE[n][0] - (n === 1 ? .15 : 0), VALVE[n][1], VALVE[n][2] - (n === 2 ? .15 : n === 3 ? -.15 : 0)), r: 1.8, when: () => G.phase === 21 && SEQ.indexOf(n) >= turned(), label: () => `หมุนวาล์ว ${TH[n]}`, hold: () => G.bag.pow ? 2.2 : 0, use: () => G.bag.pow ? turn(n) : think('วาล์วไฟฟ้า ไม่มีไฟเลี้ยงก็หมุนไม่ไป ต้องเดินเครื่องปั่นไฟก่อน', 4), tick: d => { D['v' + n].rotation.z -= d * 3; if ((G.cl = (G.cl || 0) - d) < 0) { G.cl = .4; snd.play('clank', { v: .4, rate: .7 + Math.random() * .15 }); } } });
  const things = [
    { p: V(-2.9, 1.55, -.8), r: 2.2, flat: true, label: () => 'ดูแผนที่', use: () => { paper(sheet(3)); if (!G.bag.map3) { G.bag.map3 = 1; E.keep(); } } },
    { p: V(-1.0, 1.05, -.9), r: 1.8, when: () => G.phase === 20 && !G.eng, label: () => 'ไขกุญแจห้องเครื่อง', hold: () => 1.2, use: () => { snd.play('key', { v: .8 }); snd.play('door', { v: .8, rate: .8 }); G.eng = .01; W.engCol.on = false; } },
    { p: V(-.6, 1.5, -6.8), r: 2.2, when: () => G.phase < 22, label: () => 'อ่านลำดับเปิดวาล์ว', use: () => { paper(ORDER); if (G.phase === 20) { setPhase(21); after(1, () => say('r11')); } } },
    { p: V(1.55, .77, -6.2), r: 1.8, when: () => !G.bag.p1 && !G.bag.shut, label: () => 'หยิบกระดาษที่ฉีก', use: () => page('p1', PAGE1) },
    { p: V(3.4, -3.55, -11.25), r: 1.9, when: () => !G.bag.p2 && !G.bag.shut, label: () => 'หยิบขวดที่มีกระดาษ', use: () => page('p2', PAGE2) },
    { p: V(4.42, .03, -5.1), r: 1.9, when: () => !G.bag.p1 && G.bag.shut && G.phase < 24, label: () => 'หยิบกระดาษใต้ประตู', use: () => page('p1', PAGE1) },
    { p: V(19.6, LAND + .12, -4.15), r: 2.1, when: () => !G.bag.p2 && G.bag.shut && G.phase < 24, label: () => 'หยิบขวดที่ลอยมาติดท่า', use: () => page('p2', PAGE2) },
    { p: V(14.4, 1.05, -5.72), r: 1.8, when: () => !G.bag.p3 && G.phase >= 22, label: () => 'หยิบกระดาษที่ฉีก', use: () => page('p3', PAGE3) },
    { p: V(3.9, 1.1, -5.1), r: 1.7, when: () => G.phase < 22, label: () => 'ดูประตูเหล็ก', use: () => think('ไฟแดงติดอยู่ ประตูจะปลดล็อกเมื่อเปิดวาล์วครบ') },
    valve(1), valve(2), valve(3),
    { p: V(-13.4, .95, -6.3), r: 1.8, when: () => G.phase < 22 && !G.bag.f1, label: () => 'หยิบฟิวส์', use: () => { G.bag.f1 = 1; E.keep(); mains(); snd.play('key', { v: .5, rate: 1.4 }); think(G.bag.f2 ? 'ฟิวส์ครบสองตัว ตู้ไฟอยู่ในห้องเครื่องปั่นไฟ' : 'ฟิวส์ตัวแรก ต้องมีสองตัว', 3.5); E.goal(); } },
    { p: V(-18.8, 1.05, .6), r: 1.8, when: () => G.phase < 22 && !G.lk, label: () => 'เปิดล็อกเกอร์', use: () => { G.lk = .01; snd.play('door', { v: .7, rate: 1.3, at: [-18.8, 1, .6] }); if (yai.m) yai.m.wait = 3; if (!G.bag.f2 && once('locker')) after(.35, () => S().outOf(nu, -18.95, 1.45, .6, Math.PI / 2)); } },
    { p: V(-18.95, .90, .6), r: 1.8, when: () => G.phase < 22 && G.lk && !G.bag.f2, label: () => 'หยิบฟิวส์', use: () => { G.bag.f2 = 1; E.keep(); mains(); snd.play('key', { v: .5, rate: 1.4 }); think(G.bag.f1 ? 'ฟิวส์ครบสองตัว ใส่ที่ตู้ไฟข้างประตู' : 'ฟิวส์ตัวแรก ต้องมีสองตัว', 3.5); E.goal(); } },
    { p: V(-15.3, 1.35, -4.2), r: 1.8, when: () => G.phase < 22 && !G.bag.pow, label: () => G.bag.fit ? 'โยกคันสตาร์ต' : G.bag.f1 && G.bag.f2 ? 'ใส่ฟิวส์' : 'ดูตู้ไฟ', hold: () => G.bag.fit ? 2.4 : 0, use: () => { if (G.bag.fit) return power(); if (!(G.bag.f1 && G.bag.f2)) return think('ช่องฟิวส์ว่างสองช่อง น่าจะมีอะไหล่ในโกดังนี้', 4); G.bag.fit = 1; E.keep(); mains(); snd.play('clank', { v: .6, rate: 1.4 }); E.goal(); }, tick: d => { D.lever.rotation.z = -.5 * Math.abs(Math.sin(G.t * 7)); if ((G.cl = (G.cl || 0) - d) < 0) { G.cl = .45; snd.play('burst', { v: .35, rate: .4, at: [-17, 1, -5.6] }); G.shake = .15; } } },
    { p: V(-15.2, 1.55, -3.35), r: 1.7, when: () => G.phase < 22, label: () => 'อ่านป้ายเครื่องปั่นไฟ', use: () => think('ใส่ฟิวส์สองตัว โยกคันสตาร์ต ไฟเขียวติดแล้ววาล์วในอุโมงค์จึงหมุนได้', 4.5) },
    { p: V(-.3, -2.1, 1.0), r: 2.0, when: () => G.phase === 21 && turned() < 3, label: () => 'ดูซากที่ติดตะแกรง', use: () => { think('โต๊ะเรียน กระเป๋านักเรียน รองเท้า... น้ำพัดมาค้างที่นี่สิบสองปีแล้ว', 4.5); G.fear = Math.max(G.fear, .4); } },
    { p: V(2.86, 1.1, -1.42), r: 1.7, when: () => G.phase < 24, label: () => 'อ่านสมุดเวร', use: () => paper(DUTY) },
    { p: V(3.3, 1.15, -1.40), r: 1.5, when: () => G.phase < 24, label: () => 'ยกหูโทรศัพท์', use: () => { snd.play('click', { v: .7 }); think('ไม่มีเสียงสัญญาณ... มีแต่เสียงน้ำ', 3); snd.play('gurg', { v: .5, at: [3.3, 1.1, -1.4] }); } },
    { p: V(20.62, LAND + .1, -4.0), r: 1.9, when: () => G.phase === 23, label: () => 'ดูรองเท้า', use: () => think('รองเท้านักเรียนคู่เดียว แห้งสนิท ข้างในเขียนชื่อไว้... เข้ม', 4.5) },
    { p: V(.02, -2.05, 1.98), r: 2.0, when: () => G.phase === 21 && turned() === 3, label: () => 'ดึงสมุดเรียกชื่อออกจากซาก', hold: () => 1.4, use: () => { snd.play('click', { v: .5, rate: .5 }); D.book.visible = false; setPhase(22); say('k4'); after(6, () => think('ประตูเหล็กข้างบนน่าจะปลดล็อกแล้ว')); } },
    { p: V(4.15, 1.1, -5.1), r: 1.75, when: () => G.phase === 22 && !G.bag.shut && P.pos.x > 4.2, label: () => 'ปิดประตูเหล็ก', hold: () => 1.1, use: shut },
    { p: V(4.1, 1.1, -5.1), r: 1.75, when: () => G.bag.shut && G.phase >= 22 && G.phase < 24 && P.pos.x > 4 && !G.bag.heard, label: () => pages() === 3 ? 'อ่านสามหน้านี้ให้นางแม้นฟัง' : 'ฟังเสียงหลังประตู', hold: () => pages() === 3 ? 2 : 0, use: () => { if (pages() < 3) { if (!E.talking()) { say('y13', [3.7, 1.3, -5.1]); after(5, () => think(`แกเขียนอะไรไว้ในสมุด มีหน้าที่ถูกฉีกหายไป ได้มา ${'๐๑๒๓'[pages()]} จาก ๓ หน้า`, 4)); } return; } hush(); G.bag.heard = 1; E.keep(); after(.8, () => say('y15', [3.7, 1.1, -5.1])); after(6.5, () => think('เสียงเคาะเงียบไปแล้ว', 3)); } },
    { p: V(10, 1.05, -4.5), r: 1.8, when: () => G.phase === 22 && G.bag.shut, label: () => 'หมุนกว้านเปิดบานกลาง', hold: () => 6, from: () => G.cut || 0, use: opened, tick: d => { G.cut = G.hold; D.wheel.rotation.z -= d * 2.6; if ((G.cl = (G.cl || 0) - d) < 0) { G.cl = .45; snd.play('clank', { v: .6, rate: .6 + Math.random() * .1 }); } } },
    { p: V(21.6, LAND + 1.3, -5.1), r: 3.4, when: () => G.phase === 23 && P.y < LAND + .3 && !G.ev.p23rc, label: () => 'เปิดสมุดเรียกชื่อ', use: rollCall },
    { p: V(-6, -2.2, 9.2), r: 2.2, when: () => G.phase < 24, label: () => 'ดูเรือ', use: () => think('ถ้าบานกลางไม่เปิด น้ำก็ไม่มีวันลด') },
  ];
  return {
    id: 3, roof: [[-4.4, 4.4, -7.4, -.5], [-20, -9, -7.5, 3]],
    lift: () => P.y < -1 ? G.bag.pow ? .55 : .12 : G.bag.pow && STORE(P.pos) ? .15 : 0,
    director: () => G.phase === 20 || G.phase === 21 || G.phase === 22 && !!G.bag.shut,
    scares: [
      { id: 'deck', when: () => G.phase < 22 && P.y > -.5 && P.pos.z > -.6 && P.pos.z < 3 && P.pos.x > -7 && P.pos.x < 1, run: () => S().cross(nu) },
      { id: 'desk', when: () => G.phase === 21 && P.y > -.5 && P.pos.z < -3 && P.pos.x > -2 && P.pos.x < 3.6, run: () => S().peek(ma, .9, 0, -.2, { wait: 9, hold: .5, jaw: 1 }) },
      { id: 'store', when: () => G.phase === 21 && !G.bag.f1 && P.pos.x < -9.8 && P.pos.x > -14.6, run: () => S().hang(nu) },
      { id: 'gen', when: () => G.phase === 21 && !G.bag.pow && P.pos.x < -15.4, run: () => S().crawl(ma) },
      { id: 'back', when: () => G.phase === 21 && !!G.bag.pow && P.pos.x > -9 && P.pos.x < -4.4 && P.y > -.5, run: () => S().rush(nu, 5) },
      { id: 'stairs', when: () => G.phase === 21 && !!G.bag.pow && P.y < -1.2 && P.y > -2.8 && P.pos.x < -2.2, run: () => S().peek(ma, -.7, PL, -7.4, { wait: 8, range: 7, hold: .4, hard: .6 }) },
      { id: 'v3', when: () => G.phase === 21 && turned() === 1 && P.pos.z < -14.8, run: () => S().hands(3) },
      { id: 'v1', when: () => G.phase === 21 && turned() === 2 && P.pos.x > 13.6, run: () => S().behind(ma) },
      { id: 'v2', when: () => G.phase === 21 && turned() === 3 && P.pos.z > 1.2 && P.pos.x > 4.8, run: () => S().hang(ma) },
      { id: 'rack', when: () => G.phase === 22 && P.y < -1.6 && P.pos.x > 1 && P.pos.x < 4.6 && P.pos.z > -.7, run: () => S().hands(3) },
      { id: 'bridge', when: () => G.phase === 22 && !!G.bag.shut && P.pos.x > 6.5 && P.pos.x < 9.2, run: () => S().hands(3) },
      { id: 'gate', when: () => G.phase === 23 && P.pos.x > 11 && P.pos.x < 14, run: () => S().cross(ma, { x: 17, y: -1.2, z: -5.1 }) },
    ],
    goalNow: n => n !== 21 || G.bag.pow ? null : G.bag.fit ? ['โยกคันสตาร์ตเครื่องปั่นไฟ', 'คันโยกอยู่ที่ตู้ไฟ ข้างประตูในห้องเครื่องปั่นไฟ'] : G.bag.f1 && G.bag.f2 ? ['ใส่ฟิวส์ที่ตู้ไฟ', 'ตู้ไฟอยู่ข้างประตูในห้องเครื่องปั่นไฟ'] : ['หาฟิวส์สองตัวในคลังพัสดุ', 'ออกประตูห้องเครื่อง ข้ามสะพานฝั่งซ้าย ตัวหนึ่งอยู่บนโต๊ะช่าง อีกตัวอยู่ในล็อกเกอร์ห้องเครื่องปั่นไฟ'],
    slabs: [[-19.6, -8, -7, 2.6, -.15], [-4, 4, -7, -1, -.15], [-8, 8, -1, 3.2, -.15], [4, 15, -6.1, -4.1, -.15]], murk: .34, dive: 24, things,
    mapAt: { id: 'map3', phase: 20, p: [-2.9, 1.55, -.8] },
    spawn: { 20: [-6, 7.6, 0], 21: [-.4, -5.2, .3], 22: [5.8, 2.1, 0, PL], 23: [11.4, -5.1, -1.57] },
    marks() {
      const n = G.phase, b = G.bag; if (n === 20) return [G.eng ? above(-.6, 1.6, -6.8, 'ลำดับวาล์ว') : { p: [-1, 1.15, -.9] }];
      if (n === 21) { if (!b.pow) return b.fit || b.f1 && b.f2 ? [above(-15.3, 1.5, -4.2, 'ตู้ไฟ')] : [!b.f1 && above(-13.4, 1.05, -6.3, 'ฟิวส์'), !b.f2 && above(-18.9, 1.1, .6, 'ฟิวส์')]; const k = SEQ[turned()]; return [k ? below(...VALVE[k], 'วาล์ว ' + TH[k]) : below(.02, -1.9, 1.98, 'สมุด')]; }
      const tell = b.shut && pages() === 3 && !b.heard && { ...above(4.12, 1.2, -5.1, 'อ่านให้นางแม้นฟัง'), side: true };
      if (n === 22) return [!b.shut ? above(P.pos.x > 4.2 ? 4.15 : 5, 1.2, -5.1, 'ประตูเหล็ก') : above(10, 1.15, -4.5, 'กว้าน'), tell]; return n === 23 ? [{ p: [21.6, LAND + 1.4, -5.1] }, tell] : [];
    },
    steps() {
      const n = G.phase, b = G.bag, f = (b.f1 ? 1 : 0) + (b.f2 ? 1 : 0); if (n === 20) return { s: [['ไขกุญแจห้องเครื่อง', !!G.eng], ['อ่านลำดับเปิดวาล์วที่ผนัง', false]] };
      if (n === 21 && !b.pow) return { t: 'เดินเครื่องปั่นไฟก่อน', s: [[`หาฟิวส์ในคลังพัสดุ ${TH[f]}/๒`, f === 2], ['ใส่ฟิวส์ที่ตู้ไฟ', !!b.fit], ['โยกคันสตาร์ต', false]] };
      if (n === 21) return { s: [...SEQ.map((v, i) => ['หมุนวาล์ว ' + TH[v], i < turned()]), ['หาสมุดที่ห้องตะแกรง ข้างวาล์ว ๒', false]] }; if (n === 22) return { s: [['ออกประตูเหล็กแล้วปิดตามหลัง', !!b.shut], ['หมุนกว้านเปิดบานกลาง', false]] };
    },
    items() { const n = G.phase, b = G.bag, f = (b.f1 ? 1 : 0) + (b.f2 ? 1 : 0); return ['torch', n === 20 && !G.eng && 'gkey', n === 21 && 'order', n < 22 && !b.fit && f && ['fuse', f], pages() && ['page', pages()], n >= 22 && 'roll'].filter(Boolean); },
    goals: {
      20: ['ไขกุญแจเข้าห้องเครื่อง', 'ขึ้นบันไดจากท่า ประตูอยู่ใต้ป้ายประตูระบายน้ำ ข้างในมีลำดับเปิดวาล์วติดผนัง'],
      21: ['เปิดวาล์วในอุโมงค์ให้ถูกลำดับ', 'ลำดับคือ ๓ แล้ว ๑ แล้ว ๒ ดับไฟก่อนลงน้ำ เดินตามหลอดไฟเล็ก ๆ ที่ผนัง'],
      22: ['ออกไปหมุนกว้านบานกลาง', 'กลับขึ้นห้องเครื่อง ออกประตูเหล็กด้านขวา แล้วปิดประตูตามหลัง'],
      23: ['ไปหาเสียงขานชื่อที่ท่าน้ำ', 'เดินไปจนสุดสะพานแล้วลงบันได ถ้ามีหน้าที่ฉีกครบสามหน้า ลองกลับไปที่ประตูเหล็กก่อน'],
    },
    nav: { room: p => p.x < -15 ? 'gen' : p.x < -9.5 ? 'store' : p.x < -7.9 ? p.z > -2 ? 'brS' : 'brN' : p.x > -2.2 && p.x < 4.88 && p.z > -.8 ? 'rack' : p.x < 1.2 ? 'p0' : p.z < -9 ? p.x < 5.8 ? 'alc' : 'n3' : p.z > -5.8 ? 's2' : p.x > 10.5 ? 'e1' : 'main', doors: [{ a: 'store', b: 'gen', x: -15, z: -2.4, nx: -1, nz: 0 }, { a: 'store', b: 'brN', x: -9.5, z: -5.1, nx: 1, nz: 0 }, { a: 'store', b: 'brS', x: -9.5, z: 1.3, nx: 1, nz: 0 }, { a: 'alc', b: 'n3', x: 5.8, z: -10.9, nx: 1, nz: 0 }, { a: 'main', b: 'p0', x: 1.2, z: -7.4, nx: -1, nz: 0 }, { a: 'main', b: 'alc', x: 3.4, z: -9, nx: 0, nz: -1 }, { a: 'main', b: 'n3', x: 8.2, z: -9, nx: 0, nz: -1 }, { a: 'main', b: 's2', x: 5.8, z: -5.8, nx: 0, nz: 1 }, { a: 'main', b: 'e1', x: 10.5, z: -7.4, nx: 1, nz: 0 }, { a: 's2', b: 'rack', x: 4.88, z: 2.15, nx: -1, nz: 0 }], wander: { main: [[2.2, -6.4], [2.2, -8.4], [5, -8.4], [5, -6.4], [9.4, -6.4], [9.6, -8.4]] } },
    canCatch: () => true, tip: () => '', deepOk: () => true, stone: () => true, outside: p => !(p.y < -.4 && p.y < 0 && (p.x < 5 ? p.z < 3 : true) && p.z < 3.2 && p.x < 15.8 && p.y < -.9) && !(p.x > -4 && p.x < 4 && p.z > -7 && p.z < -1) && !(p.x > -19.5 && p.x < -9.5 && p.z > -7 && p.z < 2.5),
    unload() { W = D = null; },
    build() { W = new Station(E.scene); D = W.dyn; showPages(); mains(); return W; },
    phase(n) { if (n >= 22 && !G.steel && !G.bag.shut) { G.steel = .01; W.steelCol.on = false; } steelLamp(); valveLamps(); },
    restore(n) {
      water.set(W3); U.uWater.value = W3; G.eng = n >= 21 ? 1 : 0; W.engCol.on = n < 21; D.eng.rotation.y = n >= 21 ? 1.7 : 0; if (n < 21) G.bag.v = 0; if (n >= 22 || G.bag.v) G.bag.pow = G.bag.fit = G.bag.f1 = G.bag.f2 = 1; G.lk = 0; G.sw = 3; mains(); if (n >= 22) G.bag.v = 3; if (n === 23) G.bag.shut = 1; if (n < 22) G.bag.shut = G.bag.up = 0; G.steel = n === 22 && !G.bag.shut ? 1 : 0; W.steelCol.on = !G.steel; G.ybk = 0; G.turnTo = null;
      D.book.visible = n === 21 && turned() === 3; D.kids.visible = n === 23; D.kids.position.set(24.6, -3.15, -5.1); D.kids.rotation.y = -Math.PI / 2; W.foam.visible = n >= 23; W.foam.material.uniforms.k.value = 1; G.cut = 0; G.gate = n >= 23 ? 1.6 : 0; D.gate.position.y = G.gate; showPages(); valveLamps(); steelLamp();
      if (n === 21 || n === 22 && !G.bag.shut) ghost.show('lure', 9.6, W3 - .42, -6.3, 1.5); if (n === 22 && G.bag.shut) { yai.off(); }
      if (n === 23) ghost.show('called', ...NUAN, -Math.PI / 2, 'stand');
    },
    restored(n) { if (n === 22 && G.bag.up && !G.bag.shut) { P.pos.set(-3.1, 0, -1.65); P.y = P.pos.y = P.eyeY = 0; P.yaw = -1.6; P.surf = 0; ghost.off(); } if (n === 22 && G.bag.shut) { P.pos.set(6, 0, -5.1); P.y = P.pos.y = P.eyeY = 0; P.yaw = -1.57; P.surf = 0; } },
    events(dt) {
      if (G.phase === 20 && once('p20in')) after(1.5, () => think('ประตูน้ำใหญ่ เสียงน้ำดังอยู่ข้างใต้'));
      if (G.phase === 21 && ghost.mode !== 'lure') ghost.show('lure', 9.6, W3 - .42, -6.3, 1.5);
      if (G.phase === 21 && P.y < -.5 && once('p21down')) { say('y10', [-3, 1.2, -1.4]); after(6.5, () => think('ในอุโมงค์ต้องดำน้ำ กลั้นหายใจได้ครั้งละยี่สิบกว่าวินาที', 4)); }
      if (G.phase === 21 && P.y < -2.6 && P.on && once('p21lamp')) think('ดับไฟฉายก่อนลงน้ำ มันว่ายเข้าหาแสง', 4);
      if (ghost.mode === 'lure') { if (G.phase === 22 && P.y > -.4) ghost.off(); else lure(dt); }
      if (G.phase === 22 && !G.bag.shut && P.y > -.3 && P.pos.x < 4 && P.pos.z < -1 && once('p22yai')) { G.bag.up = 1; E.keep(); yai.show('stalk', 1.3, 1.2, -1.6, -Math.PI / 2, 'stand'); snd.play('sting', { v: .9 }); flash(.8); snd.play('thunder', { v: .6 }); hush(); G.fear = .9; say('y11', () => [yai.pos.x, 1.4, yai.pos.z]); after(5.5, () => { if (yai.mode === 'stalk') say('y12', () => [yai.pos.x, 1.4, yai.pos.z]); }); }
      if (yai.mode === 'stalk') stalk(dt); if (G.phase < 22 && !G.dead) shelves(dt);
      if (G.phase === 22 && G.bag.shut && !G.bag.heard && G.t > (G.kn || 0)) { G.kn = G.t + 7 + Math.random() * 5; for (let i = 0; i < 3; i++) snd.play('knock', { v: .7, rate: .8, delay: i * .45, at: [4, 1.2, -5.1] }); }
      if (G.phase === 23) { if (ghost.mode !== 'called') { ghost.show('called', ...NUAN, -Math.PI / 2, 'stand'); D.kids.visible = true; } ghost.pose('stand', Math.min(1, dt * 3)); ghost.reach = 0; ghost.pos.y = NUAN[1] + Math.sin(U.uTime.value * .8) * .015; if (!G.ev.p23rc && !E.talking() && G.t > (G.nx || 0)) { G.nx = G.t + 13; after(6, () => { if (!E.talking() && G.phase === 23 && !G.ev.p23rc) say(P.pos.x > 14 ? 't4' : 't5', NUAN); }); } const a = G.turnTo; if (a !== null && a !== undefined) { let e = a - P.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); P.yaw += e * Math.min(1, dt * 2.5); P.pitch += (-.08 - P.pitch) * Math.min(1, dt * 2.5); } }
    },
    light(rig, t, fk) {
      const c = cam.position, dn = P.y < -.9 && c.x > -4.2 && c.x < 16 && c.z < 3.2 && c.z > -17; roofs(dn ? [[-9, 30, -30, 9]] : this.roof); const set = (l, x, y, z, col, i, d) => { l.position.set(x, y, z); l.color.setHex(col); l.intensity = i; l.distance = d; }, D1 = 1 - (rig.dawn || 0);
      if (dn) { const vs = [1, 2, 3].sort((a, b) => Math.hypot(VALVE[a][0] - c.x, VALVE[a][2] - c.z) - Math.hypot(VALVE[b][0] - c.x, VALVE[b][2] - c.z)); [rig.a, rig.b].forEach((l, i) => { const n = vs[i], v = VALVE[n], ok = SEQ.indexOf(n) < turned(); set(l, v[0] - (n === 1 ? .5 : 0), v[1] + .3, v[2] - (n === 2 ? .5 : n === 3 ? -.5 : 0), ok ? 0x58d08a : 0xff5030, 1.0, 7); }); if (ghost.mode === 'lure') set(rig.c, ghost.pos.x, ghost.pos.y - .5, ghost.pos.z, 0x9fd0c4, 1.5 + G.alert, 5); else set(rig.c, 0, 0, 0, 0, 0, 5); }
      else if (c.x < -8.2) { const p = G.bag.pow ? 1.5 : 1; set(rig.a, -10.8, 1.95, -2.6, 0xff9a45, 4.2 * fk * p * D1, 9); set(rig.b, -17.0, 1.95, -1.6, 0xff9a45, 3.4 * fk * p * D1, 8); set(rig.c, 0, 0, 0, 0, 0, 5); }
      else { set(rig.a, .4, 2.3, -3.8, 0xff9a45, 5 * fk * D1, 9); set(rig.b, c.x < 7 && c.x > -9 && c.z > -1 ? -4.7 : 10.9, c.x < 7 && c.z > -1 ? 1.9 : 1.45, c.x < 7 && c.z > -1 ? 2.6 : -4.3, 0xff8a3c, 3.4 * fk * D1, 8); if (G.phase >= 23) set(rig.c, 23.4, -.4, -5.1, 0xa9c4cf, 2.2 * D1, 9); else set(rig.c, 0, 0, 0, 0, 0, 5); }
      D.lampH.rotation.z = Math.sin(t * .9) * .03; D.lampW.rotation.z = Math.sin(t * .8) * .04; D.lampN.rotation.z = Math.sin(t * .7 + 1) * .04; D.lampB.rotation.z = Math.sin(t * 1.1) * .06;
    },
    dynamics(dt) {
      if (G.lk) { G.lk = Math.min(1, G.lk + dt * 1.6); D.ldoor.rotation.y = -1.9 * ease(G.lk); }
      if (G.eng) { G.eng = Math.min(1, G.eng + dt * .6); D.eng.rotation.y = 1.7 * ease(G.eng); } if (G.steel) G.steel = Math.min(1, G.steel + dt * .7); const s = Math.PI / 2 - 1.75 * ease(G.steel || 0); D.steel.rotation.y += (s - D.steel.rotation.y) * Math.min(1, dt * 8);
      const g = G.phase >= 23 ? 1.6 : (G.cut || 0) / 6 * 1.6; D.gate.position.y += (g - D.gate.position.y) * Math.min(1, dt * 2); W.foam.material.uniforms.t.value = U.uTime.value;
      if (W.foam.visible) W.foam.position.y = U.uWater.value + .05; const b = D.boat; b.position.set(-6, U.uWater.value + Math.sin(U.uTime.value * .9) * .02, 9.9); b.rotation.set(Math.sin(U.uTime.value * .8) * .03, .04, Math.sin(U.uTime.value * .6) * .02);
    },
  };
}
