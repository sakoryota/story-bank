// The castle town as it runs in the browser, only blind: the page's own 3D code in js/castle, with a graphics card that answers every call and draws nothing.
// import { openWorld } from './castle-world.mjs'; const w = await openWorld(); w.apply({ … }); w.stroll('ote'); w.run(2);
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), ASSETS = path.join(REPO, 'assets/castle');
const json = f => JSON.parse(fs.readFileSync(path.join(ASSETS, f), 'utf8'));
export const unpack = f => { const b = zlib.gunzipSync(fs.readFileSync(path.join(ASSETS, f))); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };

/** a WebGL 2 context whose every constant is a number of its own and whose every function does nothing */
function blindCard(canvas) {
  const names = new Map(), known = { canvas, drawingBufferWidth: 1280, drawingBufferHeight: 800, getContextAttributes: () => ({ alpha: false }), getExtension: () => ({}), getSupportedExtensions: () => [], isContextLost: () => false, getError: () => 0, getShaderPrecisionFormat: () => ({ precision: 23, rangeMin: 127, rangeMax: 127 }), checkFramebufferStatus: () => gl.FRAMEBUFFER_COMPLETE, getShaderInfoLog: () => '', getProgramInfoLog: () => '', getShaderParameter: () => true, getProgramParameter: (p, k) => /^ACTIVE/.test(names.get(k)) ? 0 : true,
    getParameter: k => { const n = names.get(k); return n === 'VERSION' ? 'WebGL 2.0' : n === 'SHADING_LANGUAGE_VERSION' ? 'WebGL GLSL ES 3.00' : /VIEWPORT|SCISSOR_BOX/.test(n) ? [0, 0, 1280, 800] : /^MAX_/.test(n) ? 4096 : 0; } };
  const gl = new Proxy(known, { get(t, k) { if (typeof k === 'symbol' || k in t) return t[k]; if (/^[A-Z0-9_]+$/.test(k)) { t[k] = 1000 + names.size; names.set(t[k], k); return t[k]; } return t[k] = /^create|^getUniformLocation/.test(k) ? () => ({}) : () => null; } });
  return gl;
}
/** a sheet of paper that can be drawn on and stays white */
const paper = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : t[k] = /ImageData$/.test(k) && k[0] !== 'p' ? (...a) => { const [w, h] = a.slice(-2); return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } : k === 'measureText' ? s => ({ width: 10 * s.length }) : /^create.*Gradient$/.test(k) ? () => ({ addColorStop() {} }) : k === 'canvas' ? { width: 1, height: 1 } : () => null });
/** a line that can be drawn, and that nobody will see */
class Path { moveTo() {} lineTo() {} quadraticCurveTo() {} arc() {} closePath() {} }
class Sheet { constructor(width = 300, height = 150) { Object.assign(this, { width, height, clientWidth: 1280, clientHeight: 800, style: {} }); } getContext(kind) { return this.card ||= /webgl/.test(kind) ? blindCard(this) : paper(); } addEventListener(k, f) { (this.heard ||= {})[k] = f; } removeEventListener() {} setPointerCapture() {} focus() {} getBoundingClientRect() { return { left: 0, top: 0, width: 1280, height: 800 }; } }

/** is there something in here that is no number? */
const odd = v => typeof v === 'number' ? v !== v : !v || typeof v !== 'object' || v.isTexture ? false : ArrayBuffer.isView(v) || Array.isArray(v) ? v.some(odd) : v.elements ? v.elements.some(odd) : ['x', 'y', 'z', 'w'].some(k => v[k] !== undefined && v[k] !== v[k]);
/** everything that is drawn with a shader nobody has named beforehand with soon(). It works, and halts the first walk of whoever comes to it (js/castle/brew.js) */
export function unnamed(w) {
  const E = w.E, L = new Set(), look = (m, where) => { for (const a of [m, m?.userData?.veil].flat()) if (a && !a.ink) L.add(`${where}: ${(a.vertexShader || a.type).replace(/\s+/g, ' ').slice(-90)}`); };
  for (const k of ['scene', 'shadowScene', 'after']) E[k].traverse(o => look(o.material, k)); for (const [k, m] of Object.entries(E)) if (m?.isMaterial) look(m, k); return [...L];
}

let ready;
/** the world, before any town has been put on it. w.run(seconds, frames) lets time pass, sixty frames to the second unless fewer will do */
export async function openWorld() {
  if (!ready) { const G = globalThis, quiet = () => {}; Object.assign(G, { OffscreenCanvas: Sheet, Path2D: Path, addEventListener: quiet, removeEventListener: quiet, matchMedia: () => ({ matches: false, addEventListener: quiet }), devicePixelRatio: 1, innerWidth: 1280, innerHeight: 800, requestAnimationFrame: () => 0, cancelAnimationFrame: quiet }); G.document ||= { createElement: () => new Sheet(), createElementNS: () => new Sheet(), addEventListener: quiet, hidden: false }; G.window ||= G; }
  const [{ World }, { THREE, Engine, raw }, { Ground }, { Flora }, { shape, features, SURF_VS, SURF_FS }, { folkShaders, folkInks }] = ready ||= await Promise.all(['main', 'engine', 'ground', 'flora', 'models', 'folk'].map(f => import(`../js/castle/${f}.js`)));
  class Blind extends Engine { bakeEnv() { this.envDirty = false; } pass() {} renderShadows() {} }
  class Trees extends Flora { bake() {} }
  const canvas = new Sheet(1280, 800), E = new Blind(canvas, { noise: null }); for (const k of ['render', 'clear', 'setRenderTarget', 'setSize']) E.R[k] = () => {};
  const man = json('models.json'), rooms = json('rooms.json'), trees = json('trees.json'), skins = (n, S) => [new Uint8Array(S * S * 4 * n), new Uint8Array(S * S * 4 * n), S]; const packs = {}, pack = f => packs[f] ||= unpack(f);
  const mat = raw(SURF_VS, '#define SOLID\n' + SURF_FS, {}), blank = () => { const g = new THREE.BufferGeometry(); for (const k of ['aPos', 'aNrm', 'aUv', 'aMat']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(12), 4)); g.setIndex([0, 1, 2]); g.userData.solid = Infinity; return g; };
  /* the near shape of whatever stands about is the real one, since that is what stops one's feet; people and distant shapes are a triangle each */
  const geo = {}; for (const [M, f] of [[man.models, 'models.bin.gz'], [rooms.models, 'rooms.bin.gz']]) for (const [k, m] of Object.entries(M)) { m.mat = m.solid = m.smat = mat; m.cmat = m.pmat = () => mat; const L = geo[k] = m.lod.map(blank); if (!m.person) Object.defineProperty(L, 0, { configurable: true, get() { const g = shape(m, m.lod[0], pack(f)) || blank(); Object.defineProperty(L, 0, { value: g }); return g; } }); } Object.assign(man.models, rooms.models);
  const L = { man, kao: features(unpack('kao.bin.gz'))[0], pal: Object.fromEntries(man.palNames.map((k, i) => [k, i])), geo, uniforms: { uPal: { value: man.palette.map(() => new THREE.Vector3()) } }, rooms: true, more: async () => {} }; L.folk = folkShaders(L.pal, L.kao); folkInks(L.folk);
  const w = new World(E, canvas, new Ground(E, json('world.json'), unpack('terrain.bin.gz'), ...skins(8, 4)), new Trees(E, trees, unpack('trees.bin.gz'), ...skins(trees.layers.length, 4), trees.layers.length), L);
  /* one light, place or time that is no number is enough to make a picture black: whoever spoke to somebody with a lantern stood in the dark */
  const step = w.step; w.step = function (t) { step.call(this, t); const P = this.people, U = Object.entries(E.U).concat(Object.entries(P).filter(([k]) => /^u[A-Z]/.test(k))); for (const [k, u] of U) if (odd(u.value)) throw new Error(`${k} holds something that is no number, and the picture is black`); if (odd(E.cam.position)) throw new Error('The eye is nowhere'); };
  w.running = true; w.now = 1000; w.run = (secs, fps = 60) => { for (let i = 0, n = Math.round(secs * fps); i < n; i++) { w.poke(1); w.step(w.now += 1000 / fps); } return w; }; return w;
}
