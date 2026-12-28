// Steps, splashes and creaks are recordings (assets/sfx, CC0, see tools/make_sfx.mjs); the spoken lines are files too. Everything else is synthesised here.
import { LINES, MUTE } from './script.js';
const SFX = { wood: 6, conc: 5, wet: 3, mud: 5, iron: 3, shal: 5, deep: 4, crk: 5 }, last = {};
export class Sound {
  constructor() { this.buf = {}; this.voice = {}; this.vol = .9; }
  /** must run inside the tap itself, or Safari keeps it silent */
  open() { const C = window.AudioContext || window.webkitAudioContext; if (this.ctx || !C) return; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } try { this.ctx = new C({ latencyHint: 'interactive' }); } catch { return; } this.want = true; this.nudge(); }
  hold() { this.want = false; this.ctx?.suspend().catch(() => { }); }
  wake() { this.want = true; this.nudge(); }
  nudge() { if (this.ctx && this.want && this.ctx.state !== 'running') this.ctx.resume().catch(() => { }); }
  async start() {
    this.open(); if (this.c || !this.ctx) return; const c = this.c = this.ctx;
    this.master = c.createGain(); this.master.gain.value = this.vol; const lim = c.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 9; lim.attack.value = .003; this.ears = c.createBiquadFilter(); this.ears.type = 'lowpass'; this.ears.frequency.value = 20000; this.master.connect(this.ears).connect(lim).connect(c.destination); // closes when your head goes under
    this.fx = c.createGain(); this.fx.connect(this.master); this.rev = c.createConvolver(); this.rev.buffer = this.make(1.7, (t, i, ch) => (Math.random() * 2 - 1) * Math.pow(1 - t / 1.7, 3.2), 2); const rg = c.createGain(); rg.gain.value = .34; this.rev.connect(rg).connect(this.master); this.amb = c.createGain(); this.amb.connect(this.master); this.duck = c.createGain(); this.duck.connect(this.master);
    this.synth(); this.beds(); for (const [k, n] of Object.entries(SFX)) for (let i = 0; i < n; i++) fetch(`assets/sfx/${k}${i}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => c.decodeAudioData(b)).then(b => { this.buf[k + i] = b; }).catch(() => { });
  }
  setVol(v) { this.vol = v; if (this.master) this.master.gain.setTargetAtTime(v, this.c.currentTime, .05); }
  make(sec, fn, ch = 1) { const c = this.c, b = c.createBuffer(ch, Math.max(1, sec * c.sampleRate | 0), c.sampleRate); for (let k = 0; k < ch; k++) { const d = b.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = fn(i / c.sampleRate, i, k); } return b; }
  synth() {
    const N = () => Math.random() * 2 - 1, B = this.buf; let a = 0, b = 0, l = 0, p = 0;
    const lp = (x, k) => (a += (x - a) * k), S = Math.sin, E = Math.exp, T = 6.28318;
    for (let v = 0; v < 4; v++) { const f = 62 + v * 9; a = 0; B['step' + v] = this.make(.28, t => { const k = E(-t * 26); return (S(T * f * t * (1 - t)) * k * .7 + lp(N(), .12) * E(-t * 40) * 1.1 + (t > .05 ? S(T * (210 + v * 40) * t) * E(-(t - .05) * 60) * .10 : 0)) * .8; }); }
    for (let v = 0; v < 4; v++) { a = b = 0; B['wade' + v] = this.make(.75, t => { a += (N() - a) * (.22 + .1 * S(t * 30 + v)); b += (a - b) * .03; return (a - b) * Math.min(1, t * 22) * E(-t * 5.2) * (1 + .5 * S(t * 70 + v * 2)) * 1.1; }); }
    for (let v = 0; v < 3; v++) { p = 0; const f0 = 170 + v * 70; B['creak' + v] = this.make(1.1, t => { const f = f0 * (1 + .5 * S(t * 3.1 + v)) * .28; p += f / this.c.sampleRate; const g = p % 1 < .10 ? 1 : 0; l += ((g ? N() * .4 + 1 : 0) - l) * .22; return l * S(T * f0 * 3 * t) * .42 * Math.min(1, t * 9) * Math.pow(Math.max(0, 1 - t / 1.1), 1.4); }); }
    a = 0; B.knock = this.make(.5, t => (S(T * 92 * t) * E(-t * 17) + S(T * 171 * t) * E(-t * 28) * .5 + lp(N(), .3) * E(-t * 90)) * .95);
    a = b = 0; B.thunder = this.make(6, t => { a += (N() - a) * (.018 + .11 * E(-t * 3)); b += (a - b) * .002; return (a - b) * 5.2 * E(-t * .62) * (.6 + .4 * S(t * 7 + 2 * S(t * 3.1))) * Math.min(1, t * 30); }, 2);
    B.clank = this.make(.55, t => (S(T * 412 * t) * .4 + S(T * 1130 * t) * .28 + S(T * 1873 * t) * .16 + N() * E(-t * 160)) * E(-t * 13) * .75);
    B.key = this.make(.6, t => { let v = 0; for (const [s, f] of [[0, 3100], [.09, 3900], [.17, 2700], [.29, 3500]]) if (t > s) v += S(T * f * (t - s)) * E(-(t - s) * 28) * .22; return v; });
    B.click = this.make(.05, t => N() * E(-t * 260) * .6 + S(T * 1500 * t) * E(-t * 180) * .4);
    a = b = 0; B.door = this.make(2, t => { p += (60 + 70 * S(t * 1.9)) / this.c.sampleRate; l += (((p % 1 < .08) ? 1 : 0) - l) * .2; return l * S(T * 410 * t) * .5 * Math.min(1, t * 5) * Math.max(0, 1 - t / 1.7) + (t > 1.6 ? S(T * 70 * t) * E(-(t - 1.6) * 20) * .8 : 0); });
    a = b = 0; B.burst = this.make(5, t => { a += (N() - a) * .3; b += (a - b) * .02; return (a - b) * Math.min(1, t * 1.4) * E(-t * .5) * 1.1; }, 2);
    let q = 0, r = 0; B.scream = this.make(1.9, t => { const f = 640 + 520 * Math.min(1, t * 5) - 260 * t + 60 * S(t * 47); q += f / this.c.sampleRate; r += f * 1.486 / this.c.sampleRate; const w = (q % 1) * 2 - 1, w2 = (r % 1) * 2 - 1; const x = (w + w2 * .8 + N() * .9); a += (x - a) * .42; return Math.tanh(a * 2.4) * Math.min(1, t * 60) * Math.pow(Math.max(0, 1 - t / 1.9), .7) * .85; });
    q = 0; B.sting = this.make(4.5, t => { let v = 0; for (const f of [58, 61.5, 87, 92.4, 233, 247]) v += S(T * f * t + 2 * S(t * 5)) * (f < 100 ? .3 : .10); return v * Math.min(1, t * 90) * E(-t * .9); }, 2);
    // what the jumps are made of: two screams, a stab of strings, breaking joints, a whisper at the ear, drowning, wood and glass
    for (let v = 0; v < 2; v++) { q = r = a = b = 0; const F = v ? 410 : 780; B['shriek' + v] = this.make(1.5, t => { const f = F * (1 + .75 * Math.min(1, t * 9) - .45 * t + .10 * S(t * (v ? 71 : 53)) + .05 * N()); q += f / this.c.sampleRate; r += f * (v ? 1.06 : 1.335) / this.c.sampleRate; const x = ((q % 1) * 2 - 1) * .8 + ((r % 1) * 2 - 1) * .7 + N() * (v ? 1.5 : .7) * (.6 + .4 * S(t * 190)); a += (x - a) * .5; b += (a - b) * .03; return Math.tanh((a - b) * 3) * Math.min(1, t * 90) * Math.pow(Math.max(0, 1 - t / 1.5), .8) * .85; }); }
    B.stab = this.make(2.2, t => { let v = 0; for (const [i, f] of [311, 329, 466, 494, 698, 740, 1108].entries()) v += (((f * t * (1 + .004 * S(t * 38 + i))) % 1) * 2 - 1) * .13; return Math.tanh((v + S(T * 49 * t) * E(-t * 5) * 1.1 + N() * E(-t * 60)) * 1.3) * Math.min(1, t * 200) * E(-t * 2.1) * .85; }, 2);
    B.bone = this.make(1, t => { let v = 0; for (const [s, g] of [[0, .7], [.09, .5], [.15, .9], [.34, .6], [.38, .8], [.44, 1], [.71, .7], [.74, .5]]) if (t > s) v += (N() * .7 + S(T * 900 * (t - s))) * E(-(t - s) * 210) * g; return v * .9; });
    a = b = l = 0; B.whis = this.make(2.4, t => { const w = Math.pow(Math.max(0, S(t * 11 + 2 * S(t * 3.7))), 1.4); a += (N() - a) * .62; b += (a - b) * .20; l += ((a - b) - l) * (.35 + .3 * S(t * 8)); return l * (.15 + w) * S(Math.PI * t / 2.4) * 1.5; });
    a = b = p = 0; B.gurg = this.make(1.8, t => { p += (70 + 30 * S(t * 13)) / this.c.sampleRate; a += (N() - a) * .08; const g = Math.pow(Math.max(0, S(t * 47 + 5 * S(t * 7))), 2); return Math.tanh(((p % 1 < .25 ? 1 : -.2) * .5 + a * 5) * g * 1.6) * Math.min(1, t * 9) * Math.max(0, 1 - t / 1.8) * .8; });
    a = 0; B.slam = this.make(1.1, t => Math.tanh((S(T * 64 * t) * E(-t * 9) * 1.4 + S(T * 137 * t) * E(-t * 15) + (a += (N() - a) * .35) * E(-t * 24) * 2.4 + (t > .07 ? S(T * 290 * t) * E(-(t - .07) * 40) * .4 : 0)) * 1.4) * .95);
    B.shat = this.make(1.3, t => { let v = N() * E(-t * 38) * .8; for (let i = 0; i < 14; i++) { const s = (i * .071) % .62, f = 1900 + ((i * 7919) % 4300); if (t > s) v += S(T * f * (t - s)) * E(-(t - s) * (24 + i * 2)) * .17; } return v * .85; });
    a = 0; B.breath = this.make(2.6, t => { a += (N() - a) * (.10 + .10 * S(t * 2.4)); return a * Math.pow(S(Math.PI * t / 2.6), 2) * .55; });
    // her humming: a glottal buzz through two vowel resonances, on a tune written for this game
    const tune = [[0, 294, 1.1], [1.2, 330, .5], [1.75, 349, 1.3], [3.2, 294, .6], [3.9, 262, 1.5], [5.8, 294, .5], [6.35, 349, .6], [7, 330, 1.2], [8.4, 262, .5], [9, 220, 2.2]]; let ph = 0, z1 = 0, z2 = 0, y1 = 0, y2 = 0, fcur = 294;
    B.hum = this.make(12, t => { let g = 0, f = fcur; for (const [s, n, d] of tune) if (t >= s && t < s + d) { g = Math.min(1, (t - s) * 7) * Math.min(1, (s + d - t) * 5); f = n; } fcur += (f - fcur) * .0006; ph += fcur * (1 + .012 * S(t * 33) + .004 * S(t * 7)) / this.c.sampleRate; const x = (Math.pow(Math.max(0, S(T * ph)), 5) - .16) * g + N() * .04 * g, sr = this.c.sampleRate; const res = (x, f, bw, s) => { const R = E(-Math.PI * bw / sr), k = 2 * R * Math.cos(T * f / sr); const y = x * (1 - R) + k * s[0] - R * R * s[1]; s[1] = s[0]; s[0] = y; return y; }; this.s1 ||= [0, 0]; this.s2 ||= [0, 0]; return (res(x, 330, 60, this.s1) * 3.2 + res(x, 1050, 110, this.s2) * 1.0) * .8; });
    // a length of rail struck with iron, the school bell
    B.bell = this.make(4.5, t => { let v = 0; for (const [f, g, d] of [[523, .5, 1.1], [1247, .34, 1.7], [1391, .22, 1.9], [2310, .2, 2.6], [3480, .12, 4]]) v += S(T * f * t + f * .001 * S(t * 11)) * g * E(-t * d); return (v + N() * E(-t * 180) * .7) * .62; });
    a = b = 0; B.splash = this.make(1.1, t => { a += (N() - a) * (.10 + .35 * E(-t * 7)); b += (a - b) * .02; return (a - b) * Math.min(1, t * 60) * E(-t * 4.2) * 1.5; });
    let bp = 0; B.bubble = this.make(1.2, t => { const k = Math.floor(t * 9), u = t * 9 - k, f = 240 + ((k * 7919) % 5) * 90 + u * 260; bp += f / this.c.sampleRate; return S(T * bp) * Math.pow(S(Math.PI * u), 2) * .35 * (k % 3 ? 1 : .2) * E(-t * 1.6); });
    a = b = 0; B.gasp = this.make(1.3, t => { a += (N() - a) * .5; b += (a - b) * .16; const g = t < .55 ? Math.pow(t / .55, 2) : t < .7 ? 0 : S(Math.PI * Math.min(1, (t - .7) / .6)) * .5; return (a - b) * g * 1.2; });
    B.stat = this.make(2, t => N() * (.35 + .25 * S(t * 40) * S(t * 9)));
  }
  beds() {
    const c = this.c, loop = (sec, lo, hi, g, st = 2) => { const s = c.createBufferSource(); s.buffer = this.make(sec, () => Math.random() * 2 - 1, st); s.loop = true; const L = c.createBiquadFilter(); L.type = 'lowpass'; L.frequency.value = hi; const H = c.createBiquadFilter(); H.type = 'highpass'; H.frequency.value = lo; const G = c.createGain(); G.gain.value = g; s.connect(H).connect(L).connect(G).connect(this.amb); s.start(); return { L, H, G }; };
    this.rain = loop(4.1, 700, 5200, .055); this.roof = loop(3.3, 160, 900, .07); this.low = loop(5.7, 25, 85, .32); this.rush = loop(3.7, 120, 1500, 0); this.waterB = loop(6.1, 180, 620, .0);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .23; lg.gain.value = .02; lfo.connect(lg).connect(this.waterB.G.gain); lfo.start();
    this.drone = c.createGain(); this.drone.gain.value = 0; for (const f of [41.2, 43.7, 61.9]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; const L = c.createBiquadFilter(); L.type = 'lowpass'; L.frequency.value = 170; o.connect(L).connect(this.drone); o.start(); } this.drone.connect(this.master);
    this.humP = c.createPanner(); Object.assign(this.humP, { panningModel: 'HRTF', refDistance: 1.4, rolloffFactor: 1.5 }); this.humG = c.createGain(); this.humG.gain.value = 0; const h = c.createBufferSource(); h.buffer = this.buf.hum; h.loop = true; const wet = c.createBiquadFilter(); wet.type = 'lowpass'; wet.frequency.value = 950; h.connect(wet).connect(this.humG).connect(this.humP).connect(this.fx); this.humP.connect(this.rev); h.start();
  }
  play(name, { v = 1, rate = 1, at, delay = 0, rev = .3, lp } = {}) {
    const c = this.c; if (!c || !this.buf[name]) return; const s = c.createBufferSource(); s.buffer = this.buf[name]; s.playbackRate.value = rate; const g = c.createGain(); g.gain.value = v; let n = s.connect(g); if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; n = n.connect(f); }
    if (at) { const p = c.createPanner(); Object.assign(p, { panningModel: 'HRTF', refDistance: 1.6, rolloffFactor: 1.3 }); p.positionX.value = at[0]; p.positionY.value = at[1]; p.positionZ.value = at[2]; n = n.connect(p); } n.connect(this.fx); if (rev) { const r = c.createGain(); r.gain.value = rev; n.connect(r).connect(this.rev); } s.start(c.currentTime + delay); this.tape?.push([s, g, c.currentTime + delay]); return s;
  }
  /** a film keeps its sounds on a tape, so that skipping it silences what is still ringing or yet to come */
  record() { this.tape = []; }
  cutTape() { const c = this.c; for (const [s, g, t] of this.tape || []) try { if (t > c.currentTime) { s.stop(); g.disconnect(); continue; } g.gain.setTargetAtTime(0, c.currentTime, .12); s.stop(c.currentTime + .7); } catch { } this.tape = null; }
  /** a recorded line, fetched once however often it is asked for */
  take1(id, first) { const q = this.line1 ||= [], i = first ? q.findIndex(g => g.id === id) : -1; if (i > 0) q.unshift(...q.splice(i, 1)); return (this.wait ||= {})[id] ||= this.slot(id, first).then(() => fetch(`assets/voice/${id}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => this.c.decodeAudioData(b)).then(b => this.voice[id] = b).finally(() => { this.busy--; this.line1.shift()?.(); })).catch(e => { delete this.wait[id]; throw e; }); }
  /** three at a time: phones choke on all of them at once. A line somebody is about to speak goes to the front */
  slot(id, first) { return new Promise(r => { const go = () => { this.busy = (this.busy || 0) + 1; r(); }; go.id = id; if ((this.busy || 0) < 3) go(); else first ? this.line1.unshift(go) : this.line1.push(go); }); }
  steps(k, o) { this.play(k + (Math.random() * (k === 'creak' ? 3 : 4) | 0), { rate: .9 + Math.random() * .2, ...o }); }
  /** one of the takes, never the same twice running */
  take(k, o = {}) { const n = SFX[k]; let i = Math.random() * n | 0; if (i === last[k]) i = (i + 1) % n; last[k] = i; if (!this.buf[k + i]) return this.steps(k === 'shal' || k === 'deep' || k === 'mud' ? 'wade' : 'step', o); return this.play(k + i, { rate: .92 + Math.random() * .16, ...o }); }
  /** a foot coming down. on: wood | conc | iron | mud, depth: water over that floor, hard: 0 creeping .. 1 running, damp: the foot is still wet */
  foot(on, depth = 0, hard = .4, { at, v = 1, lp = 0, damp = 0 } = {}) {
    const o = (a, b) => ({ at, lp, rev: on === 'conc' || on === 'iron' ? .5 : .16, ...b, v: v * a * (.55 + .6 * hard) * (.85 + Math.random() * .3) });
    if (depth > .32) { this.take('deep', o(.62)); this.play('wade' + (Math.random() * 4 | 0), o(.20, { rate: .62 + Math.random() * .14, delay: .10 })); if (on === 'wood' && Math.random() < .12) this.take('crk', o(.12, { lp: 700, rate: .7 })); return; }
    if (depth > .02) { this.take('shal', o(.34 + depth)); this.take(on, o(.30 * (1 - depth * 2.4), { lp: lp || 1500 })); if (on === 'wood' && Math.random() < .14) this.take('crk', o(.18, { rate: .75 })); return; }
    this.take(on, o(on === 'iron' ? .30 : on === 'mud' ? .55 : .62)); if (on === 'wood') { this.play('step' + (Math.random() * 4 | 0), o(.34, { rate: .7 + Math.random() * .12 })); if (Math.random() < .20 + .10 * hard) this.take('crk', o(.12 + Math.random() * .16, { rate: .78 + Math.random() * .4, delay: .04 + Math.random() * .1 })); } // the boards sag, then complain
    if (damp > 0 && on !== 'mud') this.take('wet', o(.42 * damp));
  }
  async line(id, at, still = () => true) {
    const c = this.c; if (!c) return 0;
    if (MUTE.has(id)) { const w = LINES[id][0]; if (still() && w !== 'khem') w === 'phone' ? this.play('click', { v: .3, at, rate: 1.6 }) : this.play('whis', { v: w === 'end' || w === 'head' || w === 'kid' ? .28 : .4, at, rate: w === 'kid' || w === 'hide' || w === 'kidkhem' ? 1.5 : 1, rev: .6 }); return 0; }
    try { if (!this.voice[id]) await this.take1(id, true); } catch { return 0; } if (!still()) return 0; // cancelled while loading
    const who = LINES[id][0], s = c.createBufferSource(); s.buffer = this.voice[id]; const g = c.createGain(); g.gain.value = who === 'base' ? .5 : .95; let n = s.connect(g); if (at) { const p = c.createPanner(); Object.assign(p, { panningModel: 'HRTF', refDistance: 2.2, rolloffFactor: .9 }); p.positionX.value = at[0]; p.positionY.value = at[1]; p.positionZ.value = at[2]; n = n.connect(p); n.connect(this.rev); } n.connect(this.duck); this.now?.stop(); this.now = s; s.onended = () => { if (this.now === s) this.now = null; }; s.start();
    if (who === 'base') { this.play('stat', { v: .14, rev: 0 }); const t = c.createBufferSource(); t.buffer = this.buf.stat; t.loop = true; const G = c.createGain(); G.gain.value = .022; t.connect(G).connect(this.master); t.start(); t.stop(c.currentTime + s.buffer.duration); s.addEventListener('ended', () => { try { t.stop(); } catch { } }); } return s.buffer.duration;
  }
  preload() { return Promise.all(Object.keys(LINES).filter(id => !MUTE.has(id)).map(id => this.take1(id).catch(() => { }))); }
  /** per frame: where the ears are, how covered they are, how frightened to sound */
  frame(cam, o) {
    const c = this.c; if (!c) return; const t = c.currentTime, L = c.listener, e = cam.matrixWorld.elements, set = (p, v) => p && p.setTargetAtTime(v, t, .03);
    if (L.positionX) { set(L.positionX, e[12]); set(L.positionY, e[13]); set(L.positionZ, e[14]); set(L.forwardX, -e[8]); set(L.forwardY, -e[9]); set(L.forwardZ, -e[10]); set(L.upX, e[4]); set(L.upY, e[5]); set(L.upZ, e[6]); } else { L.setPosition(e[12], e[13], e[14]); L.setOrientation(-e[8], -e[9], -e[10], e[4], e[5], e[6]); }
    const g = (n, v) => n.gain.setTargetAtTime(v, t, .35); this.ears.frequency.setTargetAtTime(o.sunk ? 520 : 20000, t, .05); const wet = o.dry ? 0 : 1; g(this.rain.G, (o.out ? .10 : .042) * wet); this.rain.L.frequency.setTargetAtTime(o.out ? 6500 : 2600, t, .4); g(this.roof.G, (o.out ? .03 : .085) * wet * (o.deep ? .2 : 1)); g(this.rush.G, o.rush * .20); g(this.waterB.G, o.wet ? .07 : .03); g(this.drone, o.fear * .085); g(this.humG, o.hum); if (o.ghost) { set(this.humP.positionX, o.ghost.x); set(this.humP.positionY, o.ghost.y); set(this.humP.positionZ, o.ghost.z); }
    if (o.fear > .25 && (this.hb = (this.hb || 0) - o.dt) < 0) { this.hb = 1.05 - o.fear * .5; this.play('knock', { v: .16 + o.fear * .28, rate: .52, rev: 0, lp: 130 }); this.play('knock', { v: .10 + o.fear * .2, rate: .46, rev: 0, lp: 120, delay: .19 }); }
  }
}
