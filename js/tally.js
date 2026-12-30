// What a run leaves behind: how long it took, how often it went wrong and which endings have been seen. Shown on the last screen.
// The run is stored next to the save and both carry the same id, so the clock goes on after a reload and never joins a save from another tab. It counts films and papers, but not the pause or a closed page.
export const ENDS = { home: 'กลับบ้าน', all: 'มาครบแล้ว', door: 'คนหลังประตู' };
const NAMES = ['บ้านคนเฝ้าประตูน้ำ', 'ขานชื่อ', 'บานกลาง'], TH = n => String(n).replace(/\d/g, d => '๐๑๒๓๔๕๖๗๘๙'[d]), num = v => Number.isFinite(v) && v > 0 ? v : 0;
/** seconds in words: hours leave the seconds out, as nobody counts them then */
export function words(s) { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, c = Math.floor(s % 60); return TH(h ? `${h} ชั่วโมง ${m} นาที` : m ? `${m} นาที ${c} วินาที` : `${c} วินาที`); }

export function makeTally(store) {
  let run, held = false, wait = 0, seen; // held: a new run that replaces the old one only once play begins, as the save does
  const fresh = ch => ({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), from: ch, ch, t: [0, 0, 0], dead: 0 }), keep = () => { wait = 0; if (run && !held && store.get('save', null)?.run === run.id) store.set('run', run); }; // not when another tab has put its own save there
  const read = id => { const s = id && store.get('run', null); return s && s.id === id && [1, 2, 3].includes(s.from) ? { id, from: s.from, ch: s.from, t: [0, 1, 2].map(i => i + 1 < s.from ? 0 : num(s.t?.[i])), dead: Math.floor(num(s.dead)) } : null; };
  const ends = () => { const s = store.get('ends', {}) || {}; seen = { ...seen }; for (const k in ENDS) if (s[k] === 1) seen[k] = 1; return seen; };
  return {
    keep, get id() { return run?.id; }, start(ch) { keep(); run = fresh(ch); held = true; },
    /** play goes on in that chapter; id: the run its save belongs to. A save from before there was a clock is counted from here */
    at(ch, id) { const s = held ? null : read(id), sum = r => r.t[0] + r.t[1] + r.t[2]; if (!run || !held && run.id !== id) run = s || fresh(ch); else if (s && sum(s) > sum(run)) run = s; /* played further in another tab */ if (ch < run.from) run = fresh(ch); run.ch = ch; held = false; keep(); },
    add(s) { if (!run) return; run.t[run.ch - 1] += s; if ((wait += s) > 5) keep(); },
    died() { if (run) { run.dead++; keep(); } },
    /** the last screen's rows. pages: how many torn pages were found */
    show(el, id, pages) {
      keep(); store.set('ends', { ...ends(), [id]: 1 }); seen[id] = 1; const r = run || fresh(3), t = r.t.map(Math.floor), got = Object.keys(ENDS).filter(k => seen[k]).length, row = (a, b) => `<dt>${a}</dt><dd>${b}</dd>`;
      el.innerHTML = `<p>${r.from > 1 ? `ใช้เวลาตั้งแต่บทที่ ${TH(r.from)}` : 'ใช้เวลาทั้งหมด'}<b>${words(t[0] + t[1] + t[2])}</b></p><dl>${NAMES.map((n, i) => row(`บทที่ ${TH(i + 1)} ${n}`, i + 1 < r.from ? 'ไม่ได้นับ' : words(t[i]))).join('')}${row('ตาย', TH(r.dead) + ' ครั้ง')}${row('หน้าสมุดที่ฉีก', `${TH(pages)} จาก ๓ หน้า`)}${row('ตอนจบที่เจอแล้ว', `${TH(got)} จาก ๓ แบบ`)}</dl><ul>${Object.entries(ENDS).map(([k, n]) => `<li class="${seen[k] ? 'done' : ''}${k === id ? ' now' : ''}">${seen[k] ? n : 'ยังไม่เจอ'}</li>`).join('')}</ul>`;
    },
  };
}
