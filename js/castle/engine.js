// Renderer core for the castle town: sky, sun shadows, image-based light, post. Loaded only when the town is opened.
import * as THREE from '../../vendor/three.module.min.js';
import { NOISE, ENVMAP, SURFACE, ROOMS } from './glsl.js';
export { THREE };
const V3 = THREE.Vector3, V4 = THREE.Vector4, M4 = THREE.Matrix4;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Every shader there is, by its two texts. A module names its own with soon() when it is read, and brew.js makes them all ready while the town is still on its way. o: as for raw. to: what it draws into, if not the scene ('shadow', or a picture of its own). late: a first picture can do without. only: it need not draw yet. The rest: see corners() there */
const BY = new Map(); export const INKS = [];
export const soon = (vs, fs, o = {}, { to, ...how } = {}) => { let F = BY.get(vs); if (!F) BY.set(vs, F = new Map()); let q = F.get(fs); if (!q) { F.set(fs, q = { vs, fs, uses: [], wait: false }); INKS.push(q); } if (!q.uses.some(u => u.o === o && u.at === to)) q.uses.push({ o, at: to, to: to && [to].flat(), ...how }); return q; };
// what is drawn over the scene leaves its alpha alone: people keep their motion there
export const raw = (vertexShader, fragmentShader, uniforms, o = {}) => { const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader, fragmentShader, uniforms, ...(o.transparent ? { blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor } : {}), ...o }); m.ink = BY.get(vertexShader)?.get(fragmentShader); return m; };
/** ways to lay a thing over what is there: seen from both sides; and thin as breath (smoke, dust, mist, petals, a soft edge) */
export const BOTH = { side: THREE.DoubleSide }, THIN = { side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };

/** how much of the packed files has arrived; `tell` is called with the share, from 0 to 1 */
export const haul = { got: 0, want: 0, tell: null };
/** A file of the town by its address, with what the file holds in it (js/36-castle-files.js). Every file is asked for through this, or a browser that has kept the one of the release before gives that to us */
export const stamped = url => { const v = typeof CASTLE_FILES === 'undefined' ? '' : CASTLE_FILES[url.split('/assets/castle/')[1]]; return v ? url + '?v=' + v : url; };
export const file = url => fetch(stamped(url)).then(r => { if (!r.ok) throw new Error(url + ' ' + r.status); return r; });
export const json = url => file(url).then(r => r.json());
export async function gunzip(url) {
  const r = await file(url);
  haul.want += +r.headers.get('content-length') || 0; const count = new TransformStream({ transform(c, out) { haul.got += c.byteLength; haul.tell?.(Math.min(1, haul.got / Math.max(haul.want, 2.2e7))); out.enqueue(c); } });      // before the largest answers, its size is a guess
  return new Response(r.body.pipeThrough(count).pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
export async function pixels(url, w, h) {
  const b = await createImageBitmap(await (await file(url)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const c = new OffscreenCanvas(w || b.width, h || b.height), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(b, 0, 0, c.width, c.height); b.close(); return g.getImageData(0, 0, c.width, c.height);
}
export function dataTex(data, w, h, o = {}) {
  const t = new THREE.DataTexture(data, w, h, o.format || THREE.RGBAFormat, o.type || THREE.UnsignedByteType);
  t.wrapS = t.wrapT = o.wrap || THREE.RepeatWrapping; t.magFilter = o.mag || THREE.LinearFilter; t.minFilter = o.min || THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = o.mips !== false; if (!t.generateMipmaps && !o.min) t.minFilter = THREE.LinearFilter;
  t.anisotropy = o.aniso || 1; if (o.srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
}

export const FSQ = `precision highp float; in vec3 position; out vec2 vUv; void main(){ vUv = position.xy*.5+.5; gl_Position = vec4(position.xy, 0., 1.); }`;
const TENTH = 10, SH_K = [.282095, .488603, .488603, .488603, 1.092548, 1.092548, .315392, 1.092548, .546274], SH_A = [1, 2 / 3, 2 / 3, 2 / 3, .25, .25, .25, .25, .25];      // how many times an hour the light of the sky is measured; what belongs to each of the nine numbers that say where it comes from
const SKY = /* glsl */`precision highp float; ${ENVMAP}${NOISE}
in vec2 vUv; out vec4 o;
uniform vec3 uS, uMoonDir, uGround; uniform float uSunI, uNightK, uMie, uTurb, uRaw;
const float RE = 6371., RA = 6431.;
vec2 rsi(vec3 p, vec3 d, float r){ float b = dot(p, d), c = dot(p, p) - r*r, h = b*b - c; if (h < 0.) return vec2(1e5, -1e5); h = sqrt(h); return vec2(-b-h, -b+h); }
vec3 atm(vec3 d){
  vec3 p = vec3(0., RE + .25, 0.); vec2 t = rsi(p, d, RA); float tm = t.y; vec2 g = rsi(p, d, RE); if (g.x > 0.) tm = min(tm, g.x);
  const vec3 bR = vec3(5.6e-3, 12.6e-3, 27.5e-3), bO = vec3(.65e-3, 1.88e-3, .085e-3); float bM = 5e-3 * uMie; vec3 r = vec3(0.), m = vec3(0.); vec2 od = vec2(0.); float ds = tm / 20.;
  for (int i = 0; i < 20; i++) {
    float s = (float(i) + .5) / 20.; s = s * s; float a = s * tm; ds = tm * (2. * sqrt(s)) / 20.; vec3 q = p + d * a; float h = length(q) - RE; vec2 e = exp(-h / vec2(8., 1.2)) * ds; od += e;
    float ts = rsi(q, uS, RA).y; vec2 os = vec2(0.); for (int j = 0; j < 6; j++) { vec3 w = q + uS * ts * (float(j) + .5) / 6.; os += exp(-max(length(w) - RE, -2.) / vec2(8., 1.2)) * ts / 6.; }
    float sh = smoothstep(-.04, .03, dot(normalize(q), uS) + .02); vec3 T = exp(-(bR + bO) * (od.x + os.x) - bM * 1.1 * (od.y + os.y)) * sh; r += e.x * T; m += e.y * T;
  }
  float mu = dot(d, uS), G = .76; float pr = 3. / (16. * PI) * (1. + mu*mu), pm = 3. / (8. * PI) * ((1. - G*G) * (1. + mu*mu)) / ((2. + G*G) * pow(1. + G*G - 2.*G*mu, 1.5));
  vec3 c = uSunI * (r * bR * pr * 1.75 + m * bM * pm * 1.25); 
  c += uSunI * vec3(.0022, .0040, .0074) * smoothstep(-.12, .25, uS.y) * (1. + .6 * (1. - abs(d.y)));   // cheap multiple scattering
  return c;
}
void main(){
  vec3 d = uvToDir(vUv); vec3 u = vec3(d.x, max(d.y, .0), d.z); vec3 c = atm(normalize(u + vec3(0., .004, 0.)));
  vec3 night = mix(vec3(.0085, .0135, .027), vec3(.0030, .0055, .0145), smoothstep(-.05, .55, d.y)) * (1. + .9 * pow(max(dot(d, uMoonDir), 0.), 8.)); c += night * uNightK;
  c = mix(c, vec3(dot(c, vec3(.3, .5, .2))) * vec3(.96, 1., 1.05), uTurb);
  if (d.y < 0.) c = mix(c, uGround, smoothstep(.0, -.10, d.y));
  o = vec4(max(c, 0.), 1.);
}`;
const DOME_V = `precision highp float; in vec3 position; out vec3 vD; uniform mat4 uInvVP; void main(){ vec4 a = uInvVP * vec4(position.xy, 1., 1.), b = uInvVP * vec4(position.xy, -1., 1.); vD = a.xyz/a.w - b.xyz/b.w; gl_Position = vec4(position.xy, 1., 1.); }`;
const DOME_F = /* glsl */`${SURFACE}
in vec3 vD; out vec4 o; uniform vec3 uMoonDir; uniform vec4 uCloud, uBow; uniform float uSunDisc;
float dens(vec2 p){ float a = texture(uNoise, p).r, b = texture(uNoise, p * 3.1 + .37).g, c = texture(uNoise, p * 9.7 + .11).b; return a * .60 + b * .28 + c * .12; }
void main(){
  vec3 d = normalize(vD); vec3 c = textureLod(uEnv, dirToUv(d), 0.).rgb; float mu = dot(d, uSunDir);
  if (uNight > .01 && d.y > 0.) {
    vec3 a = abs(d); vec2 q = d.xz / (1. + d.y) * 190.; vec2 id = floor(q); vec2 h = hash22(id); float s = smoothstep(.985, 1., hash12(id + 7.)) * smoothstep(.10, .0, length(fract(q) - .2 - h * .6)); float tw = .7 + .3 * sin(uTime * (1. + h.x * 3.) + h.y * 40.);
    c += s * tw * uNight * vec3(.55, .62, .75) * smoothstep(.02, .3, d.y) * (.3 + h.x);
    float m = dot(d, uMoonDir); float disc = smoothstep(.99985, .99990, m); vec2 mp = (d.xz - uMoonDir.xz) * 60.; c += uNight * (vec3(1.5, 1.42, 1.2) * disc * (.72 + .4 * texture(uNoise, mp * .35).r) + vec3(.10, .12, .16) * pow(max(m, 0.), 900.) + vec3(.018, .024, .036) * pow(max(m, 0.), 60.));
  }
  c += uSunCol * uSunDisc * (smoothstep(.99994, .99997, mu) * 90. + pow(max(mu, 0.), 2200.) * 2.);
  if (d.y > .012) {
    float k = 1. / (d.y + .055); vec2 p = d.xz * k * .11 + uCloud.xy; float cov = uCloud.z; float n = dens(p); float e = smoothstep(cov, cov + .20, n);
    if (e > .001) {
      vec2 ld = uSunDir.xz / max(uSunDir.y + .35, .35) * .016; float sh = 0.; for (int i = 1; i < 5; i++) sh += max(dens(p + ld * float(i)) - cov, 0.); float lit = exp(-sh * 4.6);
      vec3 amb = irradiance(vec3(0., 1., 0.)) * .9 + irradiance(vec3(0., -1., 0.)) * .25; float sil = pow(max(mu, 0.), 10.) * exp(-e * 2.5) * 1.6;
      vec3 cc = amb + uSunCol * (.17 * lit + .035 * sil) ; float f = smoothstep(.012, .20, d.y); cc = mix(c * 1.03, cc, f); c = mix(c, cc, e * uCloud.w * mix(.55, 1., f));
    }
    vec2 p2 = d.xz * k * .045 - uCloud.xy * .4; float ci = smoothstep(.50, .80, texture(uNoise, p2 * vec2(1., 2.6)).g * .6 + texture(uNoise, p2 * 4.3).b * .4); c += (irradiance(vec3(0., 1., 0.)) * .22 + uSunCol * .035) * ci * smoothstep(.02, .35, d.y) * .5;
  }
  if (uBow.w > .001 && d.y > -.02) { // a rainbow around the axis uBow.xyz: red outside, violet inside, a paler second bow with its colours turned round
    float a = acos(clamp(dot(d, uBow.xyz), -1., 1.)) * 57.2958, t = (a - 22.0) / 1.7, u = (29.2 - a) / 2.6; vec3 x = vec3(t) - vec3(.80, .52, .22), y = vec3(u) - vec3(.80, .52, .22); vec3 b = exp(-x * x * vec3(16., 20., 18.)) + vec3(.35, 0., .25) * exp(-pow(t - .02, 2.) * 30.), b2 = exp(-y * y * vec3(16., 20., 18.));
    float l = dot(c, vec3(.3, .55, .15)); c += (b * .62 + b2 * .16 + vec3(.07) * smoothstep(22., 13., a)) * l * uBow.w * smoothstep(-.02, .05, d.y) * (.75 + .25 * texture(uNoise, d.xz * .6).r);
  }
  o = vec4(c * uYoru, 1.);
}`;
const AO_F = /* glsl */`precision highp float; ${NOISE} in vec2 vUv; out vec4 o; uniform sampler2D uD; uniform vec4 uP; uniform vec2 uRes; uniform float uRad, uFr;
float lz(vec2 u){ float d = texture(uD, u).r; return uP.x * uP.y / (uP.y - d * (uP.y - uP.x)); }
vec3 vp(vec2 u, float z){ return vec3((u * 2. - 1.) * uP.zw * z, z); }
void main(){
  float z = lz(vUv); if (z > uP.y * .6) { o = vec4(1., z, 0., 1.); return; } vec3 p = vp(vUv, z); vec2 e = 1. / uRes;
  vec3 r = vp(vUv + vec2(e.x, 0.), lz(vUv + vec2(e.x, 0.))) - p, l = p - vp(vUv - vec2(e.x, 0.), lz(vUv - vec2(e.x, 0.))), t = vp(vUv + vec2(0., e.y), lz(vUv + vec2(0., e.y))) - p, b = p - vp(vUv - vec2(0., e.y), lz(vUv - vec2(0., e.y)));
  vec3 n = normalize(cross(abs(t.z) < abs(b.z) ? t : b, abs(r.z) < abs(l.z) ? r : l)); 
  float R = uRad * (.7 + z * .012), pr = min(R / (z * uP.w * 2.) * uRes.y, 90.), a0 = ign(gl_FragCoord.xy + uFr * 5.588238) * 6.2831853, s = 0., w = 0.;
  for (int i = 0; i < 12; i++) { float k = (float(i) + .5) / 12.; float a = a0 + float(i) * 2.39996; vec2 u = vUv + vec2(cos(a), sin(a)) * k * pr * e; vec3 q = vp(u, lz(u)) - p; float d2 = dot(q, q), f = max(1. - d2 / (R * R), 0.); s += f * max(dot(q, n) - z * .0012, 0.) / (sqrt(d2) + .05); w += 1.; }
  o = vec4(clamp(1. - 2.3 * s / w, 0., 1.), z, 0., 1.);
}`;
const BLUR_F = `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uT; uniform vec2 uE; void main(){ vec2 c = texture(uT, vUv).rg; float s = c.r, w = 1.; for (int i = 1; i < 4; i++) for (int k = -1; k < 2; k += 2) { vec2 q = texture(uT, vUv + uE * float(i * k)).rg; float g = exp(-abs(q.g - c.g) / (c.g * .012 + .15)) * (1. - float(i) * .2); s += q.r * g; w += g; } o = vec4(s / w, c.g, 0., 1.); }`;
const DOWN_F = `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uT; uniform vec2 uE; uniform float uFirst; void main(){ vec3 a = texture(uT, vUv + uE * vec2(-1., -1.)).rgb, b = texture(uT, vUv + uE * vec2(1., -1.)).rgb, c = texture(uT, vUv + uE * vec2(-1., 1.)).rgb, d = texture(uT, vUv + uE * vec2(1., 1.)).rgb, m = texture(uT, vUv).rgb; if (uFirst > .5) { a /= 1. + max(a.r, max(a.g, a.b)) * .25; b /= 1. + max(b.r, max(b.g, b.b)) * .25; c /= 1. + max(c.r, max(c.g, c.b)) * .25; d /= 1. + max(d.r, max(d.g, d.b)) * .25; m /= 1. + max(m.r, max(m.g, m.b)) * .25; } o = vec4(min((a + b + c + d) * .125 + m * .5, vec3(60.)), 1.); }`;
const UP_F = `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uT; uniform vec2 uE; uniform float uK; void main(){ vec3 s = texture(uT, vUv).rgb * 4.; for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) if (i != 0 || j != 0) s += texture(uT, vUv + uE * vec2(i, j)).rgb * (i == 0 || j == 0 ? 2. : 1.); o = vec4(s / 16. * uK, 1.); }`;
const FINAL_F = /* glsl */`precision highp float; ${NOISE} in vec2 vUv; out vec4 o; uniform sampler2D uC, uB; uniform float uCon, uExp, uBloom, uTime, uSat, uVig, uFocus, uDim; uniform vec3 uLift, uGain; uniform vec2 uE;
vec3 agx(vec3 v){
  const mat3 A = mat3(.842479062253094, .0423282422610123, .0423756549057051, .0784335999999992, .878468636469772, .0784336, .0792237451477643, .0791661274605434, .879142973793104);
  v = A * max(v, 0.); v = clamp(log2(max(v, 1e-8)), -11.6, 3.9); v = (v + 11.6) / 15.5; vec3 a = v*v, b = a*a; return 15.5*b*a - 40.14*b*v + 31.96*b - 6.868*a*v + .4298*a + .1191*v - .00232;
}
vec3 agxOut(vec3 v){ const mat3 B = mat3(1.19687900512017, -.0528968517574562, -.0529716355144438, -.0980208811401368, 1.15190312990417, -.0980434501171241, -.0990297440797205, -.0989611768448433, 1.15107367264116); return B * v; }
void main(){
  vec4 C = texture(uC, vUv); vec3 c = C.rgb; c = mix(c, texture(uB, vUv).rgb, uBloom); c *= uExp * uGain; { float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(c, l * vec3(.74, .96, 1.42), uDim * smoothstep(.70, .03, l)); } c = agx(c);
  float g; c = pow(max(c, 0.), vec3(uCon)); g = dot(c, vec3(.2126, .7152, .0722)); c = g + (c - g) * uSat; c += uLift * (1. - g) * (1. - g); c = agxOut(c);
  vec2 q = vUv - .5; c *= 1. - uVig * dot(q, q) * 1.5; c += (hash12(gl_FragCoord.xy + fract(uTime) * 91.) - .5) / 255. * 2.2; float few = smoothstep(9., 3., mod(C.a, 64.)), me = step(63.5, C.a); ivec2 at = ivec2(gl_FragCoord.xy), far = textureSize(uC, 0) - 1; for (int i = 0; i < 8; i++) { int k = 1 + i / 4, j = i % 4; few = max(few, abs(me - step(63.5, texelFetch(uC, clamp(at + ivec2(j == 0 ? k : j == 1 ? -k : 0, j == 2 ? k : j == 3 ? -k : 0), ivec2(0), far), 0).a))); } o = vec4(clamp(c, 0., 1.), few);   /* alpha: how few frames this point has been gathered from, and the outline of whoever is on the move */
}`;
const TAA_F = /* glsl */`precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uC, uD, uH, uAO; uniform mat4 uBack; uniform vec2 uIn, uOut, uJ; uniform float uK, uKeep;
vec3 tm(vec3 c){ return c / (1. + uK * max(c.r, max(c.g, c.b))); } vec3 un(vec3 c){ return c / max(1. - uK * max(c.r, max(c.g, c.b)), 1e-3); }
vec3 yc(vec3 c){ return vec3(dot(c, vec3(.25, .5, .25)), dot(c, vec3(.5, 0., -.5)), dot(c, vec3(-.25, .5, -.25))); } vec3 rg(vec3 c){ float t = c.x - c.z; return vec3(t + c.y, c.x + c.z, t - c.y); }
vec4 hist(vec2 uv){ vec2 p = uv * uOut, c = floor(p - .5) + .5, f = p - c, w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w = w1 + w2, m = (c + w2 / w) / uOut, a = (c - 1.) / uOut, b = (c + 2.) / uOut; vec4 M = texture(uH, m); vec4 r = vec4(texture(uH, vec2(m.x, a.y)).rgb, 1.) * (w.x * w0.y) + vec4(texture(uH, vec2(a.x, m.y)).rgb, 1.) * (w0.x * w.y) + vec4(M.rgb, 1.) * (w.x * w.y) + vec4(texture(uH, vec2(b.x, m.y)).rgb, 1.) * (w3.x * w.y) + vec4(texture(uH, vec2(m.x, b.y)).rgb, 1.) * (w.x * w3.y); return vec4(max(r.rgb / r.a, 0.), M.a); }
void main(){
  vec2 p = vUv * uIn + uJ; ivec2 b = ivec2(floor(p)), hi = ivec2(uIn) - 1; vec3 s = vec3(0.), m1 = vec3(0.), m2 = vec3(0.); float W = 0., G = 0. /* weighed from this very point, not from the point of the scene it falls into: several points of the canvas share one of those, and leaves would turn to little squares */, mw = 0., z = 2., fast = 0., ao = texture(uAO, p / uIn).r; ivec2 zq = b; // a negative alpha marks something that moves by itself: -1 keeps no history, beyond 1.5 either way it carries how far it moved since the last frame, below for people, above for a leaf or a banner that sways: see WENT in glsl.js. -1.75 is the bird the view flies behind: it is where it was. What is kept has 64 more in its alpha where somebody was on the move: whoever steps aside uncovers ground that remembers him, and would trail his outlines behind him like the teeth of a comb
  for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { ivec2 q = clamp(b + ivec2(i, j), ivec2(0), hi); vec4 c4 = texelFetch(uC, q, 0); fast = max(fast, step(c4.a, -.5) * step(-1.5, c4.a)); vec3 c = c4.rgb; c *= mix(ao, 1., smoothstep(.35, 3., dot(c, vec3(.25, .6, .15)) * uK) * .65); c = yc(tm(c)); vec2 d = vec2(q) + .5 - p; float r2 = dot(d, d), w = exp(-r2 * 2.4), g = exp(-r2 * 1.1); s += c * w; W += w; mw = max(mw, w); m1 += c * g; m2 += c * c * g; G += g; if (i == 0 || j == 0) { float e = texelFetch(uD, q, 0).r; if (e < z) { z = e; zq = q; } } }
  vec3 cur = s / W; m1 /= G; vec3 sg = sqrt(max(m2 / G - m1 * m1, 0.)) * 1.12; vec2 u = (vec2(zq) + .5 - uJ) / uIn; vec4 P = uBack * vec4(vec3(u, z) * 2. - 1., 1.); /* from this frame's screen straight to the last one's. By way of the world, single precision shakes every still pixel by a tenth of its width, and edges come out combed */ vec2 v = P.xy / P.w * .5 + .5 - u; float A = texelFetch(uC, zq, 0).a, a = 1., n = 1.; float sp = 0., me = 0.; if (abs(A) > 1.5 && abs(A) < 1.99) v = vec2(0.); else if (abs(A) > 1.5) { uint k = (packHalf2x16(vec2(abs(A), 0.)) & 65535u) - 16384u; vec2 q = vec2(float(k % 123u), float(k / 123u)) - 61.; q *= abs(q) / 200.; sp = length(q); me = step(A, -1.99) * step(.35, sp); v -= q / uOut; } vec2 h = vUv + v;
  if (uKeep > .5 && P.w > 0. && min(h.x, h.y) > 0. && max(h.x, h.y) < 1.) { vec4 H = hist(h); float left = 0.; { ivec2 c = ivec2(h * uOut), lim = ivec2(uOut) - 1; float q = texelFetch(uH, min(c, lim), 0).a; H.a = mod(q, 64.); if (A > -1.5) { left = step(63.5, q); for (int i = 0; i < 4; i++) left = max(left, step(63.5, texelFetch(uH, clamp(c + ivec2((i & 1) * 4 - 2, (i >> 1) * 4 - 2), ivec2(0), lim), 0).a)); } } vec3 k = yc(tm(H.rgb)); float mv = clamp(length(v * uOut) * .35, 0., 1.); vec3 e = (sg * mix(1.35, .95, mv) + vec3(.0015 / max(1., uK * .5))) * mix(1., .35, left), d = k - m1, r = abs(d / e); float q = max(r.x, max(r.y, r.z)); if (q > 1.) k = m1 + d / q; n = min(H.a * mix(1., .55, smoothstep(1., 3., q)) + 1., 40.); a = clamp(max(1. / n, mix(.045, .10, mv)) * mix(mw, 1., 1. / n), .012, 1.); if (fast > .5) { a = max(a, .55); n = 1.; } else if (A < -1.5) { sp = smoothstep(.5, 5., sp); a = max(a, mix(.06, .14, sp)); n = min(n, mix(20., 10., sp)); } if (left > .5) { a = max(a, .45); n = min(n, 3.); } cur = mix(k, cur, a); }
  vec3 c = un(max(rg(cur), 0.)); o = vec4(min(c, vec3(200.)), n + 64. * me);
}`;
const COPY_F = `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uT; void main(){ o = texture(uT, vUv); }`;
/** whatever has stood still for a while is sharpened a little; what moves has had no time to gather smooth edges, and has them smoothed along their own direction instead */
const FXAA_F = `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uC; uniform vec2 uE, uG; /* one point of the canvas, one point as it was drawn: the steps of an edge are as large as the latter */ uniform float uFade, uSharp; vec3 at(vec2 u){ return textureLod(uC, u, 0.).rgb; } float lu(vec3 c){ return dot(c, vec3(.299, .587, .114)); } void main(){ vec4 M = textureLod(uC, vUv, 0.); vec3 m = M.rgb, n = textureLod(uC, vUv + vec2(0., uE.y), 0.).rgb, s = textureLod(uC, vUv - vec2(0., uE.y), 0.).rgb, e = textureLod(uC, vUv + vec2(uE.x, 0.), 0.).rgb, w = textureLod(uC, vUv - vec2(uE.x, 0.), 0.).rgb; float lo = min(m.g, min(min(n.g, s.g), min(e.g, w.g))), hi = max(m.g, max(max(n.g, s.g), max(e.g, w.g))), k = -sqrt(clamp(min(lo, 1. - hi) / max(hi, .001), 0., 1.)) * uSharp * (1. - M.a); vec3 c = clamp((m + (n + s + e + w) * k) / (1. + 4. * k), 0., 1.);
  if (M.a > .02) { float a = lu(at(vUv + uG * vec2(-.5, -.5))), b = lu(at(vUv + uG * vec2(.5, -.5))), d = lu(at(vUv + uG * vec2(-.5, .5))), f = lu(at(vUv + uG * vec2(.5, .5))), l = lu(m), l0 = min(l, min(min(a, b), min(d, f))), l1 = max(l, max(max(a, b), max(d, f))); if (l1 - l0 > .035) { vec2 t = vec2(d + f - a - b, a + d - b - f); t = clamp(t / (min(abs(t.x), abs(t.y)) + max((a + b + d + f) * .03125, .0078)), -8., 8.) * uG; vec3 p = .5 * (at(vUv - t / 6.) + at(vUv + t / 6.)), q = p * .5 + .25 * (at(vUv - t * .5) + at(vUv + t * .5)); float z = lu(q); c = mix(c, z < l0 || z > l1 ? p : q, M.a); } }
  o = vec4(c * uFade, 1.); }`;
const HIST_F = `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uC, uD; uniform vec4 uP; void main(){ float d = texture(uD, vUv).r; o = vec4(min(texture(uC, vUv).rgb, vec3(40.)), min(uP.x * uP.y / (uP.y - d * (uP.y - uP.x)), 60000.)); }`;
const FLAT = { depthTest: false, depthWrite: false }, MORE = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true }, DOME = { depthWrite: false, depthTest: true, depthFunc: THREE.LessEqualDepth };
soon(FSQ, SKY, FLAT, { to: ['half', 'float'] }); soon(DOME_V, DOME_F, DOME); for (const fs of [AO_F, BLUR_F, DOWN_F, TAA_F, HIST_F, COPY_F]) soon(FSQ, fs, FLAT, { to: 'half' }); soon(FSQ, UP_F, { ...FLAT, ...MORE }, { to: 'half' }); soon(FSQ, FINAL_F, FLAT, { to: 'byte' }); soon(FSQ, FXAA_F, FLAT, { to: 'canvas' });

// hour -> look. sun strength, sky turbidity, exposure, saturation, fog density, mist, colour gain / lift
const LAMPLIT = [.98, 1.0, 1.07];                             // white as an eye sees it that has been in a lamplit room for a while
const LOOK = [
  { h: 0, e: 7.6, s: 1.12, fog: .00016, mist: .0016, gain: [.88, .98, 1.16], lift: [.004, .006, .014], mie: 1.0 },
  { h: 4.3, e: 7.0, s: 1.10, fog: .00020, mist: .006, gain: [.92, .98, 1.12], lift: [.005, .006, .014], mie: 1.2 },
  { h: 5.6, e: 2.5, s: 1.22, fog: .00022, mist: .012, gain: [1.05, 1.0, .98], lift: [.008, .006, .012], mie: 1.4 },
  { h: 7.5, e: 1.22, s: 1.20, fog: .00016, mist: .0060, gain: [1.03, 1.0, .97], lift: [.004, .005, .008], mie: 1.0 },
  { h: 10, e: .95, s: 1.20, fog: .00013, mist: .0006, gain: [1.01, 1.0, .985], lift: [.001, .002, .004], mie: .8 },
  { h: 15, e: .97, s: 1.20, fog: .00013, mist: .0002, gain: [1.02, 1.0, .97], lift: [.001, .002, .004], mie: .8 },
  { h: 16.8, e: 1.10, s: 1.24, fog: .00013, mist: .0006, gain: [1.05, 1.0, .94], lift: [.004, .003, .006], mie: 1.1 },
  { h: 18, e: 1.36, s: 1.22, fog: .00013, mist: .0010, gain: [1.08, .99, .92], lift: [.008, .004, .010], mie: 1.5 },
  { h: 18.7, e: 2.3, s: 1.20, fog: .00015, mist: .0012, gain: [1.06, .97, 1.0], lift: [.012, .005, .018], mie: 1.7 },
  { h: 19.15, e: 4.4, s: 1.26, fog: .00016, mist: .0016, gain: [1.02, .96, 1.06], lift: [.010, .006, .020], mie: 1.4 },
  { h: 19.8, e: 7.0, s: 1.18, fog: .00018, mist: .0020, gain: [.96, .98, 1.12], lift: [.006, .006, .016], mie: 1.2 },
  { h: 21, e: 7.6, s: 1.12, fog: .00016, mist: .0016, gain: [.90, .98, 1.15], lift: [.004, .006, .014], mie: 1.0 },
  { h: 24, e: 7.6, s: 1.12, fog: .00016, mist: .0016, gain: [.88, .98, 1.16], lift: [.004, .006, .014], mie: 1.0 }];

/** Long lists of numbers (the dyes of cloth, the houses that stand open, the light of the sky) are the same for every shader, and the library sends each of them again whenever the material changes: in a street 1,700 calls and 400,000 bytes for every picture. Here a shader gets a list only when something in it is not as it got it last. Lists may change between two calls of render, never within one */
function spare(R) {
  const KIND = { 0x1406: [1, 'uniform1fv'], 0x8b50: [2, 'uniform2fv'], 0x8b51: [3, 'uniform3fv'], 0x8b52: [4, 'uniform4fv'], 0x8b5c: [16, 'uniformMatrix4fv'] }, known = new WeakMap(), draw = R.render.bind(R); let turn = 0, newest = -1, left = 0;
  const now = (v, k) => {
    const flat = typeof v[0] === 'number'; let q = known.get(v); if (!q) { const n = flat ? v.length : v.length * k; known.set(v, q = { a: new Float32Array(n), b: new Float32Array(n), turn: 0, ver: 0 }); } if (q.turn === turn) return q; q.turn = turn; const { a, b } = q; if (flat) b.set(v); else for (let i = 0; i < v.length; i++) v[i].toArray(b, i * k);
    let same = q.ver > 0; for (let i = 0; i < b.length && same; i++) same = a[i] === b[i]; if (!same) { a.set(b); q.ver++; } return q;
  };
  R.render = (scene, cam) => {
    turn++; const L = R.info.programs, last = L.length ? L[L.length - 1].id : -1; if (last !== newest || left && turn % 32 === 0) { newest = last; left = 0; for (const p of L) { if (p.spare) continue; if (!p.isReady()) { left++; continue; } p.spare = true; for (const u of p.getUniforms().seq) { const kind = u.size > 1 && KIND[u.type]; if (!kind) continue; const [k, f] = kind; let had = null, ver = 0; u.setValue = (gl, v) => { const q = now(v, k); if (had === q && ver === q.ver) return; had = q; ver = q.ver; if (k === 16) gl[f](u.addr, false, q.a); else gl[f](u.addr, q.a); }; } } }
    draw(scene, cam);
  };
  /* what has been asked for and is not there yet is left out, rather than stopping everything else. late: how often that happened */ const put = R.renderBufferDirect; R.late = 0; R.renderBufferDirect = (c, s, g, m, o, k) => { if (m.ink?.wait) R.late++; else put(c, s, g, m, o, k); };
}
export class Engine {
  constructor(canvas, { noise, quality = 1 } = {}) {
    const R = this.R = new THREE.WebGLRenderer({ canvas, antialias: false, stencil: false, depth: false, alpha: false, powerPreference: 'high-performance' });
    R.autoClear = false; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.info.autoReset = false; R.sortObjects = false; spare(R); this.canvas = canvas; this.quality = quality; this.hooks = [];
    this.scene = new THREE.Scene(); this.shadowScene = new THREE.Scene(); this.after = new THREE.Scene(); for (const s of [this.scene, this.shadowScene, this.after]) s.matrixWorldAutoUpdate = true;
    this.cam = new THREE.PerspectiveCamera(36, 1, 1, 40000); this.time = 0; this.hour = 14; this.snow = 0; this.cover = .50; this.scale = 1; this.outCap = 0;
    const f = (w, h, o) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o }); this._rt = f;
    this.env = f(256, 128, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping });
    const S = this.SM = quality > .6 ? 4096 : 4096; const d = new THREE.DepthTexture(S, S, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter;
    this.shadowRT = new THREE.WebGLRenderTarget(S, S, { format: THREE.RedFormat, type: THREE.UnsignedByteType, depthTexture: d, depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.sc = [0, 1, 2, 3].map(() => ({ cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), r: 1, c: new V3(), dirty: true })); for (const c of this.sc) c.cam.matrixAutoUpdate = false;
    const black = dataTex(new Uint8Array([0, 0, 0, 0]), 1, 1, { mips: false });
    this.U = {
      uCam: { value: new V3() }, uSunDir: { value: new V3(0, 1, 0) }, uSunCol: { value: new V3(1, 1, 1) }, uFogTint: { value: new V3(1, 1, 1) }, uGlowCol: { value: new V3(1, .56, .24) }, uSH: { value: Array.from({ length: 9 }, () => new V3()) },
      uEnv: { value: this.env.texture }, uGlow: { value: black }, uNoise: { value: noise }, uShadow: { value: d }, uShadowM: { value: [0, 1, 2, 3].map(() => new M4()) }, uShadowTexel: { value: new V4() }, uGlowRect: { value: new V4(0, 0, 1e-5, 1e-5) },
      uFog: { value: new V4(.0001, .004, 0, 8) }, uCloudSh: { value: new V4(0, 0, 1 / 5200, .5) }, uTime: { value: 0 }, uMizu: { value: -99 } /* the water one swims in, how high it stands */, uYoru: { value: 1 }, uNight: { value: 0 }, uSnow: { value: 0 }, uFill: { value: 0 }, uSee: { value: new V4() }, uShy: { value: 0 }, uKey: { value: 0 }, uChat: { value: new V4(0, 0, 0, 0) }, uSunSoft: { value: 0 }, uLit: { value: new V4(1, 0, 0, 0) }, uGan: { value: new V4() }, uTe: { value: Array.from({ length: 6 }, () => new V4()) }, uGanD: { value: new V4(0, 0, 1, .82) }, uRoomP: { value: Array.from({ length: ROOMS }, () => new V4()) }, uRoomS: { value: Array.from({ length: ROOMS }, () => new V4()) }, uRoomE: { value: Array.from({ length: ROOMS }, () => new V4()) }, uRoomO: { value: new V4(0, 0, -1, -1) }, uRoomN: { value: 0 }, uRooms: { value: black },
      uHist: { value: black }, uPrevVP: { value: new M4() }, uRes: { value: new THREE.Vector2(1, 1) }, uWind: { value: new V4(.8, .35, 1, 0) }, uFr: { value: 0 }, uMip: { value: 0 }, uStep: { value: new V4(0, 1, 1, 0) }
    };
    const tri = this.tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); tri.boundingSphere = new THREE.Sphere(new V3(), 1e9);
    this.qs = new THREE.Scene(); this.qm = new THREE.Mesh(tri, null); this.qm.frustumCulled = false; this.qs.add(this.qm); this.qc = new THREE.Camera();
    const q = (fs, u, o) => raw(FSQ, fs, u, { ...FLAT, ...o });
    this.moon = new V3(.35, .62, .7).normalize(); this.sunTrue = new V3();
    this.mSky = q(SKY, { uS: { value: this.sunTrue }, uMoonDir: { value: this.moon }, uGround: { value: new V3() }, uSunI: { value: 22 }, uNightK: { value: 0 }, uMie: { value: 1 }, uTurb: { value: .0 }, uRaw: { value: 0 } });
    this.dome = new THREE.Mesh(tri, raw(DOME_V, DOME_F, { ...this.U, uInvVP: { value: new M4() }, uMoonDir: { value: this.moon }, uCloud: { value: new V4(0, 0, .5, 1) }, uBow: { value: this.bow = new V4(0, -.2, -1, 0) }, uSunDisc: { value: 1 } }, DOME)); this.dome.frustumCulled = false; this.dome.renderOrder = 50; this.scene.add(this.dome);
    const P = this.P = { value: new V4() }; const t = () => ({ value: null }), v2 = () => ({ value: new THREE.Vector2() });
    this.mAO = q(AO_F, { uD: t(), uP: P, uRes: v2(), uRad: { value: 1.6 }, uFr: this.U.uFr }); this.mBlur = q(BLUR_F, { uT: t(), uE: v2() }); this.mDown = q(DOWN_F, { uT: t(), uE: v2(), uFirst: { value: 0 } }); this.mUp = q(UP_F, { uT: t(), uE: v2(), uK: { value: 1 } }, MORE);
    this.mFin = q(FINAL_F, { uC: t(), uB: t(), uCon: { value: 1.80 }, uExp: { value: 1 }, uBloom: { value: .05 }, uTime: this.U.uTime, uSat: { value: 1.2 }, uVig: { value: .30 }, uFocus: { value: 0 }, uLift: { value: new V3() }, uGain: { value: new V3(1, 1, 1) }, uDim: { value: 0 }, uE: v2() }); this.mFx = q(FXAA_F, { uC: t(), uE: v2(), uG: v2(), uFade: { value: 1 }, uSharp: { value: .16 } }); this.mTaa = q(TAA_F, { uC: t(), uD: t(), uH: t(), uAO: t(), uBack: { value: new M4() }, uIn: v2(), uOut: v2(), uJ: v2(), uK: { value: 1 }, uKeep: { value: 0 } }); this.mHist = q(HIST_F, { uC: t(), uD: t(), uP: P }); this.mCopy = q(COPY_F, { uT: t() }); this.flash = new V3(); this.sh0 = new V3(); this.home = 0;
    this.setHour(14);
  }
  pass(mat, rt, clear) { const R = this.R; this.qm.material = mat; R.setRenderTarget(rt); if (clear) R.clear(true, false, false); R.render(this.qs, this.qc); }
  /** the canvas gets at most outCap pixels; the scene itself is drawn at `scale` of that and rebuilt over successive frames */
  resize(w, h, dpr) {
    this.vw = w; this.vh = h; this.dpr = dpr; const N = w * h * dpr * dpr, k = Math.min(1, Math.sqrt(this.outCap / N)), W = Math.round(w * dpr * k), H = Math.round(h * dpr * k), iw = Math.max(2, Math.round(W * this.scale)), ih = Math.max(2, Math.round(H * this.scale)); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); const f = this._rt;
    if (this.oW !== W || this.oH !== H) { this.oW = W; this.oH = H; this.R.setPixelRatio(1); this.R.setSize(W, H, false); const old = this.ta; this.ta = [f(W, H), f(W, H)]; if (old) { this.mCopy.uniforms.uT.value = old[0].texture; this.pass(this.mCopy, this.ta[0]); old.forEach(t => t.dispose()); } else this.keep = false;   /* what has been gathered over the last frames goes along, or every edge would crawl for a moment */ this.ldr?.dispose(); this.fxT?.dispose(); this.fxT = null; this.ldr = f(W, H, { type: THREE.UnsignedByteType }); this.bl?.forEach(b => b.dispose()); this.bl = [1, 2, 3, 4, 5, 6].map(i => f(Math.max(2, W >> i), Math.max(2, H >> i))); }
    this.U.uMip.value = Math.log2(iw / W); if (this.main && this.main.width === iw && this.main.height === ih) return; for (const q of ['main', 'ao1', 'ao2', 'hist']) this[q]?.dispose(); const dt = new THREE.DepthTexture(iw, ih, THREE.UnsignedIntType); dt.minFilter = dt.magFilter = THREE.NearestFilter; this.main = f(iw, ih, { depthBuffer: true, depthTexture: dt }); const hw = iw >> 1, hh = ih >> 1; this.ao1 = f(hw, hh); this.ao2 = f(hw, hh); this.hist = f(hw, hh); this.U.uHist.value = this.hist.texture; this.U.uRes.value.set(iw, ih);
  }
  /** creep: time is only passing, and the shadows follow in their turns. Otherwise all of them are drawn anew within the next picture */
  setHour(h, o = {}) {
    this.hour = h = ((h % 24) + 24) % 24; let i = 0; while (LOOK[i + 1].h <= h && i < LOOK.length - 2) i++; const a = LOOK[i], b = LOOK[i + 1], t = smooth(0, 1, (h - a.h) / (b.h - a.h)), m = (x, y) => lerp(x, y, t), U = this.U;
    const day = (h - 5) / 14, el = Math.sin(day * Math.PI) * 1.02, az = 1.32 * Math.tanh((day - .5) * 5.2) / Math.tanh(2.6), sy = Math.sin(clamp(el, -1, 1) * .86), cy = Math.sqrt(1 - sy * sy); this.sunTrue.set(-Math.sin(az) * cy, sy, Math.cos(az) * cy).normalize(); if (day < 0 || day > 1) { const k = day < 0 ? -day : day - 1; this.sunTrue.set(day < 0 ? 1 : -1, -k * 1.6 - .01, .3).normalize(); }
    const S = this.sunTrue, night = this.night = 1 - smooth(-.17, .06, S.y); this.lampOn = 1 - smooth(-.02, .22, S.y); const M = this.moon.set(.42, .60, .68).normalize();
    const tr = (y) => { const z = 1 / (Math.max(y, 0) + .15 * Math.pow(Math.max(3.885 + 90 - Math.acos(clamp(y, -1, 1)) * 57.3, .1), -1.253)), am = Math.min(z, 36), low = Math.min(z, 6.2), k = Math.exp(-.105 * (am - low)); return [Math.exp(-.0535 * low) * k, Math.exp(-.120 * low) * k, Math.exp(-.262 * low) * k]; }; const T = tr(S.y), up = smooth(-.03, .10, S.y), I = 21.5 * up;
    const c = U.uSunCol.value; if (night > .985 || S.y < -.035) { U.uSunDir.value.copy(M); const k = smooth(-.035, -.16, S.y) * .42; c.set(.62 * k, .80 * k, 1.12 * k); this.isMoon = true; } else { U.uSunDir.value.copy(S); c.set(T[0] * I, T[1] * I, T[2] * I); this.isMoon = false; }
    if (U.uSunDir.value.y < .09) { const d = U.uSunDir.value; d.y = .09; d.normalize(); }
    const over = this.overcast || 0; c.multiplyScalar(1 - over * .82); U.uNight.value = this.lampOn; this.mSky.uniforms.uNightK.value = night; this.mSky.uniforms.uMie.value = m(a.mie, b.mie) * (1 + over); this.mSky.uniforms.uTurb.value = over * .75;
    const irr = Math.max(S.y, 0) * I, al = this.snow > .3 ? .5 : 1; this.mSky.uniforms.uGround.value.set((.064 * irr * T[0] + .05 * up + .0030 * night) * (2 - al), (.058 * irr * T[1] + .07 * up + .0042 * night) * (2 - al), (.043 * irr * T[2] + .08 * up + .0070 * night) * (2 - al));
    this.look = { e: m(a.e, b.e) * (1 + over * .5), s: m(a.s, b.s) * (1 - over * .12) }; U.uFog.value.set(m(a.fog, b.fog) * (1 + over * 1.6) * (this.clear || 1) * (this.veil || 1), .0042, m(a.mist, b.mist) * (o.mist ?? 1) * (1 + over), 6); this.look.gain = [0, 1, 2].map(j => m(a.gain[j], b.gain[j])); this.mFin.uniforms.uLift.value.set(...[0, 1, 2].map(j => m(a.lift[j], b.lift[j])));
    this.dome.material.uniforms.uSunDisc.value = this.isMoon ? 0 : smooth(-.02, .02, S.y) * (1 - over); U.uCloudSh.value.w = this.isMoon ? .2 : .62 * (1 - over); this.envDirty = true; this.sc.forEach((c, i) => { if (!o.creep) c.dirty = true; else if (!(Math.abs(h - c.h) < .03 + .015 * i)) c.dirty ||= 'soon'; });
    this.tint = lerp(lerp(.46, .26, smooth(.04, .36, S.y)), .70, night);      // how much of the sky's own blue its light keeps on what lies in the shade: the eye takes most of it for white by day, little of it by night
  }
  /** The light that comes from every side of the sky, for every TENTH of an hour of the day and night. It is read back from the card once, for all of them together: 27 numbers for each. To ask at the very hour meant to wait until the card had drawn everything up to there, and on a road, where the hour goes by as one runs, the picture stopped for a thirtieth of a second at every few steps. Snow throws more of it back, so a winter has a list of its own */
  almanac() {
    const w = 32, h = 16, n = 24 * TENTH, was = this.hour, rt = new THREE.WebGLRenderTarget(w, h * n, { type: THREE.FloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), b = new Float32Array(w * h * n * 4), o = new Float32Array(n * 27), W = []; rt.scissorTest = true;
    for (let i = 0; i < n; i++) { this.setHour(i / TENTH); rt.viewport.set(0, i * h, w, h); rt.scissor.set(0, i * h, w, h); this.pass(this.mSky, rt); } this.setHour(was); this.R.readRenderTargetPixels(rt, 0, 0, w, h * n, b); this.R.setRenderTarget(null); rt.dispose();
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = ((i + .5) / w - .5) * 2 * Math.PI, t = (j + .5) / h * Math.PI, st = Math.sin(t), x = Math.cos(a) * st, y = Math.cos(t), z = Math.sin(a) * st, dw = 2 * Math.PI / w * Math.PI / h * st; W.push([1, y, z, x, x * y, y * z, 3 * z * z - 1, x * z, x * x - y * y].map((v, k) => v * SH_K[k] * dw)); }
    for (let i = 0; i < n; i++) for (let p = 0; p < w * h; p++) { const q = (i * w * h + p) * 4, V = W[p]; for (let k = 0; k < 9; k++) for (let c = 0; c < 3; c++) o[i * 27 + k * 3 + c] += b[q + c] * V[k]; } return o;
  }
  bakeEnv() {
    const T = (this.skies ||= [])[this.snow > .3 ? 1 : 0] ||= this.almanac(), u = this.hour * TENTH, a = Math.floor(u) * 27, b = (a + 27) % T.length, f = u - Math.floor(u); this.envDirty = false; this.pass(this.mSky, this.env);
    const up = lerp(1, this.wild ? 1 : 3.2, this.night);   /* by moonlight the sky gave what lies in the shade a fifteenth of what the moon gives, and whoever stood behind a wall was black, and the ground before them. Over a town it gives a fifth. Away from it, on a journey, the dark is part of the way, and the eye gets used to it instead (gaze in rooms.js) */
    this.U.uSH.value.forEach((v, k) => { const l = [0, 1, 2].map(c => lerp(T[a + k * 3 + c], T[b + k * 3 + c], f)), g = l[0] * .3 + l[1] * .55 + l[2] * .15; v.set(...l.map(x => lerp(g, x, this.tint))).multiplyScalar(SH_K[k] * SH_A[k] * 1.06 * up); }); this.sh0.copy(this.U.uSH.value[0]); this.R.initRenderTarget?.(this.env);
  }
  fitShadows(target, dist, force) {
    { const p = this.cam.position, q = this.cam.quaternion, L = this._pp; this._still = L && L[0].distanceToSquared(p) < 1e-4 && Math.abs(L[1].dot(q)) > .9999999 ? (this._still || 0) + 1 : 0; this._pp = [p.clone(), q.clone()]; if (L && (L[0].distanceTo(p) > Math.max(3, dist * .15) || Math.abs(L[1].dot(q)) < .94)) { this.keep = false; force = true; } }   // the view has jumped: nothing of the last picture belongs in this one, and every shadow is wanted at once
    const cam = this.cam, d = this.U.uSunDir.value, f = new V3(0, 0, -1).applyQuaternion(cam.quaternion), up = Math.abs(d.y) > .98 ? new V3(0, 0, 1) : new V3(0, 1, 0), z = d.clone(), x = new V3().crossVectors(up, z).normalize(), y = new V3().crossVectors(z, x), tanV = Math.tan(cam.fov * Math.PI / 360), k = Math.hypot(tanV, tanV * cam.aspect);
    const foc = this.focus, off = foc ? 1 : 0, N = 4 - off, n0 = Math.max(1, dist * .30), F = Math.min(9000, dist * 5 + 900), sp = [n0]; for (let i = 1; i < N; i++) sp[i] = lerp(n0 + (F - n0) * i / N, n0 * Math.pow(F / n0, i / N), .945); sp[N] = F; this._sf = (this._sf || 0) + 1; { const c = this.sc[0], q = foc ? foc.r : 0; if (c.foc !== q) { c.foc = q; for (const s of this.sc) s.dirty = true; } }
    /* dirty: true for a shadow that is wrong, 'soon' for one that is only getting old. Of those no more than two are drawn for one picture, the near ones first */ let n = 0; this.sc.forEach((c, i) => {
      const still = this._still > 2; if (!(force || c.dirty || (!still && (i === 0 || (this._sf + i) % [1, 2, 4, 8][i] === 0)) || (still && (this._sf + i * 7) % [4, 16, 40, 80][i] === 0))) return; if (n > 1 && !force && c.dirty !== true) { c.dirty = 'soon'; return; } n++; const own = foc && i === 0, j = i - off, a = own ? 0 : sp[j] * (j ? .92 : .5), b = own ? 0 : sp[j + 1], mid = Math.min((a + b) * .5 * (1 + k * k), b), r = own ? foc.r : Math.ceil(Math.hypot(b - mid, b * k) * 1.02 / 4) * 4, ctr = own ? new V3(foc.x, foc.y, foc.z) : cam.position.clone().addScaledVector(f, mid), tx = 2 * r / (this.SM / 2); let px = ctr.dot(x), py = ctr.dot(y); const pz = ctr.dot(z); px = Math.round(px / tx) * tx; py = Math.round(py / tx) * tx;
      const D = r + 900, o = c.cam, eye = new V3().addScaledVector(x, px).addScaledVector(y, py).addScaledVector(z, pz + D); o.left = -r; o.right = r; o.top = r; o.bottom = -r; o.near = 0; o.far = 2 * D; o.updateProjectionMatrix(); o.matrixWorld.makeBasis(x, y, z).setPosition(eye); o.matrixWorldInverse.copy(o.matrixWorld).invert(); o.matrixWorldAutoUpdate = false; c.r = r; c.go = true; c.tx = tx; c.dirty = false; c.h = this.hour; c.c.copy(ctr);
    });
  }
  renderShadows() {
    const R = this.R, H = this.SM / 2, bias = new M4().set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, .5, .5, 0, 0, 0, 1); R.setRenderTarget(this.shadowRT); this.shadowRT.scissorTest = true;
    this.sc.forEach((c, i) => { if (!c.go) return; c.go = false; const x = (i & 1) * H, y = (i >> 1) * H; this.shadowRT.viewport.set(x, y, H, H); this.shadowRT.scissor.set(x, y, H, H); R.setRenderTarget(this.shadowRT); R.clear(false, true, false); this.cascade = i; for (const h of this.hooks) h.shadow?.(i, c); const late = R.late; R.render(this.shadowScene, c.cam); if (R.late > late) c.dirty = true; this.U.uShadowM.value[i].multiplyMatrices(bias, new M4().multiplyMatrices(c.cam.projectionMatrix, c.cam.matrixWorldInverse)); this.U.uShadowTexel.value.setComponent(i, i || !this.focus ? c.tx : -c.tx); }); { const t = this.U.uShadowTexel.value; t.y = Math.abs(t.y) * (this.focus && this.wood ? -1 : 1); }
  }
  frame(dt, target, dist) {
    const R = this.R, U = this.U, cam = this.cam; R.info.reset(); this.time += dt; U.uTime.value = this.time; U.uStep.value.set(dt, (this.oW || 2) / 2, (this.oH || 2) / 2, 0); U.uSnow.value = this.snow; cam.updateMatrixWorld(); U.uCam.value.copy(cam.position); cam.near = this.close || clamp(dist * .02, .5, 30); cam.far = 42000; cam.updateProjectionMatrix(); this.P.value.set(cam.near, cam.far, Math.tan(cam.fov * Math.PI / 360) * cam.aspect, Math.tan(cam.fov * Math.PI / 360));
    const w = this.time * .0011, D = this.dome.material.uniforms; D.uCloud.value.set(w, w * .4, 1 - this.cover, 1); U.uCloudSh.value.x = w; U.uCloudSh.value.y = w * .4; const VP = new M4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); D.uInvVP.value.copy(VP).invert(); this.VP = VP;
    if (this.envDirty) this.bakeEnv(); for (const h of this.hooks) h.update?.(dt, this); U.uSH.value[0].copy(this.sh0).add(this.flash); this.fitShadows(target, dist); this.renderShadows();
    const iw = this.main.width, ih = this.main.height, n = this.fi = ((this.fi || 0) + 1) % 1024, hal = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }, k = n % 16 + 1, jx = hal(k, 2) - .5, jy = hal(k, 3) - .5, pm = cam.projectionMatrix.elements; U.uFr.value = n % 64; pm[8] -= 2 * jx / iw; pm[9] -= 2 * jy / ih; D.uInvVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert();
    { const L = this.scene.children; if (L.length !== this.drawn) { L.sort((a, b) => a.renderOrder - b.renderOrder); this.drawn = L.length; } }                          // drawn in the order of the list: whole surfaces, then what has holes, then the ground, the sky, and what is laid over them
    R.setRenderTarget(this.main); R.clear(true, true, false); R.render(this.scene, cam); this.calls = R.info.render.calls; this.tris = R.info.render.triangles; pm[8] += 2 * jx / iw; pm[9] += 2 * jy / ih;
    const M = this.main, u = this.mAO.uniforms; u.uD.value = M.depthTexture; u.uRes.value.set(this.ao1.width, this.ao1.height); this.pass(this.mAO, this.ao1); const b = this.mBlur.uniforms; b.uT.value = this.ao1.texture; b.uE.value.set(1 / this.ao1.width, 0); this.pass(this.mBlur, this.ao2); b.uT.value = this.ao2.texture; b.uE.value.set(0, 1 / this.ao1.height); this.pass(this.mBlur, this.ao1);
    const T = this.mTaa.uniforms, [t0, t1] = this.ta; T.uC.value = M.texture; T.uD.value = M.depthTexture; T.uH.value = t0.texture; T.uAO.value = this.ao1.texture; T.uBack.value.multiplyMatrices(U.uPrevVP.value, T.uBack.value.copy(VP).invert()); T.uIn.value.set(iw, ih); T.uOut.value.set(this.oW, this.oH); T.uJ.value.set(jx, jy); T.uK.value = this.look.e; T.uKeep.value = this.keep ? 1 : 0; this.keep = true; this.pass(this.mTaa, t1); this.ta = [t1, t0]; let C = t1;
    this.mHist.uniforms.uC.value = C.texture; this.mHist.uniforms.uD.value = M.depthTexture; this.pass(this.mHist, this.hist); U.uPrevVP.value.copy(VP); const fx = this.fx?.filter(f => f.live); if (fx?.length) { this.fxT ||= this._rt(this.oW, this.oH); this.mCopy.uniforms.uT.value = C.texture; this.pass(this.mCopy, this.fxT); for (const f of fx) f.draw(this, this.fxT); C = this.fxT; }
    let src = C; const dn = this.mDown.uniforms; this.bl.forEach((t, i) => { dn.uT.value = src.texture; dn.uE.value.set(1 / src.width, 1 / src.height); dn.uFirst.value = i ? 0 : 1; this.pass(this.mDown, t); src = t; }); const upm = this.mUp.uniforms; for (let i = this.bl.length - 1; i > 0; i--) { const s = this.bl[i]; upm.uT.value = s.texture; upm.uE.value.set(1 / s.width, 1 / s.height); upm.uK.value = .9; this.pass(this.mUp, this.bl[i - 1]); }
    const fu = this.mFin.uniforms; fu.uC.value = C.texture; fu.uB.value = this.bl[0].texture; const tu = this.tune || {}; fu.uExp.value = this.look.e * (tu.e || 1.75) * (this.adapt || 1); const hm = this.home; fu.uSat.value = lerp(this.look.s, 1.02, hm) * (tu.s || 1.12); fu.uGain.value.set(...this.look.gain.map((v, j) => lerp(v, LAMPLIT[j], hm))); if (tu.c) fu.uCon.value = tu.c; fu.uBloom.value = lerp(.030, .105, this.lampOn) / 2.6; fu.uDim.value = .62 * this.night * (1 - hm);   /* by lamplight the eye sees colours, in the street at night it hardly does */ this.pass(this.mFin, this.ldr); this.mFx.uniforms.uC.value = this.ldr.texture; this.mFx.uniforms.uE.value.set(1 / this.ldr.width, 1 / this.ldr.height); this.mFx.uniforms.uG.value.set(1 / this.main.width, 1 / this.main.height); this.pass(this.mFx, null);
  }
}
