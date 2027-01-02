// Rice in rows around whoever walks past the fields: seedlings in spring water, a green sea in summer, ears in autumn, stubble till the snow.
import { THREE, raw, soon, BOTH, clamp } from './engine.js';
import { HEIGHT, PADDY, RIPE, wander } from './ground.js';
import { NOISE, SURFACE, WENT } from './glsl.js';
const ROW = .36, RINGS = [[ROW * 12, 13, 12, 20], [ROW * 24, 36, 24, 24], [ROW * 48, 96, 24, 18]];   // the side of a tile, how far off it is used (metres), rows in it, plants to a row
/** by the season's step: how tall it stands, which card of the leaf sheet it wears, how bright that card is by itself, how much of the card's own colour shows */
export const GROWN = [[.17, 0, .159, 0], [.27, 0, .159, 0], [.42, 1, .084, 0], [.62, 1, .084, 0], [.82, 1, .084, 0], [.90, 1, .084, 0], [.92, 2, .128, .45], [.90, 2, .128, .70], [.13, 1, .084, 0], [.11, 1, .084, 0], [0, 1, .084, 0], [.10, 1, .084, 0]];
const VS = /* glsl */`precision highp float; precision highp sampler2D; ${NOISE} ${HEIGHT}
in vec4 aB, iT, iJ; in vec3 aC; uniform sampler2D uSplat, uBio, uNoise; uniform vec4 uRice, uWind, uStep; uniform vec3 uFieldA, uFieldB, uGrassTint, uCam; uniform float uTime, uFar, uUp; uniform vec3 uSize; uniform mat4 projectionMatrix, viewMatrix; out vec3 vW, vN, vA; out vec2 vUv, vMove; out vec3 vC; ${PADDY} ${RIPE}
vec2 gust(vec2 p, float t){ return uWind.xy * uWind.z * (.5 + .5 * sin(t * 1.5 + p.x * .22 + p.y * .17)) * .30 + .06 * vec2(sin(t * 2.6 + p.x * 2.), cos(t * 2.3 + p.y * 2.)); }
void main(){
  /* where a plant of the tile stands: the tile knows its middle and how the rows bend there, and one step more puts the plant on its row */ vec2 p = iT.zw + mat2(iJ) * aB.xy, w0 = wander(p); p += mat2(iJ) * (iT.xy + aB.xy - vec2(w0.x * .966 + w0.y * .259, w0.y * .966 - w0.x * .259)); vec2 mid; vec4 c = fieldCell(p, mid); float other = step(.86, c.y), d = distance(uCam.xz, p), n3 = texture(uNoise, p * .11).b;   // some lots are sown with barley
  float k = tilled(mid) * step(texture(uSplat, (p + vec2(1024., 2024.)) / vec2(2048., 3072.)).b, .3) * step(1.6 + aC.z * .2, c.x) * (1. - fallow(c.y)), hgt = mix(uRice.x, uRice.x > 0. ? .30 : 0., other) * mix(.84, 1.14, aC.y) * mix(.90, 1.10, n3) * mix(.86, 1.12, ripe(p, mid, c.y)) * step(.5, k) * uUp * smoothstep(uFar, uFar * .72, d);
  float t = aB.z, w = max(hgt * uSize.x, uSize.y) * mix(.85, 1.15, aC.z), an = uSize.z > .5 ? atan(uCam.z - p.y, uCam.x - p.x) + 1.5708 + (aC.x - .5) * 1.1 : aC.x * 6.2832; vec2 D = vec2(cos(an), sin(an)), g = gust(p, uTime), g0 = gust(p, uTime - uStep.x); float b = hgt * t * t;
  vec3 wp = vec3(p.x, hAt(p) - .015 + hgt * t, p.y); wp.xz += D * aB.w * w * .5 + g * b; vW = wp; vN = normalize(vec3(-D.y * .35, 1., D.x * .35)); vUv = vec2(mix(uRice.y, 1., other) * .125 + (aB.w * .47 + .5) * .125, .748 - t * .246);
  float age = ripe(p, mid, c.y); vA = mix(mix(uFieldA, uFieldB, age) * mix(1.15, .80, smoothstep(.3, .7, uRice.x)), barley(age) * 1.3, other) * mix(.82, 1.18, n3) * mix(.80, 1.20, aC.y); vC = vec3(mix(uRice.z, .084, other), mix(uRice.w, 0., other), t);
  mat4 M = projectionMatrix * viewMatrix; vec4 P = M * vec4(wp, 1.), Q = M * vec4(wp + vec3(g0.x - g.x, 0., g0.y - g.y) * b, 1.); vMove = Q.w > .05 ? (P.xy / P.w - Q.xy / Q.w) * uStep.yz : vec2(0.); gl_Position = hgt < .02 ? vec4(2., 2., 2., 1.) : P; }`;
const FS = /* glsl */`${SURFACE} in vec3 vW, vN, vA, vC; in vec2 vUv, vMove; out vec4 o; uniform sampler2DArray uTexA; uniform float uLeaf; ${WENT}
void main(){ vec4 a = texture(uTexA, vec3(vUv, uLeaf), -.9); float m = max(0., log2(max(length(dFdx(vUv)), length(dFdy(vUv))) * 512.)); if (clamp((a.a * (1. + m * .30) - .42) / max(fwidth(a.a), .02) + .5, 0., 1.) < ign(gl_FragCoord.xy + uFr * 5.588238) * .92 + .04) discard;
  vec3 V = normalize(uCam - vW), n = normalize(vN), c = mix(vA * min(dot(a.rgb, vec3(.3, .55, .15)) / vC.x, 2.2), a.rgb * .82, vC.y) * mix(.62, 1.22, vC.z); o = vec4(haze(shade(c, .66, 0., mix(.42, 1., vC.z), n, V, vW, .6), vW), went(vMove)); }`;
soon(VS, FS, BOTH, { apart: true, late: true });
export class Rice {
  constructor(E, G, lib) {
    this.E = E; this.G = G; this.at = new Map(); this.up = { value: 0 }; this.fr = new THREE.Frustum(); this.ball = new THREE.Sphere(); this.M = new THREE.Matrix4(); const leaf = { value: lib.man.layers.indexOf('ha') };
    this.rings = RINGS.map(([S, far, rows, n], i) => this.field(S, rows, n, i, { ...G.U, uTexA: lib.uniforms.uTexA, uLeaf: leaf, uUp: this.up, uFar: { value: RINGS[2][1] }, uSize: { value: new THREE.Vector3(...[[.46, .09, 0], [.62, .15, 1], [1.25, .9, 1]][i]) } })); E.hooks.push(this);
  }
  field(S, rows, n, ring, U) {
    let s = 11 + ring; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, B = [], C = [], I = []; let v = 0;
    for (let i = 0; i < rows; i++) for (let j = 0; j < n; j++) { const x = (i + .5 - rows / 2) * S / rows + (r() - .5) * .05, z = (j + .5 - n / 2) * S / n + (r() - .5) * .08, k = r(), e = r(), an = r(); for (let q = 0; q < (ring ? 1 : 2); q++) { for (const [t, w] of [[0, -1], [0, 1], [1, 1], [1, -1]]) { B.push(x, z, t, w); C.push((an + q * .27) % 1, k, e); } I.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; } }
    const g = new THREE.InstancedBufferGeometry(), it = new THREE.InstancedBufferAttribute(new Float32Array(4 * 160), 4), ij = new THREE.InstancedBufferAttribute(new Float32Array(4 * 160), 4); it.setUsage(THREE.DynamicDrawUsage); ij.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aB', new THREE.BufferAttribute(new Float32Array(B), 4)); g.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(C), 3)); g.setAttribute('iT', it); g.setAttribute('iJ', ij); g.setIndex(I); g.instanceCount = 0;
    const m = new THREE.Mesh(g, raw(VS, FS, U, BOTH)); m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; m.renderOrder = 15; this.E.scene.add(m); return { g, it, ij, m, n: 0 };
  }
  /** where the middle of a tile lies on the land, and which way a step along the rows and a step across them lead from there */
  place(u, v) {
    const key = (Math.round(u / (ROW * 6)) + 4096) * 8192 + Math.round(v / (ROW * 6)) + 4096; let P = this.at.get(key); if (P) return P; const row = (x, z) => { const [a, b] = wander(x, z); return [a * .966 + b * .259, b * .966 - a * .259]; };
    const k = 1 / (.966 ** 2 + .259 ** 2), a = (u * .966 - v * .259) * k, b = (u * .259 + v * .966) * k; let x = a, z = b; for (let i = 0; i < 10; i++) { const [p, q] = wander(x, z); x += a - p; z += b - q; }
    const [u0, v0] = row(x, z), [u1, v1] = row(x + .5, z), [u2, v2] = row(x, z + .5), A = (u1 - u0) * 2, B = (u2 - u0) * 2, C = (v1 - v0) * 2, D = (v2 - v0) * 2, t = 1 / (A * D - B * C); if (this.at.size > 6000) this.at.clear(); this.at.set(key, P = [x, z, D * t, -C * t, -B * t, A * t]); return P;
  }
  /** lay one tile, or the four that fill it when somebody is near enough to tell */
  tile(i, u, v) {
    const [S] = RINGS[i], P = this.place(u + S / 2, v + S / 2), [x, z] = P, d = Math.max(0, Math.hypot(x - this.x, z - this.z) - S * .75); if (d > this.far) return; this.ball.center.set(x, this.G.h(x, z), z); this.ball.radius = S + 3; if (!this.fr.intersectsSphere(this.ball)) return;
    if (i && d < RINGS[i - 1][1]) { for (const p of [0, .5]) for (const q of [0, .5]) this.tile(i - 1, u + p * S, v + q * S); return; } const o = this.rings[i], e = S * .6; if (o.n >= 160 || !(this.G.bioAt(x, z, 0) > .4 || this.G.bioAt(x - e, z - e, 0) > .4 || this.G.bioAt(x + e, z - e, 0) > .4 || this.G.bioAt(x - e, z + e, 0) > .4 || this.G.bioAt(x + e, z + e, 0) > .4)) return; o.it.array.set([u + S / 2, v + S / 2, x, z], o.n * 4); o.ij.array.set([P[2], P[3], P[4], P[5]], o.n * 4); o.n++;
  }
  update() {
    const c = this.E.cam, p = c.position, tall = this.G.U.uRice.value.x; this.up.value = clamp((18 - p.y + this.G.h(p.x, p.z)) / 7, 0, 1); for (const o of this.rings) { o.n = 0; o.m.visible = false; } if (!(this.up.value > 0) || !(tall > 0)) return;
    this.x = p.x; this.z = p.z; const [wx, wz] = wander(p.x, p.z), cu = wx * .966 + wz * .259, cv = wz * .966 - wx * .259; this.far = tall > .3 ? RINGS[2][1] : RINGS[1][1]; for (const o of this.rings) o.m.material.uniforms.uFar.value = this.far; this.fr.setFromProjectionMatrix(this.M.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); const S = RINGS[2][0], R = this.far * 1.35, u0 = Math.floor((cu - R) / S), v0 = Math.floor((cv - R) / S), n = Math.ceil(2 * R / S) + 1;   // the bends stretch the land by a third at most
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) this.tile(2, (u0 + i) * S, (v0 + j) * S); for (const o of this.rings) { o.g.instanceCount = o.n; o.it.needsUpdate = o.ij.needsUpdate = true; o.m.visible = o.n > 0; }
  }
}
