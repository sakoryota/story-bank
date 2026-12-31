// An evening at the theatre: the curtain, the walk up the flower path, the frozen pose. Each beat is a promise, so the running order (js/25) reads like one.
import { clamp, lerp, smooth } from './engine.js';
const PI = Math.PI, ease = u => u * u * (3 - 2 * u), wrap = a => a - PI * 2 * Math.round(a / PI / 2), CLOTH = ['black', 'persim', 'green'];
/** where the hero stops on the flower path, and where the three stand once the words begin: [x, y, z, yaw] */
const STOP = [-4.6, 1, .7, 1.15], MARK = [[1.9, 1, -4.7, -.55], [-1.3, 1, -4.2, .45], [-3.1, 1, -5.2, .75]];
export class Show {
  constructor(w) {
    this.w = w; this.N = w.room; const A = this.N.folk.filter(f => f.role === 'actor'); this.cast = [A[2] || A[0], A[0], A[1] || A[0]]; this.home = A.map(a => [a, a.x, a.y, a.z, a.yaw]); this.jobs = []; this.voice = 0; this.k = 0; this.cam = { e: [.5, 2.1, 6.4], a: [-.3, 2.35, -4], f: 46 }; this.one = null;
    this.put(this.cast[0], MARK[0]); this.put(this.cast[2], MARK[2]); this.put(this.cast[1], [-4.6, 1, 7.4, PI]); this.cast[1].hide = true; const P = w.L.pal; this.strips = Array.from({ length: 10 }, (_, i) => ({ k: 'mk' + i, m: 'fu_maku', i, rot: this.N.rot, s: 1, seed: i * .13, col: P[CLOTH[i % 3]] | P.white << 6, g: 1 })); this.drawn(0); w.rooms.extra = this.strips; w.rooms.pack(); w.people.eye = true; w.walk.me.hide = true; w.blend(1);
  }
  put(p, [x, y, z, yaw]) { const q = this.N.at(x, y, z); Object.assign(p, { x: q[0], y: q[1], z: q[2], yaw: this.N.rot + yaw, L: [x, y, z, yaw], go: 0, v: .01 }); }
  /** u: 0 the curtain is closed, 1 it is gathered at the side */
  drawn(u) { for (const s of this.strips) { const p = this.N.at(lerp(-7 + s.i * 1.52, 5.6 + s.i * .06, u), 1, -3.0 + (s.i % 2 ? .05 : -.05)); s.x = p[0]; s.y = p[1]; s.z = p[2]; s.g = u > .995 ? 0 : 1; } this.w.rooms.inst.dirty = true; }
  run(secs, f = () => {}) { return new Promise(done => this.jobs.push({ t: 0, secs, f, done })); }
  wait(s) { return this.run(s); }
  cut(e, a, f) { this.cam = { e, a, f }; }
  open() { return this.run(3.4, u => { this.drawn(ease(u)); this.cam.a[1] = lerp(2.35, 2.2, u); this.cam.e[2] = lerp(6.4, 5.6, ease(u)); }); }
  close() { this.one = null; for (const c of this.cast) c.v = .01; this.cut([.5, 2.1, 5.6], [-.3, 2.3, -4], 46); return this.run(3, u => this.drawn(1 - ease(u))); }
  /** up the flower path, through the middle of the crowd */
  enter(i) {
    const p = this.cast[i], z0 = 7.2, z1 = STOP[2], T = (z0 - z1) / 1.25; p.hide = false; return this.run(T + .7, (u, t) => { const z = Math.max(z1, z0 - t * 1.25), go = smooth(0, .3, t) * (1 - smooth(T - .2, T + .1, t)), y = lerp(PI, STOP[3], smooth(T - .1, T + .6, t)); this.put(p, [STOP[0], 1, z, y]); p.go = go; p.v = 1.25; p.st = t * 1.25 * 4.6; const k = smooth(0, T, t); this.cam.e = [lerp(-1.9, -2.2, k), lerp(1.7, 1.85, k), lerp(2.0, 1.9, k)]; this.cam.a = [STOP[0], 2.25, z]; this.cam.f = lerp(40, 34, k); });
  }
  /** everything stops: arms out, a foot forward, eyes wide, and the view rushes in */
  mie(i) { const p = this.cast[i], [x, y, z, yaw] = p.L; this.one = p; this.voice = 0; const n = [Math.sin(yaw), Math.cos(yaw)], e0 = [x + n[0] * 4.6, y + 1.35, z + n[1] * 4.6], e1 = [x + n[0] * 2.7, y + 1.25, z + n[1] * 2.7]; return this.run(1.9, (u, t) => { const k = smooth(.15, .55, t), q = 1 - (1 - clamp((t - .35) / .4, 0, 1)) ** 3; p.go = 0; p.v = 100 + k; this.cam.e = e0.map((v, j) => lerp(v, e1[j], q)); this.cam.a = [x, y + 1.30, z]; this.cam.f = lerp(42, 34, q); }).then(() => { p.v = .01; }); }
  /** a line: the speaker alone in the picture, mouth and hands moving */
  say(i, secs) { const p = this.cast[i]; if (p === this.cast[1]) this.put(p, MARK[1]); this.cast.forEach(c => { c.hide = false; c.v = .01; }); const [x, y, z, yaw] = p.L, s = [-.32, .32, -.45][i], n = [Math.sin(yaw + s), Math.cos(yaw + s)]; this.one = p; this.voice = secs; this.cam = { e: [x + n[0] * 2.5, y + 1.42, z + n[1] * 2.5], a: [x + n[1] * .16, y + 1.32, z - n[0] * .16], f: 33 }; }
  finale() { this.one = null; const [v, h, q] = this.cast; this.put(h, [-.4, 1, -3.9, .05]); this.put(v, [2.0, 1, -4.6, -.3]); this.put(q, [-2.5, 1, -4.6, .35]); return this.run(3.2, (u, t) => { h.v = 100 + smooth(.3, .8, t); v.go = -.85 * smooth(.5, 1.4, t); this.cam = { e: [.3, 1.9, lerp(4.6, 1.6, ease(clamp(t / 1.6, 0, 1)))], a: [-.3, 2.05, -4.2], f: 44 }; }); }
  /** the lamps go up: everybody back where they were */
  end() { for (const [a, x, y, z, yaw] of this.home) Object.assign(a, { x, y, z, yaw, go: 0, v: .01, hide: false }); this.w.rooms.extra = []; this.w.rooms.pack(); this.w.people.talk(null); this.w.people.eye = false; const J = this.jobs; this.jobs = []; J.forEach(j => j.done()); }
  place(dt) {
    const w = this.w, N = this.N, C = this.cam, cam = w.E.cam; for (const j of this.jobs.slice()) { j.t += dt; j.f(clamp(j.t / j.secs, 0, 1), j.t); if (j.t >= j.secs) { this.jobs.splice(this.jobs.indexOf(j), 1); j.done(); } }
    this.voice = Math.max(0, this.voice - dt); this.k += ((this.one ? .5 : 0) - this.k) * (1 - Math.exp(-dt * 7)); if (this.one) w.people.talk(this.one, this.k, this.voice > 0 ? 2 : 0); else w.people.talk(null);
    cam.position.set(...N.at(...this.cam.e)); w.T.set(...N.at(...this.cam.a)); cam.lookAt(w.T); cam.fov = this.cam.f; w.poke(.5); w.walk.me.hide = true;
  }
}
