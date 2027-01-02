// What the lord carries that the town itself must know about: the hawk one flies with over the roofs, and the lamp that lights a road at night.
// The bird is built here feather by feather, and so is the lamp; neither is in the packed models.
import { THREE, raw, soon, BOTH, clamp, lerp, smooth } from './engine.js';
import { SURFACE, WENT } from './glsl.js';
const RAD = Math.PI / 180, turnOf = a => a - 360 * Math.round(a / 360);

// ---------------------------------------------------------------- shapes
/** points with a normal, a colour and what the shader has to know: J = [which part moves it, how far out on the wing its root sits, along, across], F = [its own number, dark bars, what it is made of] */
class Shape {
  P = []; N = []; C = []; J = []; F = []; I = [];
  v(p, n, c, j, f) { const l = Math.hypot(...n) || 1; this.P.push(...p); this.N.push(n[0] / l, n[1] / l, n[2] / l); this.C.push(...c); this.J.push(...j); this.F.push(...f); return this.P.length / 3 - 1; }
  quad(a, b, c, d) { this.I.push(a, b, c, b, d, c); }
  /** a skin over rings round the z axis. R: [z, middle y, half width, half height]; col(angle from the top, z) */
  skin(R, n, col, kind = 0, part = 0, x0 = 0) {
    let q = null; R.forEach(([z, y, rx, ry], i) => { const a = R[Math.max(0, i - 1)], b = R[Math.min(R.length - 1, i + 1)], dz = b[0] - a[0] || 1e-3, r = []; for (let k = 0; k <= n; k++) { const t = k / n * Math.PI * 2, s = Math.sin(t), c = Math.cos(t); r.push(this.v([x0 + s * rx, y + c * ry, z], [s / rx, c / ry, -(s * s * (b[2] - a[2]) / rx + c * c * (b[3] - a[3]) / ry) / dz], col(Math.abs(t > Math.PI ? t - Math.PI * 2 : t), z), [part, 0, z, (t > Math.PI ? t - Math.PI * 2 : t) * (rx + ry) / 2], [0, 0, kind])); } if (q) for (let k = 0; k < n; k++) this.quad(q[k], q[k + 1], r[k], r[k + 1]); q = r; });
  }
  /** One feather. deg: the way it points, from straight back towards the tip of the wing; slim: how much narrower its outer half is; dip: how far its end hangs. side mirrors it */
  feather(part, side, [x, y, z], deg, L, W, { slim = 0, dip = 0, bars = 0, seed = 0, col, y1 = 0 } = {}) {
    const a = deg * RAD, ux = Math.sin(a), uz = -Math.cos(a), px = Math.cos(a), pz = Math.sin(a), T = [0, .12, .26, .40, .52, .66, .80, .90, .965, 1]; let q = null;
    for (const t of T) { const w = W / 2 * (.55 + .45 * smooth(0, .2, t)) * (1 - slim * smooth(.36, .56, t)) * (t < .80 ? 1 : Math.sqrt(Math.max(0, 1 - ((t - .80) / .20) ** 2))), cy = y + y1 * t - dip * t * t, r = [-1, 0, 1].map(s => this.v([side * (x + ux * L * t + px * w * s), cy - w * .16 * Math.abs(s), z + uz * L * t + pz * w * s], [side * (px * s * .26 + ux * dip * .8), 1, pz * s * .26 + uz * dip * .8], col, [part * side || part, part === 2 ? a : x, t, s], [seed, bars, 1])); if (q) { this.quad(q[0], q[1], r[0], r[1]); this.quad(q[1], q[2], r[1], r[2]); } q = r; }
  }
  /** One of the small feathers that lie on the body like tiles: from p, along d, u being up. It rises a little towards its end, over the next */
  tile(p, d, u, L, W, { lift = .004, seed = 0, col } = {}) {
    const a = [u[1] * d[2] - u[2] * d[1], u[2] * d[0] - u[0] * d[2], u[0] * d[1] - u[1] * d[0]]; let q = null;
    for (const t of [0, .3, .55, .75, .9, 1]) { const w = W / 2 * (t < .5 ? .7 + .6 * t : Math.sqrt(Math.max(0, 1 - ((t - .5) / .5) ** 2))), r = [-1, 0, 1].map(s => this.v([0, 1, 2].map(i => p[i] + d[i] * L * t + a[i] * w * s + u[i] * (.0012 + lift * t - w * .22 * Math.abs(s))), [0, 1, 2].map(i => u[i] + a[i] * s * .45 - d[i] * .06), col, [0, 0, t, s], [seed, 0, 4])); if (q) { this.quad(q[0], q[1], r[0], r[1]); this.quad(q[1], q[2], r[1], r[2]); } q = r; }
  }
  mesh(U, o = {}) {
    const g = new THREE.BufferGeometry(), put = (n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), k)); put('position', this.P, 3); put('aN', this.N, 3); put('aC', this.C, 3); put('aJ', this.J, 4); put('aF', this.F, 3); g.setIndex(this.I);
    const m = new THREE.Mesh(g, raw(VERT, FRAG, U, { side: THREE.DoubleSide, ...o })); m.frustumCulled = false; m.renderOrder = 30; return m;
  }
}
/** a hawk with its wings spread: beak towards +z, metres, a little over one from tip to tip */
export function hawk() {
  const S = new Shape(), back = [.034, .027, .023], dark = [.017, .015, .015], pale = [.46, .41, .34], quill = [.056, .044, .036], cover = [.036, .029, .025], mixc = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const trunk = [[-.215, .004, .015, .008], [-.185, .003, .025, .015], [-.14, 0, .035, .025], [-.09, -.003, .046, .037], [-.04, -.005, .054, .047], [.01, -.005, .060, .054], [.055, -.003, .061, .056], [.095, .001, .055, .052], [.13, .007, .045, .045], [.155, .012, .040, .041], [.178, .016, .039, .041], [.20, .018, .040, .041], [.22, .018, .037, .038], [.236, .016, .030, .031], [.249, .013, .020, .022]]; S.skin(trunk, 20, (t, z) => z > .150 && z < .236 && t > .86 && t < 1.32 ? [.60, .55, .46] : z > .16 ? mixc(dark, pale, smooth(1.55, 1.95, t)) : mixc(back, pale, smooth(1.45, 1.85, t)), 3);
  S.skin([[.243, .013, .016, .017], [.256, .011, .0125, .0135], [.268, .006, .0085, .0105], [.277, -.002, .0050, .0075], [.281, -.012, .0020, .0036]], 10, (t, z) => z < .254 ? [.55, .37, .05] : [.045, .046, .052], 0); for (const s of [-1, 1]) S.skin([[.207, .024, .001, .001], [.210, .024, .0075, .0075], [.216, .024, .0090, .0090], [.222, .024, .0075, .0075], [.225, .024, .001, .001]], 8, () => [.42, .15, .01], 0, 0, s * .0335);
  const at = (z, t) => { let i = 1; while (i < trunk.length - 1 && trunk[i][0] < z) i++; const a = trunk[i - 1], b = trunk[i], k = clamp((z - a[0]) / (b[0] - a[0]), 0, 1), y = lerp(a[1], b[1], k), rx = lerp(a[2], b[2], k), ry = lerp(a[3], b[3], k), s = Math.sin(t), c = Math.cos(t), dz = b[0] - a[0], d = [-(b[2] - a[2]) / dz * s, -((b[1] - a[1]) + (b[3] - a[3]) * c) / dz, -1], l = Math.hypot(...d), u = [s / rx, c / ry, 0], m = Math.hypot(...u); return { p: [s * rx, y + c * ry, z], d: d.map(v => v / l), u: u.map(v => v / m) }; };
  for (let r = 0, z = .205; z > -.165; r++) { const k = smooth(.16, .02, z), L = lerp(.026, .062, k), W = lerp(.017, .036, k), n = Math.round(lerp(9, 7, k)), wide = lerp(1.05, 1.42, smooth(.16, .10, z)); for (let i = 0; i < n; i++) { const t = ((i + (r % 2 ? .5 : 0)) / (n - .5) * 2 - 1) * wide, q = at(z, t); S.tile(q.p, q.d, q.u, L, W, { seed: r * 9 + i, col: mixc(z > .14 ? dark : back, cover, .5 + .5 * Math.sin(r * 5.3 + i * 2.9)), lift: lerp(.0025, .006, k) }); } z -= L * .44; }
  /* the shoulder feathers, long and loose, over the place where the wing leaves the body */ for (const s of [-1, 1]) for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const z = .118 - i * .026 - j * .008, q = at(z, s * (.80 + j * .26)), o = .10 + j * .14, l = Math.hypot(1, o); S.tile(q.p, [s * o / l, q.d[1] * .5, -1 / l], q.u.map((v, k) => k === 1 ? Math.max(v, .8) : v * .5), .068 + .010 * j, .034, { seed: 200 + i * 7 + j * 31, col: mixc(cover, quill, .25 + .2 * j), lift: .007 }); }
  for (const s of [-1, 1]) {
    const X = [.026, .062, .105, .155, .205, .252, .292, .330, .368, .398], A = [.090, .104, .108, .111, .121, .138, .142, .131, .112, .096], B = [.012, .020, .030, .042, .057, .074, .084, .084, .082, .086], H = [.034, .030, .026, .022, .019, .017, .014, .011, .008, .003], n = 14; let q = null;
    X.forEach((x, i) => { const m = (A[i] + B[i]) / 2, h = (A[i] - B[i]) / 2, r = []; for (let k = 0; k <= n; k++) { const t = k / n * Math.PI * 2, c = Math.cos(t), y = Math.sin(t), f = y > 0 ? 1 : .55; r.push(S.v([s * x, .014 + y * H[i] * f * (.62 + .38 * c), m + c * h], [s * .04, y / (H[i] * f), c / h], y > -.05 ? cover : pale, [s, x, m + c * h, x], [i, 0, 3])); } if (q) for (let k = 0; k < n; k++) S.quad(q[k], q[k + 1], r[k], r[k + 1]); q = r; });
    for (let i = 0; i < 12; i++) { const k = i / 11; S.feather(1, s, [lerp(.050, .280, k), .008 + .0009 * i, lerp(.030, .082, k)], lerp(-3, 12, k), .178 + .022 * Math.sin(k * 2.6), .052, { bars: 4.2, seed: i, col: quill, dip: .010 }); }
    [.206, .226, .246, .264, .280, .292, .294, .280, .254, .212].forEach((L, i) => { const k = i / 9; S.feather(1, s, [lerp(.288, .388, k), .019 - .0010 * i, lerp(.084, .088, k)], lerp(15, 76, k ** .94), L, .040, { slim: i > 3 ? .46 : .10, bars: 5.2, seed: 20 + i, col: mixc(quill, dark, .30 + .30 * k), dip: .004, y1: .026 * k }); });
    for (let i = 0; i < 15; i++) { const k = i / 14; S.feather(1, s, [lerp(.046, .286, k), .0245 + .0004 * i, lerp(.058, .108, k)], lerp(-3, 12, k), .082, .031, { seed: 40 + i, bars: 1.4, col: cover, dip: .006 }); }
    for (let i = 0; i < 9; i++) { const k = i / 8; S.feather(1, s, [lerp(.292, .388, k), .0285 - .0012 * i, lerp(.110, .096, k)], lerp(15, 74, k), .094 - .018 * k, .027, { seed: 60 + i, bars: 1.2, col: mixc(cover, dark, .35), dip: .003, y1: .008 * k }); }
    for (let i = 0; i < 17; i++) { const k = i / 16; S.feather(1, s, [lerp(.042, .310, k), .0305 - .010 * k * k, lerp(.082, .122, k)], lerp(-3, 15, k), .050, .026, { seed: 80 + i, col: mixc(cover, back, .6), dip: .004 }); }
  }
  for (let i = 0; i < 12; i++) { const k = i / 11 * 2 - 1; S.feather(2, 1, [k * .020, .0085 - .0065 * Math.abs(k), -.172], k * 15, .236 - .014 * k * k, .038, { bars: 4.1, seed: 100 + i, col: mixc(quill, [.092, .070, .052], .5), dip: .006 }); }
  /* the bell on the tail that tells the hawker where the bird sits, its red cord, and the straps on the drawn-up feet */ S.skin([[-.196, .0215, .001, .001], [-.193, .0215, .0070, .0070], [-.186, .0215, .0098, .0098], [-.179, .0215, .0070, .0070], [-.176, .0215, .001, .001]], 10, () => [.72, .47, .14], 5, 2);
  for (const s of [-1, 1]) { const a = [[0, .0135, -.182], [s * .012, .0125, -.206], [s * .017, .0115, -.232]].map(([x, y, z]) => [-1, 1].map(e => S.v([x + e * .0028, y, z], [0, 1, 0], [.36, .022, .016], [2, 0, 0, 0], [0, 0, 0]))); for (let i = 1; i < 3; i++) S.quad(a[i - 1][0], a[i - 1][1], a[i][0], a[i][1]); S.skin([[-.165, -.030, .006, .005], [-.150, -.036, .0125, .010], [-.120, -.043, .011, .010], [-.080, -.047, .012, .012], [-.050, -.043, .010, .010]], 8, () => [.50, .33, .055], 0, 0, s * .024); }
  return S;
}
/** a lamp shaped like a pail, laid on its side: the mouth towards +z, a candle on a gimbal inside */
function lamp() {
  const S = new Shape(), tin = [.115, .062, .032], band = [.034, .030, .030], tone = (t, z) => z < -.088 || Math.abs(z + .01) < .010 || z > .094 ? band : tin; S.skin([[-.116, 0, .001, .001], [-.115, 0, .056, .056], [-.108, 0, .062, .062], [-.092, 0, .064, .064], [-.088, 0, .0635, .0635], [-.021, 0, .072, .072], [-.019, 0, .0745, .0745], [-.001, 0, .0765, .0765], [.001, 0, .074, .074], [.092, 0, .085, .085], [.095, 0, .088, .088], [.106, 0, .089, .089], [.108, 0, .085, .085]], 22, tone, 5);
  S.skin([[.108, 0, .085, .085], [.04, 0, .076, .076], [-.05, 0, .062, .062], [-.055, 0, .001, .001]], 22, (t, z) => [1, .50 + .10 * smooth(.1, -.05, z), .17].map(v => v * lerp(.20, .62, smooth(.108, -.04, z))), 6); S.skin([[-.03, .004, .001, .001], [-.018, .006, .011, .020], [0, .008, .013, .026], [.018, .006, .011, .020], [.03, .004, .001, .001]], 10, () => [1.5, 1.02, .50], 6);
  let q = null; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI, z = -.01 + Math.cos(a) * .062, y = .070 + Math.sin(a) * .052, r = [[-.006, -.004], [.006, -.004], [.006, .004], [-.006, .004], [-.006, -.004]].map(([x, d]) => S.v([x, y + Math.sin(a) * d, z + Math.cos(a) * d], [x, Math.sin(a) * d, Math.cos(a) * d], band, [0, 0, 0, 0], [0, 0, 5])); if (q) for (let k = 0; k < 4; k++) S.quad(q[k], q[k + 1], r[k], r[k + 1]); q = r; }
  return S;
}

// ---------------------------------------------------------------- shaders
const VERT = /* glsl */`precision highp float; in vec3 position, aN, aC, aF; in vec4 aJ; uniform mat4 projectionMatrix, viewMatrix, uPrevVP, uM, uM0; uniform vec4 uStep, uA, uA0; out vec3 vW, vN, vC, vF; out vec4 vJ; out vec2 vMove;
vec2 spin(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(p.x * c - p.y * s, p.x * s + p.y * c); }
/* A: how high the wing is raised at the shoulder, how much further at the wrist, how far it is folded, how wide the tail is spread */ vec3 pose(vec3 p, inout vec3 n, vec4 A){
  if (abs(abs(aJ.x) - 1.) < .1) { float g = sign(aJ.x), hand = smoothstep(.20, .31, aJ.y); p.x *= g; n.x *= g; vec2 w = vec2(.290, .110), s = vec2(.045, .060); float f = -A.z * 1.15 * hand; p.xz = w + spin(p.xz - w, f); n.xz = spin(n.xz, f); f = A.z * .16; p.xz = s + spin(p.xz - s, f); n.xz = spin(n.xz, f);
    float b = A.y * hand; w = vec2(.290, .016); p.xy = w + spin(p.xy - w, b); n.xy = spin(n.xy, b); s = vec2(.045, .014); p.xy = s + spin(p.xy - s, A.x); n.xy = spin(n.xy, A.x); p.x *= g; n.x *= g; }
  else if (abs(aJ.x - 2.) < .1 && aF.z < 1.5) { vec2 r = vec2(0., -.168); float a = aJ.y * (A.w - 1.); p.xz = r + spin(p.xz - r, a); }
  return p; }
void main(){ vec3 n = aN, m = aN, w = (uM * vec4(pose(position, n, uA), 1.)).xyz, w0 = (uM0 * vec4(pose(position, m, uA0), 1.)).xyz; vW = w; vN = mat3(uM) * n; vC = aC; vJ = aJ; vF = aF; vec4 q1 = uPrevVP * vec4(w, 1.), q0 = uPrevVP * vec4(w0, 1.); vMove = min(q0.w, q1.w) > .05 ? (q1.xy / q1.w - q0.xy / q0.w) * uStep.yz : vec2(0.); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
const FRAG = /* glsl */`#define SHEEN .30
${SURFACE} ${WENT} in vec3 vW, vN, vC, vF; in vec4 vJ; in vec2 vMove; uniform float uWith; out vec4 o;
void main(){
  vec3 V = normalize(uCam - vW), n = normalize(vN), c = vC; bool under = dot(n, V) < 0.; if (under) n = -n; float rough = .74, metal = 0., ao = 1., tr = 0.; int k = int(vF.z + .5); float seen = uWith > .5 ? -1.75 : -went(vMove);   /* -1.75: it goes along with the view, and stands where it stood in the last picture (TAA_F in engine.js) */
  if (k == 6) { o = vec4(vC * uLit.x * 2.1, seen); return; }
  if (k == 4) under = false; if (k == 1 || k == 4) { float t = vJ.z, u = vJ.w, s = vF.x, e = fwidth(t) * vF.y + .02, b = abs(fract(t * vF.y + .11 * sin(s * 2.4) + .07 * abs(u)) - .5), bar = vF.y > .5 ? smoothstep(.31 + e, .31 - e, b) * smoothstep(.02, .20, t) : 0., rim = smoothstep(.62, 1., abs(u)) * (1. - smoothstep(.10, .5, fwidth(u))), q = t * 210. - abs(u) * 26., barb = sin(q) * smoothstep(1.6, .4, fwidth(q));
    c *= mix(.80, 1.22, hash11(s * 17.31)); if (under) c = mix(vec3(.50, .45, .37), vec3(.40, .33, .25), .5 + .5 * sin(s)); c = mix(c, c * .40, bar * .82); if (!under) c = mix(c, vec3(.112, .086, .064), rim * .40 + .55 * smoothstep(.93, 1., t)); c *= 1. + .13 * barb; c = mix(c, c * (under ? 1.35 : .50), smoothstep(.13, .05, abs(u)) * (1. - smoothstep(.10, .5, fwidth(u))) * .75); ao = mix(k == 4 ? .34 : .46, 1., smoothstep(.0, k == 4 ? .62 : .42, t)); tr = under ? .22 : .05; n = normalize(n + .10 * u * normalize(dFdx(vW) * dFdx(u) + dFdy(vW) * dFdy(u) + 1e-9)); }
  else if (k == 3) { vec2 q = vJ.zw / vec2(.0150, .0125); q.y += .5 * mod(floor(q.x), 2.); vec2 a = fract(q) - vec2(1., .5); float e = max(fwidth(q.x), fwidth(q.y)), r = length(a * vec2(.94, 1.1)), f = 1. - smoothstep(.25, .8, e), rim = smoothstep(.62, .92, r) * f; c *= mix(1., mix(.86, 1.16, hash12(floor(q))), f); if (vC.g > .30) { float b = vJ.z / .0165, w = fwidth(b); c = mix(c, vec3(.13, .088, .055), smoothstep(.62, .80, abs(fract(b) - .5) * 2.) * .62 * smoothstep(.9, .3, w)); } else c = mix(c * mix(1., .74, smoothstep(.1, .5, r) * f), c * 1.7 + .010, rim * .40); }
  else if (k == 5) { metal = .72; rough = vC.r > .5 ? .26 : .50; }
  o = vec4(haze(shade(c, rough, metal, ao, n, V, vW, tr), vW), seen); }`;

soon(VERT, FRAG, BOTH, { late: true });

// ---------------------------------------------------------------- the hawk
const CRUISE = 23, STOOP = 42, CLEAR = 7, TOP = 430, EDGE = [-1500, 1500, -1250, 1650];
export class Hawk {
  constructor(w) { this.w = w; this.on = false; this.x = this.y = this.z = this.yaw = 0; this.far = 2.9; }
  /** the bird is put together, and its colours are made ready, before anybody waits for it */
  ready() { if (this.mesh) return; const E = this.w.E, M4 = THREE.Matrix4; this.U = { uM: { value: new M4() }, uM0: { value: new M4() }, uA: { value: new THREE.Vector4() }, uA0: { value: new THREE.Vector4() }, uWith: { value: 1 } }; this.mesh = hawk().mesh({ ...E.U, ...this.U }); this.mesh.visible = false; E.scene.add(this.mesh); this.mesh.visible = true; E.R.compile(this.mesh, E.cam, E.scene); this.mesh.visible = false; this.turned = new THREE.Euler(0, 0, 0, 'YXZ'); this.D = new THREE.Vector3(); }
  /** off it goes: from the arm of somebody who stands at [x, y, z] and looks towards yaw, or from where the view is now */
  fly(from) {
    const w = this.w, c = w.E.cam; this.ready(); w.unguest(); w.fly?.done?.(); w.fly = w.track = w.want = null; w.drift = 0; let x, y, z, yaw; if (from) { [x, y, z, yaw] = from; y += 1.75; } else { w.blend(1.8); yaw = turnOf(w.c.yaw); c.getWorldDirection(this.D); x = c.position.x + this.D.x * 4; y = c.position.y - 1; z = c.position.z + this.D.z * 4; }
    Object.assign(this, { on: true, x, y, z, yaw, gy: yaw, pitch: from ? 58 : -4, gp: from ? 6 : clamp(-(y - 90) * .12, -22, 0), hold: from ? 0 : 3, bank: 0, om: 0, v: from ? 6 : CRUISE, t: 0, rise: Boolean(from), cy: yaw, cp: from ? -4 : -10, ph: 0, beat: 1, fold: 0, att: from ? 50 : 0, goal: null, fresh: true, flaps: 0 }); this.mesh.visible = true; w.keys.clear(); w.poke(2);
  }
  end() { if (!this.on) return; this.on = false; this.mesh.visible = false; this.w.emit('perch'); this.w.poke(1); }
  /** the ground it would come down to: a point a little ahead, and the way it looks */
  land() { const a = this.yaw * RAD; return [this.x - Math.sin(a) * 6, this.z - Math.cos(a) * 6, turnOf(this.yaw)]; }
  look(dx, dy) { this.gy += dx * .19; this.gp = clamp(this.gp + dy * .17, -40, 32); this.hold = 1.6; this.goal = null; this.w.poke(1); }
  /** make for what is under a point of the screen */
  toward(px, py) { const p = this.w.ground(px, py); if (p) this.goal = { x: p.x, z: p.z }; }
  zoom(k) { this.far = clamp(this.far * k, 2.1, 7.5); this.w.poke(1); }
  roof(x, z) { const T = this.w.town; return Math.max(0, T.works.floor(x, z), T.roof(x, z), T.roof(x - 3, z), T.roof(x + 3, z), T.roof(x, z - 3), T.roof(x, z + 3)); }
  step(dt) {
    const w = this.w, K = w.keys, has = (a, b) => K.has(a) || K.has(b), turn = (has('a', 'arrowleft') || w.spin < 0 ? 1 : 0) - (has('d', 'arrowright') || w.spin > 0 ? 1 : 0), nose = (has('s', 'arrowdown') ? 1 : 0) - (has('w', 'arrowup') ? 1 : 0), quick = K.has('shift'); this.t += dt; w.poke(.4);
    if (turn) { this.gy += turn * 80 * dt; this.goal = null; } if (nose) { this.gp = clamp(this.gp + nose * 62 * dt, -40, 32); this.goal = null; this.hold = .35; } else if (this.hold > 0) this.hold -= dt; else this.gp *= Math.exp(-dt * .9);
    const out = this.x < EDGE[0] || this.x > EDGE[1] || this.z < EDGE[2] || this.z > EDGE[3], G = out ? { x: 20, z: 300 } : this.goal; if (G) { const a = Math.atan2(this.x - G.x, this.z - G.z) / RAD; this.gy += turnOf(a - this.gy) * (1 - Math.exp(-dt * 2.2)); if (!out && Math.hypot(this.x - G.x, this.z - G.z) < 26) this.goal = null; }
    this.gy = this.yaw + clamp(this.gy - this.yaw, -160, 160); this.om += (clamp((this.gy - this.yaw) * 2.3, -96, 96) - this.om) * (1 - Math.exp(-dt * 4.6)); this.yaw += this.om * dt; this.bank += (clamp(this.om * .66, -58, 58) - this.bank) * (1 - Math.exp(-dt * 5));
    const up0 = this.rise ? smooth(0, 2.3, this.t) : 1; this.pitch += ((this.rise ? lerp(58, this.gp, up0) : this.gp) - this.pitch) * (1 - Math.exp(-dt * 2.8)); const s = Math.sin(this.pitch * RAD), top = (quick ? STOOP : CRUISE) * (1 - .45 * s) * lerp(.34, 1, up0); this.v += (top - this.v) * (1 - Math.exp(-dt * (this.rise ? 2.2 : 1))); if (up0 === 1) this.rise = false;
    const a = this.yaw * RAD, fx = -Math.sin(a), fz = -Math.cos(a), flat = this.v * Math.cos(this.pitch * RAD), y0 = this.y; this.x += fx * flat * dt; this.z += fz * flat * dt; this.y += s * this.v * dt;
    let need = -99; for (const d of [0, 8, 18, 30, 45, 64]) need = Math.max(need, this.roof(this.x + fx * d, this.z + fz * d) + CLEAR * lerp(.25, 1, up0) - d * .64); if (this.y < need) { this.y += (need - this.y) * (1 - Math.exp(-dt * lerp(1.5, 3.4, up0))); this.gp = Math.max(this.gp, -6); } if (!this.rise) this.y = Math.max(this.y, this.roof(this.x, this.z) + 2.4); if (this.y > TOP) { this.y = TOP; this.gp = Math.min(this.gp, 0); }
    const climb = dt > 0 ? (this.y - y0) / dt : 0, rest = smooth(.80, .97, Math.sin(this.t * 1.02 + 1.2)), work = clamp(Math.max(climb / 5.5, (top - this.v) / 9, rest * .8, this.rise ? 1 : 0), 0, 1), was = Math.floor(this.ph / 6.2832); this.beat += (work - this.beat) * (1 - Math.exp(-dt * 3.4)); this.ph += dt * 6.2832 * lerp(2.6, 4.1, this.beat) * (this.beat > .06 ? 1 : 0); if (this.beat > .2 && Math.floor(this.ph / 6.2832) !== was) this.flaps++; this.fold += (clamp(Math.max(-climb / 26, 0) + (quick ? .34 : 0), 0, .92) * (1 - this.beat) - this.fold) * (1 - Math.exp(-dt * 3)); this.att += (clamp(Math.atan2(climb, Math.max(flat, 4)) / RAD, -44, 56) - this.att) * (1 - Math.exp(-dt * 5));
    this.draw(); this.shoot(dt);
  }
  draw() {
    const { U, ph, beat: B, turned: R } = this, q = 1 - B, up = Math.max(0, Math.cos(ph)); U.uM0.value.copy(U.uM.value); U.uA0.value.copy(U.uA.value); R.set(-this.att * RAD, this.yaw * RAD + Math.PI, -this.bank * RAD); U.uM.value.makeRotationFromEuler(R).setPosition(this.x, this.y, this.z);
    U.uA.value.set(q * (.10 + .02 * Math.sin(this.t * 1.7)) + B * (.62 * Math.sin(ph) + .10), q * -.03 + B * (.44 * Math.sin(ph - 1.15) - .10), this.fold + B * .34 * up, 1 + .55 * Math.abs(this.bank) / 50 + .75 * (this.rise ? 1 : 0) - .42 * this.fold); if (this.fresh) { this.fresh = false; U.uM0.value.copy(U.uM.value); U.uA0.value.copy(U.uA.value); }
  }
  /** the eye follows behind the bird and a little above, and leans into its turns */
  shoot(dt) {
    const w = this.w, cam = w.E.cam, e = 1 - Math.exp(-dt * 3.6); this.cy += (this.yaw - this.cy) * e; this.cp += (clamp(-8.5 + this.att * .62, -46, 30) - this.cp) * (1 - Math.exp(-dt * 2.6)); const a = this.cy * RAD, p = this.cp * RAD, D = this.D.set(-Math.sin(a) * Math.cos(p), Math.sin(p), -Math.cos(a) * Math.cos(p)), ux = Math.sin(a) * D.y, uy = -Math.sin(a) * D.x - Math.cos(a) * D.z, uz = Math.cos(a) * D.y, F = this.far, h = F * .235;
    cam.position.set(this.x - D.x * F + ux * h, Math.max(this.y - D.y * F + uy * h, this.roof(this.x - D.x * F, this.z - D.z * F) + 1.2), this.z - D.z * F + uz * h); const L = clamp((cam.position.y - Math.max(0, w.town.works.floor(this.x, this.z))) / Math.max(.15, -D.y), 60, 460); w.T.copy(cam.position).addScaledVector(D, L); cam.lookAt(w.T); cam.rotateZ(this.bank * RAD * .30); const fov = 50 + 12 * smooth(26, 44, this.v); if (cam.fov !== fov) cam.fov = fov;
    w.up = 0; Object.assign(w.c, { x: w.T.x, z: w.T.z, y0: undefined, yaw: this.cy, pitch: clamp(-this.cp, 2.5, 80), dist: L, lift: 2 }); Object.assign(w.g, w.c);
  }
}

// ---------------------------------------------------------------- the lamp
/** At the hip of whoever walks at night. Its light goes where he looks (gando in glsl.js), and it burns only after sunset and under the open sky */
export class Lamp {
  constructor(w) { this.w = w; this.on = this.full = false; this.k = 0; this.dim = null; }
  /** the flame shrinks for s seconds, and comes back */
  shrink(s) { this.dim = { t: 0, s }; }
  ready() {
    if (this.mesh) return; const E = this.w.E, M4 = THREE.Matrix4; this.U = { uM: { value: new M4() }, uM0: { value: new M4() }, uA: { value: new THREE.Vector4() }, uA0: { value: new THREE.Vector4() }, uWith: { value: 0 } }; this.mesh = lamp().mesh({ ...E.U, ...this.U }); this.turned = new THREE.Euler(0, 0, 0, 'YXZ'); this.D = new THREE.Vector3(); this.mesh.visible = false; E.scene.add(this.mesh);
  }
  step(dt) {
    const w = this.w, s = w.walk, U = w.E.U, lit = this.on && s && !w.inner && !s.glass ? Math.max(smooth(.30, .62, w.E.night), this.full ? 1 : 0) /* lit at a fire, it burns before it is quite dark */ : 0; if (lit) this.ready(); this.k += (lit - this.k) * (1 - Math.exp(-dt * 4)); if (this.k < .004 || !s) { this.k = Math.min(this.k, .004); U.uGan.value.w = 0; if (this.mesh) this.mesh.visible = false; return; }
    if (this.dim && (this.dim.t += dt) >= this.dim.s) this.dim = null; const low = this.dim ? smooth(0, .16, this.dim.t / this.dim.s) * (1 - smooth(.66, 1, this.dim.t / this.dim.s)) : 0;
    const me = s.me, a = me.yaw, z = me.s || 1, up = s.horse ? 1.95 : .98 * z, t = w.E.time, k = this.k * (1 - low * (.84 + .07 * Math.sin(t * 19) * Math.sin(t * 7.3))) * (1 + .045 * Math.sin(t * 11.3) * Math.sin(t * 6.1) + .02 * Math.sin(t * 23)), p = clamp(s.pitch * .75 - 4, -30, 24) * RAD, y = (s.yaw + 180) * RAD, D = this.D.set(Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)), X = me.x - Math.cos(a) * .27 * z + Math.sin(a) * .12, Z = me.z + Math.sin(a) * .27 * z + Math.cos(a) * .12, Y = me.y + up;
    if (!s.horse && Math.hypot(...s.v) < .2) { const o = turnOf((y - a) / RAD) * RAD; if (Math.abs(o) > (this.turn ? .06 : .55)) { this.turn = true; me.yaw += o * (1 - Math.exp(-dt * 6)); me.st += dt * 1.7; me.go = Math.max(me.go, .45); } else this.turn = false; } /* who stands still turns with the light once it points well past the shoulder */
    this.U.uM0.value.copy(this.U.uM.value); this.U.uM.value.makeRotationFromEuler(this.turned.set(-p, y, .03 * Math.sin(t * 5.2) * Math.min(1, me.go || 0))).setPosition(X, Y, Z); if (!this.mesh.visible) this.U.uM0.value.copy(this.U.uM.value); this.mesh.visible = !me.hide; U.uGan.value.set(X + D.x * .1, Y + D.y * .1, Z + D.z * .1, k); U.uGanD.value.set(D.x, D.y, D.z, .82); w.poke(.3);
  }
}
