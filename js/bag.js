// What to do next and what you carry: the goal with its steps, marks that point the way, the belt of slots and the bag.
// A chapter gives marks() -> [{ p: [x,y,z], t: label, side }], steps() -> { t: title, s: [[text, done]] } and items() -> [id or [id, count]].
// mapAt { id, phase, p } is the plan at the entrance: it has a faint mark of its own in that first phase, until it is read.
import { LOG, LEVELS, RULES, DIARY, ORDER, PAGE1, PAGE2, PAGE3, BOARD } from './script.js';
const SHEET = ['torch', 'log', 'crank', 'pin', 'key', 'knife', 'board', 'rules', 'mallet', 'diary', 'gkey', 'order', 'fuse', 'page', 'roll']; // order of the pictures in assets/item/items.webp, five a row
const TH = n => String(n).replace(/\d/g, d => '๐๑๒๓๔๕๖๗๘๙'[d]), SLOTS = 6;
const ITEMS = {
  torch: ['ไฟฉาย', 'ไฟฉายกันน้ำของหน่วยกู้ภัย บางอย่างในความมืดกลัวแสง แต่บางอย่างว่ายเข้าหา'],
  log: ['สมุดบันทึกคนเฝ้าประตูน้ำ', 'จดเรื่องคืนน้ำหลาก และบอกว่าเก็บมือหมุนกับสลักกว้านไว้ที่ไหน', G => LOG + (G.bag.lv ? '<hr>' + LEVELS : '')],
  crank: ['มือหมุนกว้าน', 'ใช้หมุนกว้านลดน้ำที่ชานหลังบ้าน ต้องมีสลักด้วย'],
  pin: ['สลักกว้าน', 'ใช้ยึดมือหมุนเข้ากับกว้านที่ชานหลังบ้าน'],
  key: ['กุญแจห้องยาย', 'มีเส้นผมยาวพันอยู่ ใช้ไขห้องด้านขวาในเรือนใหญ่'],
  knife: ['มีด', 'คมพอจะตัดเชือกเรือที่หน้าชาน'],
  board: ['ที่จดจากกระดาน ป.๒', 'วิธีหารหัสตู้เก็บของ ต้องไปนับเอาเอง', () => BOARD],
  rules: ['ระเบียบการตีระฆัง', 'จำนวนครั้งของสัญญาณแต่ละแบบ', () => RULES],
  mallet: ['ไม้ตีระฆัง', 'ใช้ตีระฆังที่ศาลา ตีกี่ทีอยู่ในระเบียบการตีระฆัง'],
  diary: ['บันทึกครูใหญ่', 'เรื่องคืนที่ครูนวลหายไป', () => DIARY],
  gkey: ['กุญแจห้องเครื่อง', 'ไขห้องเครื่องของสถานีประตูน้ำใหญ่'],
  order: ['ลำดับเปิดวาล์ว', 'จดมาจากผนังห้องเครื่อง เปิดผิดต้องเริ่มใหม่ทั้งหมด', () => ORDER],
  fuse: ['ฟิวส์', 'ต้องใช้สองตัว ใส่ที่ตู้ไฟในห้องเครื่องปั่นไฟ'],
  page: ['หน้าที่ฉีกจากสมุดบันทึก', 'ลายมือนางแม้น มีทั้งหมดสามหน้า', G => [G.bag.p1 && PAGE1, G.bag.p2 && PAGE2, G.bag.p3 && PAGE3].filter(Boolean).join('<hr>')],
  roll: ['สมุดเรียกชื่อ', 'ของครูนวล ชื่อสุดท้ายในสมุดคือชื่อของคุณ'],
};
const pic = id => { const i = SHEET.indexOf(id); return `<i class="it" style="background-position:${(i % 5) * 25}% ${(i / 5 | 0) * 50}%"></i>`; };

export function makeBag(E) {
  const { THREE, G, P, $, cam, opt, clamp, coarse, snd, paper, show, goalOf, back, unlock } = E, v = new THREE.Vector3();
  const pins = [0, 1, 2].map(() => { const e = document.createElement('div'); e.className = 'pin'; e.hidden = true; e.innerHTML = '<i></i><b></b><span></span>'; $('marks').append(e); return e; });
  let list = [], known = null, sig = '', next = 0, marks = [], sel = 0, newT = 0;
  const items = () => (E.L().items?.() || []).map(x => Array.isArray(x) ? x : [x, 1]);

  // ---------- the goal box
  function text() { const g = goalOf(), s = g && E.L().steps?.(); return g ? { t: s?.t || (s ? E.L().goals[G.phase]?.[0] : 0) || g[0], h: g[1], s: s?.s || [] } : null; }
  function fill(el, q) { el.replaceChildren(); if (!q) return; const b = document.createElement('b'); b.textContent = q.t; el.append(b); if (q.s.length) { const u = document.createElement('ul'), now = q.s.findIndex(x => !x[1]); q.s.forEach(([t, d], i) => { const l = document.createElement('li'); l.textContent = t; l.className = d ? 'done' : i === now ? 'now' : ''; u.append(l); }); el.append(u); } const h = document.createElement('small'); h.textContent = q.h || ''; el.append(h); }
  function goal() { const q = text(), k = JSON.stringify(q); if (k !== sig) { sig = k; fill($('goal'), q); G.goalT = G.t; } next = 0; }

  // ---------- the belt and the bag
  function belt() { $('belt').lastElementChild.innerHTML = Array.from({ length: SLOTS }, (_, i) => { const x = list[i]; return `<span${x ? ' class="full"' : ''}>${x ? pic(x[0]) + (x[1] > 1 ? `<em>${TH(x[1])}</em>` : '') : ''}</span>`; }).join(''); }
  function sync(quiet) {
    const now = items(), k = JSON.stringify(now); if (k === known && !quiet) return; const old = Object.fromEntries(list), fresh = now.findIndex(([id, n]) => n > (old[id] || 0)); list = now; known = k; belt(); sel = clamp(sel, 0, Math.max(0, list.length - 1));
    if (quiet) { newT = 0; $('got').hidden = true; $('belt').classList.remove('new'); return; } if (fresh >= 0) { sel = fresh; newT = G.t + 3.5; $('got').textContent = 'เก็บแล้ว: ' + ITEMS[list[fresh][0]][0]; $('got').hidden = false; $('belt').classList.add('new'); $('belt').lastElementChild.children[fresh]?.classList.add('fresh'); }
  }
  function pick(i) { if (!list[i]) return; sel = i; const [id, n] = list[i], [name, about, read] = ITEMS[id]; [...$('slots').children].forEach((e, j) => { e.classList.toggle('on', j === i); e.setAttribute('aria-pressed', j === i); }); $('itemPic').innerHTML = pic(id); $('itemT').textContent = name + (n > 1 ? ` (${TH(n)})` : ''); $('itemD').textContent = about; $('itemRead').hidden = !read; }
  function open() {
    if (!G.play || G.cine || G.dead) return; sync(); unlock(); $('slots').replaceChildren(...Array.from({ length: SLOTS }, (_, i) => { const e = document.createElement('button'), x = list[i]; e.disabled = !x; if (x) { e.innerHTML = pic(x[0]) + (x[1] > 1 ? `<em>${TH(x[1])}</em>` : ''); e.setAttribute('aria-label', ITEMS[x[0]][0]); e.onclick = () => pick(i); } else e.setAttribute('aria-label', 'ช่องว่าง'); return e; }));
    fill($('bagGoal'), text()); show('bag'); snd.hold(); pick(sel);
  }
  function read() { const f = list[sel] && ITEMS[list[sel][0]][2]; if (f) paper(f(G), open); }
  function keyDown(c) { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[c]; if (d) pick(sel + d); else if (c === 'KeyE') read(); else if (['Tab', 'KeyI', 'Escape'].includes(c)) back(); }
  $('belt').onclick = () => { $('belt').blur(); open(); }; $('itemRead').onclick = read; $('bagX').onclick = back;

  // ---------- marks: a small lamp-coloured diamond over the next thing, or at the edge of the picture when it is out of view
  function place(e, m) {
    v.set(...m.p); const d = v.distanceTo(cam.position), W = innerWidth, H = innerHeight, t = Math.tan(cam.fov * Math.PI / 360); v.applyMatrix4(cam.matrixWorldInverse);
    let x = v.x / t / cam.aspect * W / 2, y = -v.y / t * H / 2; const z = -v.z, hx = W / 2 - (coarse ? 90 : 66), top = H / 2 - 92, low = H / 2 - 64, over = () => Math.max(Math.abs(x) / hx, y > 0 ? y / low : -y / top); // pixels from the middle, y down
    if (z > .05) { x /= z; y /= z; } else y = Math.abs(y) + .15 * Math.abs(z) * H; const k = over(), on = z > .05 && k <= 1; if (!on) { x /= k || 1; y /= k || 1; }
    const X = W / 2 + x, Y = Math.min(H / 2 + y, !coarse ? H : X > W - 220 ? H - 150 : X < 195 ? H - 188 : H); // never under the stick or the round buttons
    e.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`; const dx = Math.round(Math.max(0, 68 - X) - Math.max(0, X - W + 68)); if (e.dx !== dx) { e.dx = dx; e.style.setProperty('--dx', dx + 'px'); } e.style.opacity = on && (d < 1.9 || G.target) ? .22 : m.side ? .6 : .92; e.classList.toggle('off', !on); e.classList.toggle('side', !!m.side); if (!on) e.firstElementChild.style.transform = `rotate(${Math.atan2(y, x)}rad)`; else e.firstElementChild.style.transform = '';
    const s = Math.round(d) + ' ม.'; if (e.children[1].textContent !== s) e.children[1].textContent = s; if (e.children[2].textContent !== (m.t || '')) e.children[2].textContent = m.t || '';
  }
  function update() {
    if ((next -= 1) < 0) { next = 8; goal(); next = 8; sync(); const at = new Map(); const L = E.L(), map = L.mapAt, seen = map && (G.phase !== map.phase || G.bag[map.id]); for (const m of goalOf() ? [...L.marks?.() || [], !seen && map && { p: map.p, t: 'แผนที่', side: true }] : []) { if (!m) continue; const k = m.p.map(n => n.toFixed(1)).join(), o = at.get(k); if (!o) at.set(k, { ...m }); else if (m.t && !o.t?.includes(m.t)) o.t = o.t ? o.t + ' · ' + m.t : m.t; } marks = [...at.values()].slice(0, pins.length); } // two things through one doorway share one mark
    if (newT && G.t > newT) { newT = 0; $('got').hidden = true; $('belt').classList.remove('new'); } $('goal').classList.toggle('how', G.t - G.goalT < 11 || G.t - G.goalT > 70);
    const ok = opt.mark && !G.cine && !G.dead && !E.S.covers(); pins.forEach((e, i) => { const m = ok && marks[i]; e.hidden = !m; if (m) place(e, m); });
  }
  /** a new night or a checkpoint: nothing counts as just found */
  function reset() { sig = ''; sel = 0; list = []; sync(true); goal(); marks = []; next = 0; }
  return { goal, update, open, keyDown, reset, sync };
}
