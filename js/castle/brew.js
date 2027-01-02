// Every shader of the town, made ready while the town itself is still on its way.
// The driver of the card has to put a shader together (a tenth to a quarter of a second), and once more the first time something is drawn with it (up to half a second). Meanwhile nothing on the screen moves. There are about eighty. When each was made as it was first needed, that came to ten seconds of standing still for somebody whose computer had never seen them: six before the town appeared, and the rest as they stepped down into the first street, spoke to the first person and set out on the first road.
// Asked for all at once they are put together side by side. Then each draws three corners that nobody sees, and is as quick as it will ever be.
import { THREE, raw, INKS, dataTex } from './engine.js';

/** how the corners of a thing lie in memory. The names say it: these are packed (models.js), a name that begins with an i differs for every copy of a thing and lies in one list with the others, and the rest are plain numbers. plain: not packed either. apart: a list for each */
/* a list with one thing in it is read in a way of its own, and the first list with two in it would have every shader put together once more */
const MANY = 64;
const PACKED = { aPos: [Int16Array, true], aNrm: [Int8Array, true], aMid: [Int16Array, true], aMat: [Uint8Array, false] };
export function corners(vs, { plain = false, apart = false } = {}) {
  const g = new THREE.InstancedBufferGeometry(), I = []; g.setIndex([0, 1, 2]); g.instanceCount = 1;
  for (const [, t, names] of vs.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/\bin (float|vec[234]) ([\w, ]+);/g)) for (const k of names.split(/ *, */)) {
    const n = +t[3] || 1, [T, norm] = PACKED[k] || []; if (/^i[A-Z]/.test(k)) I.push([k, n]); else if (k === 'aUv' && !plain) g.setAttribute(k, new THREE.Float16BufferAttribute(new Uint16Array(6), 2)); else g.setAttribute(k, T && (!plain || k === 'aMat') ? new THREE.BufferAttribute(new T(12), 4, norm) : new THREE.BufferAttribute(new Float32Array(3 * n), n));
  }
  I.sort(([a], [b]) => a < b ? -1 : 1); const all = I.reduce((s, [, n]) => s + n, 0), ib = all && new THREE.InstancedInterleavedBuffer(new Float32Array(all * MANY), all); let at = 0; for (const [k, n] of I) { g.setAttribute(k, apart ? new THREE.InstancedBufferAttribute(new Float32Array(n * MANY), n) : new THREE.InterleavedBufferAttribute(ib, n, at)); at += n; } return g;
}

const AT_ONCE = 8;       // ms of one turn that may go into it while the town is being put up
export class Brew {
  constructor(E) { this.E = E; this.L = []; this.cam = new THREE.Camera(); this.home = new THREE.Scene(); this.asked = []; this.add(INKS); }
  /** small ones of everything that is ever drawn into: the numbers a colour is kept in count, not the size */
  get rooms() {
    if (this.T) return this.T; const t = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, ...o }), deep = () => new THREE.DepthTexture(4, 4, THREE.UnsignedIntType), half = { type: THREE.HalfFloatType };
    return this.T = { main: t({ ...half, depthBuffer: true, depthTexture: deep() }), shadow: t({ format: THREE.RedFormat, depthBuffer: true, depthTexture: deep() }), half: t(half), float: t({ type: THREE.FloatType }), byte: t(), leaf: t({ depthBuffer: true }), canvas: null };
  }
  /** something for every kind of picture a shader may ask for */
  get stand() {
    if (this.S) return this.S; const d = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType), a = new THREE.DataArrayTexture(new Uint8Array(4), 1, 1, 1), i = new THREE.DataTexture(new Int16Array(4), 1, 1, THREE.RGBAIntegerFormat, THREE.ShortType); d.compareFunction = THREE.LessEqualCompare; i.internalFormat = 'RGBA16I'; d.needsUpdate = a.needsUpdate = i.needsUpdate = true;
    return this.S = { 0x8b5e: dataTex(new Uint8Array(4), 1, 1, { mips: false }), 0x8b62: d, 0x8dc1: a, 0x8dca: i };
  }
  /** ask for these too. Some are only known once a file has come */
  add(inks) {
    const S = new THREE.Scene(); for (const q of inks) for (const u of q.uses) { const m = raw(q.vs, q.fs, {}, u.o), mesh = new THREE.Mesh(corners(q.vs, u), m); mesh.frustumCulled = false; S.add(mesh); this.L.push({ q, u, m, mesh, step: 0 }); q.wait = q.uses.every(u => !u.to || u.to[0] === 'shadow'); }
    this.E.R.compile(S, this.cam); S.clear(); for (const j of this.L) j.p ||= this.E.R.properties.get(j.m).currentProgram; this.tick();
  }
  /** comes when these are put together, or, without any, when everything is ready. most: after so many ms it is enough to have what a first picture needs. The rest is not drawn until it is there */
  ready(vs, most = Infinity) { const t = performance.now() + most; return new Promise(r => { this.asked.push([() => vs ? this.L.every(j => j.step || !vs.includes(j.q.vs)) : !this.L.some(j => j.step < 2) && !this.fence || performance.now() > t && this.L.every(j => j.step || j.u.late), r]); this.tick(); }); }
  tick() {
    const end = performance.now() + AT_ONCE, R = this.E.R, gl = R.getContext(); clearTimeout(this.timer);
    for (const j of this.L) { if (j.step || !j.p.isReady()) continue; if (performance.now() > end) break; const P = this.stand; for (const s of j.p.getUniforms().seq) if (P[s.type]) j.m.uniforms[s.id] = { value: P[s.type] }; j.p.getAttributes(); j.step = 1; if (this.L.every(k => k.q !== j.q || k.step)) j.q.wait = false; }
    /* the first drawing of each goes on behind our back, in the order of asking, and whoever asks the driver for anything meanwhile has to wait until it is done. So they all draw when the last of them has been put together */
    if (!this.L.some(j => !j.step)) { let n = 0; for (const j of this.L) { if (j.step > 1) continue; if (performance.now() > end) break; if (!j.u.only) for (const to of j.u.to || ['main']) { this.home.add(j.mesh); R.setRenderTarget(this.rooms[to]); R.render(this.home, this.cam); this.home.clear(); n++; } j.mesh.geometry.dispose(); j.mesh = null; j.step = 2; } if (n) { R.setRenderTarget(null); if (this.fence) gl.deleteSync(this.fence); this.fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); } }
    if (this.fence && gl.getSyncParameter(this.fence, gl.SYNC_STATUS) === gl.SIGNALED) { gl.deleteSync(this.fence); this.fence = null; }
    for (const a of this.asked.slice()) if (a[0]()) { this.asked.splice(this.asked.indexOf(a), 1); a[1](); } if (this.fence || this.asked.length || this.L.some(j => j.step < 2)) this.timer = setTimeout(() => this.tick(), 12);
  }
}
