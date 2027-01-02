// The shrine of words, a long way up in the mountains behind the town, where no road is painted and nobody has built: a straight way between old cedars with seven pairs of stone lanterns,
// a flight of steps, and on top of them three cedars grown into one, with a rope round them. There is no hall: the tree is where the god comes down. A pair of lanterns is lit for every one of the seven (js/40) that has been sent off.
import { THREE, raw, soon, BOTH, THIN, dataTex, clamp, smooth } from './engine.js';
import { SURFACE } from './glsl.js';
import { h1 } from './plan.js';
const PI = Math.PI, X = -350, W = 17, D = 18, CUT = 6, Z = -1875;
/** y: the ground on top; the steps from `top` down to `foot`; where the gate stands; the tree; the lanterns in the order they are lit, from the gate upwards */
export const OKU = { x: X, y: 120.3, top: Z + D, foot: -1850.4, wide: 5.4, gate: -1795.5, tree: [X, -1882], pairs: Array.from({ length: 7 }, (_, i) => -1803 - 7 * i), walk: [X, -1787, 0], up: [X, -1859.6, 0], rect: { x: X - 64, z: -1906, s: 128 } };
const EDGE = [[X - W, Z + D - CUT], [X - W + CUT, Z + D], [X + W - CUT, Z + D], [X + W, Z + D - CUT], [X + W, Z - D + CUT], [X + W - CUT, Z - D], [X - W + CUT, Z - D], [X - W, Z - D + CUT]];
/** on the terrace; m: how far beyond its edge still counts */
export const onOku = (x, z, m = 0) => { const a = Math.abs(x - X), b = Math.abs(z - Z); return a <= W + m && b <= D + m && a + b <= W + D - CUT + m * 1.42; };
/** which part of the holy ground a point lies on */
export const okuAt = (x, z) => onOku(x, z, 1) ? 'miya' : Math.abs(x - X) < 9 && z > OKU.top - 2 && z < -1780 ? 'sando' : '';
/** ground the woods had to give up. r: how far the tree reaches */
export const openOku = (x, z, r) => HOKORA.some(q => Math.hypot(x - q[1], z - q[2]) < 3.4 + r * .8) || z < -1740 && z > -1960 && (onOku(x, z, 4 + r * .8) || Math.abs(x - X) < 7.5 + r * .8 && z > OKU.top - 4 && z < -1772);
/** Where five of the seven stood, a small shrine is set up by the wayside: [its number among the seven, x, z, which way it looks: 0 is south]. The first and the last were met up here and have the lanterns and the tree */
export const HOKORA = [[1, 4.5, 316, .5], [2, -708, -176.4, 1.3], [3, 831.6, 92.4, 1.25], [4, -425, -890, .45], [5, 554.6, 411, 1.35]];
/** the number of a lantern that burns, and of one that nobody has lit: 8 or more stays dark (Town.glow, and the flame inside paper in models.js) */
const LIT = .37, OUT = 9;

/** the wall of the terrace, its ground, the steps, and the slabs of the way up from the gate */
export function masonryOku(B, H) {
  const { y, top, foot, wide } = OKU; B.wall(EDGE, () => y, 115.4, { rows: 7, b: .20, c: .012, cap: .9 });
  const fill = (x0, x1, x2, x3, z0, z1, l) => B.quad([x0, y + .02, z1], [x1, y + .02, z1], [x2, y + .02, z0], [x3, y + .02, z0], [0, 1, 0], l, [[x0, z1], [x1, z1], [x2, z0], [x3, z0]]), a = X - W, b = X + W, n = Z - D, s = Z + D; fill(a, b, b, a, n + CUT, s - CUT, 'koke'); fill(a + CUT, b - CUT, b, a, s - CUT, s, 'koke'); fill(a, b, b - CUT, a + CUT, n, n + CUT, 'koke');
  /* in the middle a court of pale gravel, with a kerb */ { const o = 9.6, c = 3.4, q0 = top - 1.1, q1 = OKU.tree[1] + 4.4, g = y + .045, V = [[X - o, q0 - c], [X - o + c, q0], [X + o - c, q0], [X + o, q0 - c], [X + o, q1 + c], [X + o - c, q1], [X - o + c, q1], [X - o, q1 + c]], put = (...k) => B.quad(...k.map(i => [V[i][0], g, V[i][1]]), [0, 1, 0], 'jari', k.map(i => V[i])); put(1, 2, 3, 0); put(0, 3, 4, 7); put(7, 4, 5, 6); V.forEach((p, i) => { const r = V[(i + 1) % 8], l = Math.hypot(r[0] - p[0], r[1] - p[1]), nx = (r[1] - p[1]) / l * .16, nz = -(r[0] - p[0]) / l * .16; B.quad([p[0] - nx, g + .06, p[1] - nz], [r[0] - nx, g + .06, r[1] - nz], [r[0] + nx, g + .06, r[1] + nz], [p[0] + nx, g + .06, p[1] + nz], [0, 1, 0], 'kiriishi', [[0, 0], [l, 0], [l, .32], [0, .32]], .9); }); }
  B.flight(X, top, 'z', foot - top, wide, y, H(X, foot + .6) + .04, 114.6, [1, 1, 0]);
  /* slabs laid by hand, each by itself: no two lie quite alike */ const slab = (x0, x1, z0, z1, hy) => {   // one stone each, its edges worn round and its sides going down into the ground
    const t = .024 * (h1(x0, z0, 8) - .5), e = .03, ao = .74 + .26 * h1(z0, x0, 9), u = h1(x0, z1, 3) * 9, v = h1(z1, x1, 5) * 9, T = [[x0 + e, z1 - e, 1], [x1 - e, z1 - e, -1], [x1 - e, z0 + e, -1], [x0 + e, z0 + e, 1]], G = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], up = ([x, z, k]) => [x, hy(x, z) + .05 + t * k, z], lo = ([x, z]) => [x, hy(x, z) - .04, z], l = h1(x1, z0, 6) < .7 ? 'slab_daikon' : 'slab_stone', at = ([x, z]) => [u + x - x0, v + z - z0];
    B.quad(...T.map(up), [t, 1, 0], l, T.map(at), ao); [[0, .6, .8], [.8, .6, 0], [0, .6, -.8], [-.8, .6, 0]].forEach((n, i) => { const j = (i + 1) % 4; B.quad(lo(G[i]), lo(G[j]), up(T[j]), up(T[i]), n, l, [at(G[i]), at(G[j]), at(T[j]), at(T[i])], [.45, .45, ao, ao]); }); };
  for (let z = -1789, i = 0; z > foot + .8; i++) { const d = 1.15 + .5 * h1(i, 1), c = -1.25 + .9 * h1(i, 2), e = .35 + .9 * h1(i, 4), w = .05; for (const [p, q] of [[-1.3, c], [c, e], [e, 1.3]]) if (q - p > .22 && h1(i, p) > .05) slab(X + p + w / 2, X + q - w / 2, z - d + w, z, H); z -= d; }
  for (let z = top - .8, i = 50; z > OKU.tree[1] + 9.4; i++) { const d = 1.2 + .5 * h1(i, 1), c = -.5 + 1. * h1(i, 2), w = .05; for (const [p, q] of [[-1.3, c], [c, 1.3]]) slab(X + p + w / 2, X + q - w / 2, z - d + w, z, () => y); z -= d; }
}
/** A roof no higher than a man can reach, a gate before it, and a light on either side. Whatever else was going to stand there stands aside. st.hokora: how many of the seven are at peace */
export function hokora(plan, st, tr, out, f) {
  for (const [i, x, z, a] of HOKORA) {
    if (i >= (st.hokora || 0)) continue; const c = Math.cos(a), s = Math.sin(a), off = (L, X, Z, r) => { for (let q = L.length - 1; q >= 0; q--) if (Math.hypot(X(L[q]) - x, Z(L[q]) - z) < r) L.splice(q, 1); }; off(out, p => p.x, p => p.z, 3.6); off(tr, t => t[1], t => t[3], 3.2);
    const P = (k, m, u, v, sc, seed = h1(x, u, 5)) => { const X = x + c * u + s * v, Z = z - s * u + c * v; out.push({ k: `hk${i}${k}`, m, x: X, z: Z, y: f(X, Z) - .05, rot: a, s: sc, col: 0, seed, held: i }); }; P('h', 'honden', 0, -.9, .36, .3); P('t', 'torii_s', 0, 2.5, .66, .3); for (const e of [-1, 1]) P('l' + e, 'ishitoro', e * 1.55, 1.2, .66, LIT);
  }
}
/** everything that stands there. st.oku: how many of the seven have been sent off */
export function okumiya(plan, st, tr, out, f) {
  const n = st.oku || 0, pal = plan.pal, Y = OKU.y, two = (a, b) => pal[a] | pal[b] << 6, P = (k, m, x, z, rot = 0, s = 1, y, col = 0, seed = h1(x, z, 5)) => out.push({ k: 'ok' + k, m, x, z, y: y ?? f(x, z) - .05, rot, s, col, seed }), T = (k, x, z, s) => tr.push([k, x, f(x, z) - .2, z, h1(x, z) * 6.28, s, h1(z, x), true]);
  P('tori', 'torii', X, OKU.gate, 0, .74, undefined, 0, .3); OKU.pairs.forEach((z, i) => { for (const s of [-1, 1]) P(`to${i}${s}`, 'ishitoro', X + s * 2.9, z, s * .04 * (h1(i, s) - .5), 1.06 + .08 * h1(i, s, 2), undefined, 0, i < n ? LIT : OUT); });
  const up = (k, m, u, z, rot = 0, s = 1, col = 0, seed) => P(k, m, X + u, z, rot, s, Y - .03, col, seed);
  for (const s of [-1, 1]) { up('la' + s, 'ishitoro', s * 4.4, -1868.6, 0, 1.2, 0, LIT); up('lb' + s, 'ishitoro', s * 7.2, -1876.6, 0, 1.1, 0, LIT); } up('hoko', 'honden', 0, -1875.1, 0, .46, 0, .3);
  up('cz', 'chozuya', -11.4, -1865.4, PI / 2 - .2, .92); up('ema', 'ema', 11.2, -1866.2, -.6); up('ji', 'jizo', -12.4, -1877.4, PI / 2 - .3, .8); up('az', 'azumaya', 11.4, -1877.8, -.3, .92);
  /* the three that are one */ const [tx, tz] = OKU.tree; [[0, .86, 2.95], [-1.05, -.48, 2.6], [1.0, -.56, 2.7]].forEach(([u, v, s], i) => tr.push([i & 1 ? 'sugi1' : 'sugi0', tx + u, Y - .5, tz + v, i * 2.1, s, .2 + .3 * i, true]));
  /* the cedars of the way: two rows, older the higher up */ for (let i = 0, z = -1790; z > OKU.foot + 3; i++, z -= 6.4) for (const s of [-1, 1]) T(h1(i, s, 4) > .5 ? 'sugi0' : 'sugi1', X + s * (6.1 + 1.1 * h1(i, s, 5)), z + 1.8 * (h1(i, s, 6) - .5), 1.28 + .42 * h1(i, s, 7) + .004 * (-1790 - z));
  /* and round the terrace, close, so that only the sky above it is open */ for (let i = 0; i < 26; i++) { const a = (i + .5) / 26 * 2 * PI, r = 24.5 + 4 * h1(i, 31), x = X + Math.sin(a) * r, z = Z + Math.cos(a) * r; if (z > Z + D - 1 && Math.abs(x - X) < 8.6) continue; T(h1(i, 32) > .8 ? 'kashi0' : i % 2 ? 'sugi0' : 'sugi1', x, z, 1.1 + .55 * h1(i, 33)); }
  for (const [k, u, z, s] of [['momiji0', -13, -1886.5, .74], ['tsutsuji', -7.4, -1863.4, 1], ['tsutsuji', 7.8, -1862.6, 1.1], ['tsutsuji', 14.4, -1872, .9], ['momiji1', 13.2, -1887, .7]]) tr.push([k, X + u, Y - .1, z, h1(u, z) * 6.28, s, h1(z, u)]);
}

// ---------------------------------------------------------------- the rope, the mist, the light
const CORD_V = /* glsl */`precision highp float; in vec3 position, aN; in vec3 aC; uniform mat4 projectionMatrix, viewMatrix; uniform float uTime; out vec3 vW, vN; flat out vec3 vC; out vec3 vL; void main(){ vec3 p = position; float k = aC.z; p.xz += k * .07 * vec2(sin(uTime * 1.3 + aC.y * 9.), cos(uTime * 1.1 + aC.y * 7.)); vW = p; vN = aN; vC = aC; vL = position; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const CORD_F = /* glsl */`${SURFACE} in vec3 vW, vN; flat in vec3 vC; in vec3 vL; out vec4 o; void main(){ vec3 V = normalize(uCam - vW), n = normalize(vN); if (dot(n, V) < 0.) n = -n; bool paper = vC.x > .5; float q = texture(uNoise, vL.xy * 1.7 + vL.z).g; vec3 alb = paper ? vec3(.74, .72, .66) * mix(.86, 1.04, q) : vec3(.34, .255, .125) * mix(.62, 1.16, texture(uNoise, vec2(atan(vL.x + 350., vL.z + 1882.) * 9., vL.y * 2.)).b); o = vec4(haze(shade(alb, .88, 0., paper ? 1. : .8, n, V, vW, paper ? .5 : 0.), vW), 1.); }`;
/** the rope of twisted straw round the trunks, thick as a thigh, with strips of folded paper */
function cord() {
  const p = [], n = [], c = [], I = [], v = (P, N, C) => { const l = Math.hypot(...N) || 1; p.push(...P); n.push(N[0] / l, N[1] / l, N[2] / l); c.push(...C); return p.length / 3 - 1; }, [tx, tz] = OKU.tree, R = 2.62, H = OKU.y + 5.3, A = 160, K = 15, sag = a => -.16 * Math.cos(a) + .05 * Math.cos(3 * a);
  for (let i = 0; i <= A; i++) { const a = i / A * 2 * PI, thick = .25 * (1 + .28 * Math.pow(Math.abs(Math.cos(a / 2)), 6)); for (let k = 0; k <= K; k++) { const b = k / K * 2 * PI, r = thick * (1 + .17 * Math.cos(3 * b + a * 26)), d = R + Math.cos(b) * r; const id = v([tx + Math.sin(a) * d, H + sag(a) + Math.sin(b) * r, tz + Math.cos(a) * d], [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], [0, a, 0]); if (i && k) I.push(id, id - 1, id - K - 2, id, id - K - 2, id - K - 1); } }
  /* the folded paper: four steps, each hung from the edge of the one before */ for (const a of [-.95, -.34, .34, .95, 2.2, -2.2]) { let x = 0; const w = .22, h = .32, s = Math.sin(a), k = Math.cos(a), at = (u, y, o) => [tx + s * (R + .30 + o) + k * u, H + sag(a) - .12 - y, tz + k * (R + .30 + o) - s * u]; for (let j = 0; j < 4; j++) { const y = j * h * .82, t = .02 * (j % 2 ? 1 : -1), m = j / 3, N = [s, .12 * (j % 2 ? 1 : -1), k], q = [v(at(x - w / 2, y, t), N, [1, a, m]), v(at(x + w / 2, y, t), N, [1, a, m]), v(at(x + w / 2, y + h, -t), N, [1, a, m + .3]), v(at(x - w / 2, y + h, -t), N, [1, a, m + .3])]; I.push(q[0], q[1], q[2], q[0], q[2], q[3]); x += (j % 2 ? -1 : 1) * w * .62; } }
  const g = new THREE.BufferGeometry(), put = (k, a) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), 3)); put('position', p); put('aN', n); put('aC', c); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(tx, H, tz), 4); return g;
}
const MIST_V = /* glsl */`precision highp float; in vec2 position; in vec4 iA, iB; uniform mat4 projectionMatrix, viewMatrix; uniform float uTime; uniform vec3 uCam; out vec3 vW; out vec2 vQ; flat out vec2 vS; void main(){ vec3 p = iA.xyz; p.x += 3.4 * sin(uTime * .05 + iB.w * 40.); p.z += 2.6 * cos(uTime * .043 + iB.w * 23.); vec2 d = normalize(uCam.xz - p.xz + 1e-3); p.xz += vec2(d.y, -d.x) * position.x * iA.w; p.y += (position.y * .5 + .5) * iB.x - .12; vW = p; vQ = position; vS = iB.zw; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const MIST_F = /* glsl */`${SURFACE} in vec3 vW; in vec2 vQ; flat in vec2 vS; uniform float uMist; out vec4 o; void main(){ float u = .5 + .5 * vQ.y, n = texture(uNoise, vec2(vW.x + vW.z, vW.y * 2.2) * .030 + vec2(uTime * .007 + vS.y * 5., vS.y)).g * .58 + texture(uNoise, vec2(vW.x - vW.z, vW.y * 2.6) * .078 - vec2(uTime * .012, uTime * .004 + vS.y * 3.)).b * .42, r = smoothstep(1., .25, abs(vQ.x)) * smoothstep(.02, .36, u) * pow(1. - u, 1.4) * 2.3, d = distance(uCam, vW), a = r * smoothstep(.30, .74, n) * vS.x * uMist * smoothstep(2.5, 13., d) * smoothstep(170., 70., d); if (a < .003) discard; vec3 c = vec3(.60, .65, .72) * (irradiance(vec3(0., 1., 0.)) * .9 + uSunCol * .05 * sunShadow(vW, vec3(0., 1., 0.)) + lanternGlow(vW, vec3(0., 1., 0.)) * 1.2); o = vec4(haze(c, vW) * a, a); }`;
soon(CORD_V, CORD_F, BOTH, { late: true }); soon(MIST_V, MIST_F, THIN, { late: true });
/** banks of mist that stand low on the ground and drift. spots: [x, y of the ground, z, half width, height, strength], the farthest first would be right, but they are so thin that nobody sees it */
export class Mist {
  constructor(E, cap = 90) { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); const b = this.b = new THREE.InstancedInterleavedBuffer(new Float32Array(cap * 8), 8); g.setAttribute('iA', new THREE.InterleavedBufferAttribute(b, 4, 0)); g.setAttribute('iB', new THREE.InterleavedBufferAttribute(b, 4, 4)); g.instanceCount = 0; this.g = g; this.cap = cap; this.k = { value: 1 }; this.m = new THREE.Mesh(g, raw(MIST_V, MIST_F, { ...E.U, uMist: this.k }, THIN)); this.m.frustumCulled = false; this.m.renderOrder = 76; this.m.visible = false; E.scene.add(this.m); }
  set(spots) { const L = spots.slice(0, this.cap); L.forEach(([x, y, z, r, high, k], i) => this.b.array.set([x, y, z, r, high, 0, k, h1(z, x, 4)], i * 8)); this.g.instanceCount = L.length; this.b.needsUpdate = true; this.m.visible = L.length > 0; }
}
/** what is only worked while somebody is there */
export class Okumiya {
  constructor(town) {
    const E = this.E = town.E; this.town = town; this.near = false; this.tex = null; const m = this.cord = new THREE.Mesh(cord(), raw(CORD_V, CORD_F, { ...E.U }, BOTH)); m.renderOrder = 30; E.scene.add(m); this.mist = new Mist(E);
    const H = (x, z) => town.works.floor(x, z), L = []; for (let i = 0; i < 86; i++) { const z = -1778 - 128 * h1(i, 1), x = X + 44 * (h1(i, 2) - .5), on = onOku(x, z, -3); if (!on && onOku(x, z, 7)) continue; L.push([x, H(x, z), z, 4.5 + 4 * h1(i, 4), 1.9 + 1.5 * h1(i, 5), (on ? .30 : .46) + .2 * h1(i, 6)]); } this.spots = L; E.hooks.push({ update: () => this.look() });
  }
  /** the lamps of the town are on a map of their own; up here the map is changed for this one */
  light() { const r = OKU.rect, S = 256, px = this.town.glow(r, S, this.h ||= this.town.heights(r, S, 1), 2.6); if (!this.tex) this.tex = dataTex(px, S, S, { mips: false, wrap: THREE.ClampToEdgeWrapping }); else { this.tex.image.data.set(px); this.tex.needsUpdate = true; } if (this.near && !this.town.michi?.on) this.swap(); }
  swap() { const U = this.E.U, r = this.near ? OKU.rect : this.town.gr; U.uGlow.value = this.near ? this.tex : this.town.glowTex; U.uGlowRect.value.set(r.x, r.z, 1 / r.s, 1 / r.s); }
  look() { const p = this.E.cam.position, on = Math.hypot(p.x - X, p.z + 1845) < 260; if (on !== this.near && this.tex) { this.near = on; if (!this.town.michi?.on) this.swap(); this.mist.set(on ? this.spots : []); } }
}
