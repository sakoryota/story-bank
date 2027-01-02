// Model library (models.bin.gz + texture arrays) and the instanced drawing of everything built from it.
import { THREE, raw, soon, BOTH, gunzip, json, pixels, clamp, stamped } from './engine.js';
import { unpack, pour } from './katachi.js';
import { NOISE, SURFACE, CUTAWAY, WENT, PAPER } from './glsl.js';
import { folkInks, folkShaders, VISAGE } from './folk.js';

export const SURF_VS = /* glsl */`precision highp float; ${NOISE}
in vec4 aPos, aNrm, aMat, iA, iB; in vec2 aUv;
uniform mat4 projectionMatrix, viewMatrix; uniform float uExt, uTime; uniform vec3 uPal[64]; uniform vec4 uWind;
/* lie: the way a hanging cloth lies, level. It swings out from its rod and back; along itself the weave hardly gives */
vec3 wave(vec3 wp, float w, float now, vec2 lie){ float t = now * 1.7 + dot(wp, vec3(.55, .3, .43)); vec2 d = uWind.xy * (.55 + .45 * sin(t * .43)) + .35 * vec2(sin(t * 2.1), cos(t * 1.7)); d -= lie * dot(d, lie) * .84; wp.xz += d * w * .55 * uWind.z; wp.y += abs(sin(t * 1.3)) * w * .08; return wp; }
/* the wheel of a mill (mark 117; suisha in tools/castle/models_town.py) goes round on its axle, which lies along x */
const vec3 AXLE = vec3(0., 2.05, 0.); vec3 rolled(vec3 p, float t){ float a = t * .55, c = cos(a), s = sin(a); p -= AXLE; p.yz = mat2(c, s, -s, c) * p.yz; return p + AXLE; }
invariant gl_Position; out vec3 vW, vN; out vec2 vUv; out float vAo, vH; flat out vec4 vI; flat out vec3 vTint;
#ifdef STIR
uniform vec4 uStep; out vec2 vMove;
#endif
#ifdef BOULDERS
out vec2 vCor;
#endif
void main(){
  vec3 p = aPos.xyz * uExt; vH = p.y; bool mill = abs(aMat.w - 117.) < .5; if (mill) p = rolled(p, uTime + iA.x); float g = iB.w; float w = aMat.w > 0. && aMat.w <= 100. ? aMat.w * .01 : 0.;
  p.y = g < 1. ? min(p.y, -2. + g * 60.) * smoothstep(0., .25, g) : p.y; p *= iB.x; if (iB.y >= 10.) { float t = uTime * .62 + iB.y * 7.3, a = sin(t) * .024, b = sin(t * .73 + 1.) * .015; p.xy = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.xy; p.yz = mat2(cos(b), sin(b), -sin(b), cos(b)) * p.yz; p.y += sin(t * .9 + 2.) * .13; } float c = cos(iA.w), s = sin(iA.w); mat3 R = mat3(c, 0., -s, 0., 1., 0., s, 0., c); vec3 wp = R * p + iA.xyz, w0 = wp; vec2 lie = abs(aMat.x - 15.) < .5 || abs(aMat.x - 33.) < .5 || abs(aMat.x - 35.) < .5 ? vec2(c, -s) : vec2(0.); if (w > 0.) wp = wave(w0, w, uTime, lie);
  if (aMat.w > 113.5 && aMat.w < 114.5) { float t = uTime * 6.3 + iA.x * 3. + wp.x * 23., q = aUv.y; wp += vec3(sin(t) + .6 * sin(t * 2.3), 1.6 * sin(t * 1.7) + sin(t * 3.1), cos(t * 1.3)) * q * .17; }
  vW = wp; vN = R * (mill ? rolled(aNrm.xyz + AXLE, uTime + iA.x) - AXLE : aNrm.xyz); vUv = aUv; vAo = aMat.z / 255.; int k = int(aMat.y + .5); vTint = k == 1 ? uPal[int(iB.z) & 63] : k == 2 ? uPal[(int(iB.z) >> 6) & 63] : uPal[k]; vI = vec4(aMat.x, aMat.w, iB.y, g);
#ifdef BOULDERS
  vCor = vec2(aPos.w, aNrm.w);
#endif
#ifdef STIR
  vMove = vec2(0.); if (w > 0.) { mat4 M = projectionMatrix * viewMatrix; vec4 a = M * vec4(wp, 1.), b = M * vec4(wave(w0, w, uTime - uStep.x, lie), 1.); if (b.w > .05) vMove = (a.xy / a.w - b.xy / b.w) * uStep.yz; }
  else if (mill) { mat4 M = projectionMatrix * viewMatrix; vec4 a = M * vec4(wp, 1.), b = M * vec4(R * (rolled(aPos.xyz * uExt, uTime - uStep.x + iA.x) * iB.x) + iA.xyz, 1.); if (b.w > .05) vMove = (a.xy / a.w - b.xy / b.w) * uStep.yz; }
#endif
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.);
}`;
/** g of an item: under 1 it is still being built, 1 it stands there, OPEN it is a house with its front taken out, ROOM + n the shell of room n. What lies outside a room (its own eaves, the skin that keeps the sun out) is not wanted when the house stands round it */
export const OPEN = 3, ROOM = 20;
const CLIP = /* glsl */`${CUTAWAY} bool outside(int i, vec3 wp){ vec3 q = inRoom(i, wp); vec4 s = uRoomS[i]; float z = q.z - s.z; return abs(q.x) > s.x + .10 || q.y > s.w + .03 || z < -2. * s.z - .10 || z > .13 && (q.y > .03 || z > .24); }`;
/* a shop curtain hangs a hand's breadth off the paper behind it, less than a wall has to give away to the plainer house that throws its shadow: cloth is held that much nearer to the sun (HELD), and gives as much again itself. What is left at the very edge of that allowance is spread over one point of the map, or it would come out in steps */
const HELD = '.18';
export const SURF_FS = /* glsl */`precision highp float; float gHung = 0.;
#define FAR_BIAS (.16 + gHung + tx * 1.3 * (ign(gl_FragCoord.xy + 5.588 * uFr) - .5))
${SURFACE} uniform vec4 uSee; ${CLIP}${VISAGE}${PAPER}
in vec3 vW, vN; in vec2 vUv; in float vAo, vH; flat in vec4 vI; flat in vec3 vTint; out vec4 o; uniform sampler2DArray uTexA, uTexN; uniform float uAge;
#ifdef STIR
in vec2 vMove; ${WENT}
#endif
vec3 bump(vec3 n, vec2 m, vec2 uv){ vec3 a = dFdx(vW), b = dFdy(vW); vec2 c = dFdx(uv), d = dFdy(uv); vec3 bp = cross(b, n), ap = cross(n, a); vec3 T = bp * c.x + ap * d.x, B = bp * c.y + ap * d.y; float i = inversesqrt(max(dot(T, T), dot(B, B)) + 1e-14); return normalize(n * sqrt(max(1. - dot(m, m), .04)) + T * i * m.x - B * i * m.y); }
#ifdef BOULDERS
in vec2 vCor;
/** a castle wall of split boulders, no two lengths of it alike. q: metres along it and down from its crest: the stones lie in loose courses, some of them big, and grow towards the foot. cor: metres to the corners at either end, where long blocks and short ones are laid by turns. Gives the number of the stone, how far its joint is and which way; cut: a dressed block */
vec2 boulder(vec2 q, vec2 cor, out float seam, out vec2 to, out bool cut){
  const float H = .54, K = .042; const vec2 S = vec2(.62, 1.); vec2 C[12], m = vec2(0.), id = vec2(0.); float P[12], row = floor(log(1. + K / H * max(q.y, 0.)) / K), best = 99.; int b = 0; cut = false;
  for (int j = 0; j < 3; j++) { float r = row + float(j) - 1., h = H * exp(K * (r + .5)), w = h * mix(1.30, 1.85, hash11(r * 3.7 + 11.)), o = hash11(r * 9.1 + 5.) * 9., i0 = floor(q.x / w + o - .5);
    for (int i = 0; i < 4; i++) { vec2 c = vec2(i0 + float(i) - 1., r), z = hash22(c + 17.3), d = (vec2((c.x + .5 + (z.x - .5) * .62 - o) * w, (exp(K * (r + .5 + (z.y - .5) * .42)) - 1.) * H / K) - q) * S; int n = j * 4 + i; float l = dot(d, d) - (hash12(c + 3.9) - .45) * .42 * h * h; C[n] = d; P[n] = l; if (l < best) { best = l; m = d; id = c; b = n; } } }
  seam = 9.; to = vec2(1., 0.); for (int i = 0; i < 12; i++) if (i != b) { vec2 e = C[i] - m; float l = length(e), s = (P[i] - best) / (2. * l); if (s < seam) { seam = s; to = e / l; } } { vec2 e = to * S; float l = length(e); seam /= l; to = e / l; }
  float c = min(cor.x, cor.y); if (c < 3.) { float far = cor.x < cor.y ? 1. : -1., k = floor(q.y / .84), f = q.y - k * .84, len = (mod(k + step(0., far), 2.) < .5 ? 2.30 : 1.05) + (hash11(k * 5.3 + 2.) - .5) * .30;
    if (c < len) { cut = true; id = vec2(k, 777.); float e = min(f, .84 - f); seam = min(e, len - c); to = e < len - c ? vec2(0., f < .42 ? -1. : 1.) : vec2(far, 0.); } else if (c - len < seam) { seam = c - len; to = vec2(-far, 0.); } }
  return id;
}
#endif
void main(){
  float L = floor(vI.x + .5), pit = 1.;
#ifndef SOLID
  if (vI.w > 2.5) { if (vI.w > 19.5) { gRoom = int(vI.w + .5) - 20; if (outside(gRoom, vW)) discard; if (inRoom(gRoom, vW).z > uRoomS[gRoom].z - .13 && inRoom(gRoom, uCam).z > uRoomS[gRoom].z) gRoom = -1; } else { float k = cutaway(vW, vI.y > 101. ? 0. : L); if (k > .001 && ign(gl_FragCoord.xy + uFr * 5.588238) < k) discard; } }   // the street side of a front is lit by the street
  if (L == 15. || L == 33. || L == 35.) gHung = ${HELD};
  if ((L == 15. || L == 33. || L == 35.) && vI.y > 0. && vI.y < 101.) { vec3 e = vW - uCam, s = uSee.xyz - uCam; float k = smoothstep(.45, 1., length(e)), l = dot(s, s), t = dot(e, s) / max(l, 1e-4); if (uSee.w > .5 && l > 1. && t > 0. && t < .94) k = min(k, smoothstep(.40, 1.05, length(e - s * t))); if (ign(gl_FragCoord.xy + uFr * 5.588238) > k) discard; }   /* cloth steps aside right before the eyes, and where it would hide whoever is looked at */
#endif
  vec3 v = normalize(uCam - vW), g = normalize(vN); bool leaf = L > 38.5 && L < 40.5; vec2 at = vUv; if ((L == 5. || L == 6.) && abs(g.y) < .5) at = vec2(dot(vW.xz, normalize(vec2(g.z, -g.x))), -vW.y) / 3.;   // plaster is spread over a whole wall: it runs on where one length of it meets the next
  vec2 uv = L == 35. ? vec2(vUv.x + floor(fract(vI.z) * 8.) * .125, vUv.y) : at; vec4 a = pic(uTexA, vec3(uv, L)), t = pic(uTexN, vec3(at, L));
#ifndef SOLID
  if (L > 39.5 && L < 40.5) {   // a cut-out leaf: its edge is dithered and settles over a few frames; a card seen edge-on would read as a blade, so it dissolves
    float m = max(0., log2(max(length(dFdx(vUv)), length(dFdy(vUv))) * 512.)), al = clamp((a.a * (1. + m * .30) - .42) / max(fwidth(a.a), .02) + .5, 0., 1.); vec3 f = cross(dFdx(vW), dFdy(vW)); al *= smoothstep(.06, .30, abs(dot(f, v)) / max(length(f), 1e-9)); if (al < ign(gl_FragCoord.xy + uFr * 5.588238) * .92 + .04) discard; }
#endif
  if (!leaf && dot(g, v) < -.15) g = -g; float nd = distance(uCam, vW), nf = smoothstep(420., 60., nd);
  { float k = smoothstep(9., 2.5, nd); bool up = L == 8. || L == 26. || L == 34., wood = up || L == 7. || L == 9., stone = L < 2.5 || L == 5. || L == 6. || L == 12. || L == 13. || L == 14. || L == 25. || L == 41.; if (k > .004 && (wood || stone || L == 24.)) {   /* an arm's length away a picture of a metre or two runs out of points: the grain of the wood, the pores of the stone are laid over it once more, finer */
    vec3 q = wood ? vec3((up ? at.yx : at) * vec2(1.7, 4.3) + .37, 9.) : L == 24. ? vec3(at * 3.1, 24.) : vec3(at * 5.3 + .37, 41.); const vec3 W = vec3(.3, .55, .15); a.rgb *= mix(1., clamp(dot(pic(uTexA, q).rgb, W) / dot(textureLod(uTexA, q, 9.).rgb, W), .45, 1.7), k * (wood ? .8 : .7)); vec2 m = pic(uTexN, q).xy - .5; t.xy += (up ? m.yx : m) * k * .7; } }
  if (L == 15.) { float f = vI.y > .5 && vI.y < 101. ? .75 : vI.y > 101. ? 0. : .28; t.xy = mix(vec2(.5), t.xy, f); a.rgb = mix(vec3(1.), a.rgb / .604, f) * .83; }   /* the folds of tools/castle/linen.py: what hangs has them, a bolt on a shelf hardly, the paper of a lantern not at all */
  vec3 n = bump(g, (t.xy * 2. - 1.) * 1.05 * nf, at);
#ifdef BOULDERS
  if (vI.y > 194.5 && vI.y < 195.5) {
    vec2 q = vUv * 3.2, dx = dFdx(q), dy = dFdy(q), ex = dx * exp2(uMip), ey = dy * exp2(uMip), w = q + (texture(uNoise, q * .17).rg - .5) * .24 + (texture(uNoise, q * .61 + .4).rg - .5) * .05, to; float seam, px = max(length(dx), length(dy)), end = min(vCor.x, vCor.y); bool cut; vec2 id = boulder(mix(w, q, smoothstep(4., 2.6, end) * .85), vCor, seam, to, cut), z = hash22(id * 1.7 + 3.1); float z3 = hash12(id + 41.), fine = cut ? smoothstep(.75, .20, px) : smoothstep(.34, .05, px), turn = floor(z.x * 4.) * 1.5708; mat2 R = mat2(cos(turn), sin(turn), -sin(turn), cos(turn));
    vec3 mean = textureLod(uTexA, vec3(.5, .5, 41.), 9.).rgb, d1 = textureGrad(uTexA, vec3(R * q * .42 + z * 7., 41.), R * ex * .42, R * ey * .42).rgb / mean; vec2 n1 = (textureGrad(uTexN, vec3(R * q * .42 + z * 7., 41.), R * ex * .42, R * ey * .42).xy * 2. - 1.) * R;
    float chip = texture(uNoise, q * 1.3 + z).b, wide = cut ? .012 : mix(.012, .070, smoothstep(.30, .74, texture(uNoise, q * .37 + .7).g)), joint = mix(cut ? .95 : .84, smoothstep(wide * .35, wide + .022, seam), fine), bev = (1. - smoothstep(0., cut ? .05 : .15, seam)) * mix(.35, 1.25, chip);
    vec3 gap = textureGrad(uTexA, vec3(q * 1.05, 12.), ex * 1.05, ey * 1.05).rgb * .34;                       // small stones driven into the joints
    float tone = cut ? mix(.225, .285, z3) : mix(.180, mix(.120, .245, z3), .35 + .65 * fine);
    a.rgb = tone * mix(vec3(.985, 1., .985), vec3(1.10, 1., .84), mix(.5, z.y, .4 + .6 * fine)) * mix(vec3(1.), d1 * d1, .95) * mix(.86, 1.10, chip); a.rgb *= 1. - .34 * smoothstep(.50, .80, texture(uNoise, vec2((vW.x + vW.z) * .083, vW.y * .011)).b); a.rgb = mix(a.rgb, vec3(.052, .060, .034), .42 * smoothstep(.54, .84, texture(uNoise, q * .11 + .2).r * .6 + texture(uNoise, q * .9).g * .4 + .14 * bev)); a.rgb = mix(a.rgb, vec3(.34, .34, .30), .40 * smoothstep(.66, .80, texture(uNoise, q * 1.9 + .3).r) * fine); a.rgb = mix(gap, a.rgb, joint); pit = mix(.38, 1., joint);
    vec2 m = to * bev * .62 + (z - .5) * (cut ? .10 : .30) + n1 * .70; n = bump(g, vec2(m.x, -m.y) * mix(.35, 1., fine) * nf, vUv); t.z = .90; } else
#endif
  if (L == 12.) { vec4 a2 = pic(uTexA, vec3(vUv.yx * .37 + .21, L)); float q = smoothstep(.40, .60, texture(uNoise, vW.xz * .013 + vW.y * .011).g); a.rgb = mix(a.rgb, a2.rgb, q * .55) * mix(vec3(.80, .82, .84), vec3(1.14, 1.08, .98), texture(uNoise, vec2(vW.x + vW.z, vW.y * 1.6) * .009).b); a.rgb = mix(vec3(.180, .176, .162), mix(vec3(dot(a.rgb, vec3(.3, .55, .15))), a.rgb, .52), .84) * (1. - .34 * smoothstep(.50, .80, texture(uNoise, vec2((vW.x + vW.z) * .083, vW.y * .011)).b)); }
  if (L > 40.5) a.rgb *= vec3(1.07, 1., .85);   /* out of doors stone has the dust of the yard on it: bare grey would turn blue in the shade */
  vec3 alb = a.rgb * vTint;
#ifndef SOLID
  if ((L == 33. || L == 35.) && clamp((a.a - .5) / max(length(vec2(dFdx(a.a), dFdy(a.a))), .004) + .5, 0., 1.) < ign(gl_FragCoord.xy + uFr * 5.588238) * .96 + .02) discard;   /* letters: the alpha is the distance to the edge of the ink */
#endif
  if (L == 35.) alb = dot(vTint, vec3(.3, .55, .15)) > .30 ? vec3(.022, .020, .018) : vec3(.78, .75, .68); float rough = mix(max(t.z, .74), t.z, nf), metal = L == 16. ? .92 : L == 27. || L == 28. || L == 31. ? smoothstep(.20, .42, a.r - a.b) * .62 : 0., s = vI.z; bool roof = L < 5.; float big = texture(uNoise, vW.xz * .031 + vW.y * .017 + s * 3.).r, mid = texture(uNoise, vec2(vW.x + vW.z, vW.y * .7) * .16 + s).g;
  if (roof) { float h1 = hash11(s * 91.7), h2 = hash11(s * 17.3); alb *= mix(.86, 1.20, h1) * mix(.84, 1.15, big) * mix(.86, 1.13, smoothstep(.28, .72, texture(uNoise, vec2(vUv.x * .47 + s * 7., vUv.y * .045 + s)).b)); alb = mix(alb, alb * vec3(1.14, 1., .84), h2 * h2 * (L < 3. ? .35 : .95)); alb = mix(alb, vec3(dot(alb, vec3(.3, .5, .2))), nf < 1. ? (1. - nf) * .25 : 0.); if (L < 3.) alb = mix(alb, alb * vec3(.92, 1., 1.06), .5); }
  else if (vI.y > 129.5 && vI.y < 190.5) { bool fem = L == 21. || L > 42.5; if (vUv.x > 2.5) { alb = ball(vUv - vec2(4., 0.), vec2(0.), fem, L == 23., 0., .03); rough = .34; } else alb = mix(alb, L == 22. || L == 44. ? vec3(.30, .275, .245) : vec3(.022, .016, .013), browed(uTexN, vUv, int(vI.y - 129.5) % 12, 1., fem ? .21 : .05) * .9); }   // somebody in a set piece (tools/castle/figures.py, scene)
  else if (L < 24.) { alb *= mix(.80, 1.12, hash11(s * 53.1)) * mix(.84, 1.12, mid); if (L == 15.) alb = mix(vec3(dot(alb, vec3(.3, .55, .15))), alb, .74);   /* a dyer's vat, not a paint box */
    if (L == 19.) { float g9 = dot(alb, vec3(.3, .55, .15)); alb = mix(vec3(g9), alb, mix(.44, .66, hash11(s * 67.7))) * vec3(1.02, 1., .94); } if (L == 7. || L == 8. || L == 9.) alb *= mix(vec3(.72, .74, .78), vec3(1.16, 1.02, .88), hash11(s * 29.9)); if (L == 5.) alb *= mix(vec3(1.), vec3(1., .93, .80), hash11(s * 71.3) * .8); if (L == 6.) { float g6 = dot(alb, vec3(.3, .55, .15)); alb = mix(alb, g6 * vec3(1.08, 1., .86), .52) * mix(vec3(.86, .88, .92), vec3(1.16, 1.02, .84), hash11(s * 41.1)); } if (L == 5. || L == 6. || L == 14.) { float dirt = smoothstep(1.6, .1, vH) * .34 + (1. - vAo) * .30; alb = mix(alb, alb * vec3(.62, .56, .46), clamp(dirt * (.5 + mid), 0., .6)); } }
  if (vI.y > 109. && vI.y < 111.) {                                          // ponds and basins
    float t1 = uTime * .012; vec2 q = vW.xz; vec3 w = normalize(vec3((texture(uNoise, q * .09 + t1).b - .5) * .10 + (texture(uNoise, q.yx * .31 - t1 * 1.7).g - .5) * .05, 1., (texture(uNoise, q.yx * .083 - t1).b - .5) * .10)), r = reflect(-v, w); r.y = abs(r.y);
    float f = .025 + .975 * pow(1. - max(dot(v, w), 0.), 5.), sh = sunShadow(vW, w); vec3 sk = textureLod(uEnv, dirToUv(r), .8).rgb; sk *= mix(.38, 1., smoothstep(.10, .42, r.y + (texture(uNoise, vW.xz * .05 + r.xz * .3).g - .5) * .35)); vec3 hv = normalize(uSunDir + v); sk += uSunCol * sh * pow(max(dot(hv, w), 0.), 800.) * 5.;
    vec3 c = (irradiance(vec3(0., 1., 0.)) + uSunCol * sh * max(uSunDir.y, 0.) * .32) * mix(vec3(.030, .052, .036), vec3(.060, .078, .050), texture(uNoise, q * .04).g); o = vec4(haze(mix(c, sk, clamp(f * 1.35 + .04, 0., 1.)), vW), 1.); return;
  }
  if (vI.y > 110. && vI.y < 112.) { float q = vUv.y * 3.000 / .19, w = fwidth(q); alb = vec3(.46, .44, .39) * mix(.88, 1.08, texture(uNoise, vW.xz * 1.7).g) * (1. + sin(q * 6.2831) * .17 * smoothstep(.55, .12, w)); rough = .92; }
  else if (vI.y > 111. && vI.y < 113.) { alb = mix(vec3(.034, .052, .013), vec3(.086, .108, .028), texture(uNoise, vW.xz * .33).g) * mix(.7, 1.25, texture(uNoise, vW.xz * 1.9).b); rough = .96; }
  if (L > 38.5 && L < 39.5) alb = mix(alb, vec3(dot(alb, vec3(.3, .55, .15))), .14) * mix(vec3(.74, .77, .74), vec3(1.26, 1.15, .92), smoothstep(.32, .70, texture(uNoise, vW.xz * .075 + .3).b * .6 + texture(uNoise, vW.xz * .31).g * .4));   /* no two bushes of a hedge are the same green */
  if (leaf) alb *= mix(.80, 1.14, hash11(s * 53.1)) * mix(vec3(.94, 1., 1.04), vec3(1.14, 1.04, .80), hash11(s * 29.9)) * mix(.78, 1.18, mid);
  float ao = (.20 + .80 * (vAo * vAo * (3. - 2. * vAo) * .5 + vAo * .5)) * pit; snowCover(alb, rough, L == 8. || L == 12. || L == 13. || L > 40.5 ? normalize(mix(n, g, .75)) : n, vW, smoothstep(.46, .78, vAo));   /* it lies across the joints of a pavement, and not on what stands under a roof */
  if (L == 17. && vUv.x > 7.5) { o = vec4(haze(oiled(vUv - vec2(8., 0.), vTint, ao, g, v, vW), vW), 1.); return; }
  bool room = indoors(vW), washi = vI.y > 119.5 && vI.y < 120.5; if (washi) { alb = vTint * mix(.72, .86, texture(uNoise, vUv * vec2(.9, 2.1)).b); rough = .9; }
  if (vI.y > 113.5 && vI.y < 114.5) { o = vec4(mix(vec3(1., .30, .04), vec3(1., .74, .30), nd < 40. ? pow(max(dot(g, v), 0.), 1.4) : .5) * uLit.x * 1.7, -1.); return; } if (vI.y > 114.5 && vI.y < 115.5) { float k = texture(uNoise, vW.xz * 3.1 + vec2(uTime * .02, vW.y * 2.)).g; o = vec4(vec3(1., .26, .05) * uLit.x * smoothstep(.30, .72, k + .12 * sin(uTime * 1.7 + vW.x * 9.)) * 1.7 + shade(vec3(.10), .9, 0., 1., n, v, vW, 0.), 1.); return; }
  float tr = L == 15. ? .5 : L > 39.5 && L < 40.5 ? .75 : leaf ? .30 : 0.; vec3 c = shade(alb, rough, metal, ao, n, v, vW, tr);
  if (room) { if (washi) { vec3 q = -g; c += alb * vec3(1., .95, .85) * (irradiance(q) + uSunCol * max(dot(q, uSunDir), 0.) / PI * sunShadow(vW + q * .14, q)) * .40 * uYoru; } if (vI.y > 200.) c += vec3(1., .62, .30) * uLit.x * uLit.y * mix(.30, 1.05, pow(max(dot(g, v), 0.), .8)); }
  else if (uNight > .005) { float em = 0., top = min(.95, uLit.x * 3.3), fib = texture(uNoise, vUv * vec2(1.7, .9) + s).g; if (vI.y > 200. && abs(vI.z - 9.) > .9) { float rb = vH * 26., w = fwidth(rb); em = mix(.30, 1.30, pow(max(dot(g, v), 0.), .9)) * mix(.80, 1.12, fib) * (1. - .24 * smoothstep(.55, .95, abs(fract(rb) - .5) * 2.) * smoothstep(.9, .3, w)); }   // a flame inside paper: brightest where you look straight through
     else if (a.a > .02 && (L == 10. || L == 11.)) { float on = step(hash12(floor(vUv * vec2(1., 1.)) + s * 37.), .80); em = a.a * on * (L == 11. ? .56 : .40) * (.50 + .75 * smoothstep(1.05, .15, fract(vUv.y))) * mix(.72, 1.22, fib); } c += em * uNight * vec3(1., .50, .175) * mix(vec3(1.), alb * 2.2 + .15, .55) * top; }
  o = vec4(haze(c, vW), 1.);
#ifdef STIR
  if (vI.y > 0. && vI.y < 100.5 || abs(vI.y - 117.) < .5) o.a = went(vMove);
#endif
}`;
const SH_VS = SURF_VS.replace(/out vec3 vW[\s\S]*?void main/, 'void main').replace(/vW = wp;[\s\S]*?gl_Position/, 'gl_Position').replace('vH = p.y;', '').replace(/}$/, `  if (abs(aMat.x - 15.) < .5 && projectionMatrix[0][0] < .1) gl_Position.z += projectionMatrix[2][2] * ${HELD}; }`);
const SH_FS = `precision highp float; out vec4 o; void main(){ o = vec4(1.); }`;
const SHL_VS = SURF_VS.replace(/out vec3 vW[\s\S]*?void main/, 'out vec3 vU; void main').replace(/vW = wp;[\s\S]*?gl_Position/, 'vU = vec3(aUv, aMat.x); gl_Position').replace('vH = p.y;', ''), SHL_FS = `precision highp float; precision highp sampler2DArray; in vec3 vU; out vec4 o; uniform sampler2DArray uTexA; void main(){ if (vU.z > 39.5 && vU.z < 40.5 && texture(uTexA, vU).a < .45) discard; o = vec4(1.); }`;
/* laid down before anything else, for a house that is cut open and the room in it: how far off the nearest thing is that will surely be drawn there, so that what stands behind it, in the room or out in the town, is never coloured. A hair farther than the thing itself. Cloth, letters and leaves may let a pixel go, and are left out */
const PRE_FS = `${SURFACE}${CLIP} in vec3 vW; flat in vec4 vI; out vec4 o; void main(){ float L = floor(vI.x + .5); if (L == 15. || L == 33. || L == 35. || L > 38.5 && L < 40.5) discard; if (vI.w > 19.5) { if (outside(int(vI.w + .5) - 20, vW)) discard; } else if (vI.w > 2.5 && cutaway(vW, vI.y > 101. ? 0. : L) > .0005) discard; o = vec4(1.); }`;
const CUT_VS = SH_VS.replace('void main(){', 'out vec3 vW; flat out vec2 vI; void main(){').replace('gl_Position =', 'vW = wp; vI = vec2(aMat.x, g); gl_Position ='), CUT_FS = `${SURFACE}${CLIP} in vec3 vW; flat in vec2 vI; out vec4 o; void main(){ if (vI.y > 19.5) { if (outside(int(vI.y + .5) - 20, vW)) discard; } else if (vI.y > 2.5 && cutaway(vW, vI.y > 101. ? 0. : floor(vI.x + .5)) > .5) discard; o = vec4(1.); }`;
const STIR_VS = '#define STIR\n' + SURF_VS, STIR_FS = '#define STIR\n' + SURF_FS, SOLID_FS = '#define SOLID\n' + SURF_FS, UNSEEN = { side: THREE.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4 }, CAST = { to: 'shadow' };
/* (stone walls are laid as the ground asks, and lie in memory as plain numbers: works.js) */ soon('#define BOULDERS\n' + SURF_VS, '#define BOULDERS\n' + SOLID_FS, BOTH, { plain: true, apart: true }); soon(SURF_VS, SOLID_FS, BOTH); soon(STIR_VS, STIR_FS, BOTH); soon(SH_VS, SH_FS, BOTH, CAST); soon(SH_VS, SH_FS, { ...BOTH }, { ...CAST, plain: true, apart: true }); soon(SHL_VS, SHL_FS, BOTH, CAST); soon(SURF_VS, PRE_FS, UNSEEN, { late: true }); soon(CUT_VS, CUT_FS, BOTH, { to: 'shadow', late: true });

const built = ([P, N, U, M, I], l) => { const g = new THREE.BufferGeometry(); g.setAttribute('aPos', new THREE.BufferAttribute(P, 4, true)); g.setAttribute('aNrm', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('aUv', new THREE.Float16BufferAttribute(U, 2)); g.setAttribute('aMat', new THREE.BufferAttribute(M, 4)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.userData.solid = l.parts ? l.parts[0][1] : Infinity; return g; };
/** the triangles of model m at one level of detail l, read out of the pack buf */
export const shape = (m, l, buf) => l.i ? built(unpack(m.at + l.o, l, buf), l) : null;
/** The shapes Q of a pack, [{ l, from, to }] in the order in which they lie there, read by a worker. By then somebody walks about, and no picture waits for them. on(which of Q, the shape). Where there can be no worker it is done here */
const read = (url, Q, size, on) => new Promise((ok, no) => {
  const at = stamped(url), L = Q.map(({ l, from, to }) => [from, to, { v: l.v, i: l.i, w: l.w, c: l.c }]), got = (i, a) => on(i, built(a, Q[i].l)), here = () => pour(at, L, size, got).then(ok, no); let W, n = 0;
  try { W = new Worker(import.meta.resolve('./katachi.js'), { type: 'module' }); } catch { here(); return; }
  W.onmessage = ({ data: [i, a] }) => { if (i >= 0) { n++; got(i, a); return; } W.terminate(); if (i === -1) ok(); else no(new Error(a)); }; W.onerror = () => { W.terminate(); if (n) no(new Error('The worker stopped at ' + n)); else here(); }; W.postMessage([at, L, size]);
});
/** everybody's features, as tools/castle/heads.py wrote them down (sent): notes, and for each row how far every point of the plain head is moved and how its normal leans, as a picture two lines of which are one row */
export const features = buf => {
  const B = new Uint8Array(buf), at = B.indexOf(10) + 1, J = JSON.parse(new TextDecoder().decode(B.subarray(0, at))), h = (B.length - at) / 2, n = J.points, D = new Int16Array(J.rows * n * 4); for (let r = 0, i = at; r < J.rows; r++) for (let c = 0; c < 4; c++) for (let p = 0, v = 0; p < n; p++, i++) D[(r * n + p) * 4 + c] = v = v + (B[i] | B[i + h] << 8) << 16 >> 16;
  const t = new THREE.DataTexture(D, n / 2, J.rows * 2, THREE.RGBAIntegerFormat, THREE.ShortType); t.internalFormat = 'RGBA16I'; t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return [J, t]; };
export async function loadModels(E, base) {
  const names = L => Object.fromEntries(L.map((k, i) => [k, i])), M = json(base + 'models.json'), K = gunzip(base + 'kao.bin.gz').then(features); const [man, buf, kao, folk] = await Promise.all([M, gunzip(base + 'models.bin.gz'), K, Promise.all([M, K]).then(([man, kao]) => { const H = folkShaders(names(man.palNames), kao[0]); E.brew?.add(folkInks(H)); return H; })]); const lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
  const S = 512, L = man.layers.length, EARLY = man.layers.map((k, i) => i < 24 || ['kariha', 'ha', 'doma', 'nobori', 'moji', 'gaku', 'shiraki', 'ishi', 'face_n', 'face_g', 'face_h', 'mayu', 'hada', 'hige'].includes(k)), A = new Uint8Array(S * S * 4 * L), N = new Uint8Array(S * S * 4 * L);
  const paint = async (k, i) => { const [a, n] = await Promise.all([pixels(`${base}tex/${k}_a.webp`, S, S), pixels(`${base}tex/${k}_n.webp`, S, S * 3)]); const o = i * S * S * 4, s2 = S * S * 4, d = n.data; A.set(a.data, o); for (let p = 0; p < S * S; p++) { const q = p * 4, r = d[q + 2 * s2], ink = k === 'moji' || k === 'nobori', cut = ink || k === 'ha', plain = k === 'mayu' || k === 'hige'; N[o + q] = d[q]; N[o + q + 1] = d[q + s2]; N[o + q + 2] = ink ? 204 : cut ? 143 : r > 242 && !plain ? 225 : r; N[o + q + 3] = 255; A[o + q + 3] = cut ? r : r > 242 ? 255 : 0; } }; const some = early => Promise.all(man.layers.map((k, i) => EARLY[i] === early ? paint(k, i) : 0)); await some(true);
  const arr = (d, srgb) => { const t = new THREE.DataArrayTexture(d, S, S, L); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 6; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  const pal = Array.from({ length: 64 }, (_, i) => new THREE.Vector3(...(man.palette[i] || [1, 1, 1]).map(lin))); const sh = { ...E.U, uTexA: { value: arr(A, true) }, uTexN: { value: arr(N, false) }, uPal: { value: pal }, uAge: { value: 0 }, uKao: { value: kao[1] }, uBrow: { value: new THREE.Vector4(kao[0].brow.lo[0], kao[0].brow.hi[0], kao[0].brow.hi[1], 0) }, uHige: { value: ['lip', 'chin', 'jaw'].map(k => new THREE.Vector3(...kao[0].beard[k])) } };
  { const i = man.palNames.indexOf('red'); if (i >= 0) pal[i].multiplyScalar(.74); }
  const lib = { man, folk, kao: kao[0], pal: names(man.palNames), geo: {}, uniforms: sh };
  const add = (models, geo) => { for (const [name, m] of Object.entries(models)) { const ext = { value: m.ext }; lib.geo[name] = geo(m, name); m.mat = raw(STIR_VS, STIR_FS, { ...sh, uExt: ext }, BOTH); m.solid = raw(SURF_VS, SOLID_FS, { ...sh, uExt: ext }, BOTH); m.smat = m.leaf ? raw(SHL_VS, SHL_FS, { ...sh, uExt: ext }, BOTH) : raw(SH_VS, SH_FS, { uExt: ext, uTime: E.U.uTime, uWind: E.U.uWind, uPal: sh.uPal }, BOTH); m.pmat = () => m.pre_ ||= raw(SURF_VS, PRE_FS, { ...sh, uExt: ext }, UNSEEN); m.cmat = () => m.cut_ ||= raw(CUT_VS, CUT_FS, { ...sh, uExt: ext }, BOTH); } }; add(man.models, m => { const seen = {}; return m.lod.map(l => l.near ? null : seen[l.o] ||= shape(m, l, buf)); });
  /** the rooms, their contents and the surfaces only they have: fetched when somebody first goes for a walk */
  const rooms = async () => { const { models } = await json(base + 'rooms.json'), G = {}, Q = []; for (const [name, m] of Object.entries(models)) { const seen = {}; G[name] = m.lod.map(() => null); m.lod.forEach((l, i) => { if (!l.i) return; if (seen[l.o]) seen[l.o].push(i); else Q.push({ name, l, from: m.at + l.o, to: 0, all: seen[l.o] = [i] }); }); } await read(base + 'rooms.bin.gz', Q, 0, (k, g) => { for (const i of Q[k].all) G[Q[k].name][i] = g; }); return [models, G]; };
  lib.more = () => lib.wait ||= Promise.all([rooms(), some(false)]).then(async ([[M, G]]) => { Object.assign(man.models, M); add(M, (m, name) => G[name]); /* one to a picture: all of them at once would hold it up for a twentieth of a second */ for (let i = 0; i < L; i++) if (!EARLY[i]) for (const t of [sh.uTexA.value, sh.uTexN.value]) { t.addLayerUpdate(i); t.needsUpdate = true; await new Promise(r => setTimeout(r, 17)); } lib.rooms = true; }, e => { lib.wait = null; throw e; });
  /** People as one sees them from close by: two thirds of everything there is to fetch, and from the air nobody sees any of it. They come once the town stands, one shape after another, those first whom one meets first (tools/castle/hito.mjs). on(name): all of somebody is there. Until then whoever is near is drawn as if he were farther off */
  lib.near = on => lib.coming ||= (() => {
    const Q = Object.entries(man.models).flatMap(([name, m]) => m.lod.map((l, i) => ({ name, i, l, from: l.o, to: l.o + l.near }))).filter(q => q.l.near && !lib.geo[q.name][q.i]).sort((a, b) => a.from - b.from), left = {}; for (const q of Q) left[q.name] = (left[q.name] || 0) + 1;
    return Q.length ? read(base + 'hito.bin.gz', Q, man.hito, (k, g) => { const q = Q[k]; lib.geo[q.name][q.i] = g; if (!--left[q.name]) on(q.name); }) : Promise.resolve();
  })().catch(e => { lib.coming = null; throw e; });
  return lib;
}

/** Draws any number of placed models with distance LOD. item: {m, x, y, z, rot, s, seed, col, g} */
const _m = new THREE.Matrix4(), _f = new Float64Array(20);
export class Instances {
  /** steps: in how many of the four steps of the shadow one sees at once what has been put down. The others come round to it by themselves */
  constructor(E, lib, { lod = [115, 420], cull = 1e9, shadow = true, minPx = 1.1, cut = false, steps = 4 } = {}) { this.cut = cut; this.steps = steps; this.E = E; this.lib = lib; this.lod = lod; this.items = []; this.B = {}; this.dirty = true; this.cull = cull; this.minPx = minPx; this.doShadow = shadow; this.last = new THREE.Vector3(1e9, 0, 0); this.lq = new THREE.Quaternion(); E.hooks.push(this); this.fr = new THREE.Frustum(); }
  /** items are kept sorted by model and mirrored into flat arrays, so choosing what to draw each frame is one tight loop */
  set(items) {
    const n = {}; for (const i of items) n[i.m] = (n[i.m] || 0) + 1; for (const m in n) this.bucket(m, n[m]); let at = 0; for (const m in this.B) { const b = this.B[m]; b.i0 = b.i1 = at; at += n[m] || 0; } const o = this.items = new Array(items.length); for (const it of items) o[this.B[it.m].i1++] = it; this.list = Object.values(this.B);
    if (!(this.A?.length >= at * 8)) { const c = Math.ceil(at * 1.25) + 16; this.A = new Float32Array(c * 8); this.C = new Float32Array(c * 7); } this.dirty = true; for (const c of this.E.sc.slice(0, this.steps)) c.dirty = true;
  }
  sync() {
    const A = this.A, C = this.C, I = this.items; for (const b of this.list) { const M = b.M, r = M.r, h = M.max[1], q = Math.hypot(r, h), f = b.h / 11; for (let i = b.i0; i < b.i1; i++) { const it = I[i], s = it.s || 1, a = i * 8, c = i * 7; A[a] = it.x; A[a + 1] = it.y; A[a + 2] = it.z; A[a + 3] = it.rot || 0; A[a + 4] = s; A[a + 5] = it.seed || 0; A[a + 6] = it.col || 0; A[a + 7] = it.off ? 0 : it.g ?? 1; C[c] = it.x; C[c + 1] = it.y + h * s * .5; C[c + 2] = it.z; const R = Math.hypot(r * s, h * s * .5); C[c + 3] = R + 1; C[c + 6] = R < 4 ? R * .3 : R + 1; C[c + 4] = clamp(f * s, .22, 2.6); C[c + 5] = q * s; } }
  }
  bucket(m, cap) {
    let b = this.B[m]; if (b && b.cap >= cap) return b; const big = Math.ceil(cap * 1.25) + 4; if (b) for (const l of [...b.main, ...b.sh]) for (const q of [l, l?.cut, l?.open, l?.pre]) if (q) { q.mesh.parent.remove(q.mesh); q.g.dispose(); }
    const M = this.lib.man.models[m]; if (!M) throw new Error('model ' + m); const mk = (src, mat, scene, order = 0, from = 0, count = Infinity, with_ = null) => { if (!src) return null; const g = new THREE.InstancedBufferGeometry(); for (const k of ['aPos', 'aNrm', 'aUv', 'aMat']) g.setAttribute(k, src.getAttribute(k)); g.setIndex(src.index); g.setDrawRange(from, count); const ib = with_ ? with_.ib : new THREE.InstancedInterleavedBuffer(new Float32Array(big * 8), 8); ib.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', new THREE.InterleavedBufferAttribute(ib, 4, 0)); g.setAttribute('iB', new THREE.InterleavedBufferAttribute(ib, 4, 4)); g.instanceCount = 0; const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.visible = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = order; scene.add(mesh); return { g, ib, mesh, n: 0, a: ib.array }; };
    /* whole surfaces first and with a shader that never lets a pixel go, so that what is hidden is never coloured; what has holes after them. open: a front cut away (g > 2.5), made when there is one */
    const S = this.E.scene, lay = g => { if (!g) return null; if (this.cut) { const l = mk(g, M.mat, S, 8); l.pre = mk(g, M.pmat(), S, 1, 0, Infinity, l); return l; } const s = g.userData.solid, l = mk(g, M.solid, S, 3, 0, s); if (s < g.index.count) l.cut = mk(g, M.mat, S, 9, s, Infinity, l); l.unfold = () => l.open ||= mk(g, M.mat, S, 8); return l; };
    const G = this.lib.geo[m]; b = this.B[m] = { cap: big, M, h: Math.max(M.r * 2, M.max[1]), main: G.map(lay), sh: this.doShadow ? [G[1] && G[0].index.count < 1.8e5 ? G[0] : G[1], G[1], G[2] || G[1]].map(g => mk(g, this.cut ? M.cmat() : M.smat, this.E.shadowScene)) : [] }; return b;
  }
  flush(L) { for (const l of L) if (l) { this.lift(l); if (l.open) this.lift(l.open); } }
  lift(l) { if (!l.n && !l.mesh.visible) return; for (const q of [l, l.cut, l.pre]) if (q) { q.g.instanceCount = l.n; q.mesh.visible = l.n > 0; } if (l.n) { l.ib.clearUpdateRanges(); l.ib.addUpdateRange(0, l.n * 8); l.ib.needsUpdate = true; } }
  update() {
    const c = this.E.cam, S = this.hide?.on ? this.hide : null; if (!this.dirty && c.position.distanceToSquared(this.last) < .02 && Math.abs(c.quaternion.dot(this.lq)) > .9999995) return; if (!this.list) return; if (this.dirty) this.sync(); this.last.copy(c.position); this.lq.copy(c.quaternion); this.dirty = false; this.fr.setFromProjectionMatrix(_m.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse));
    const P = this.fr.planes, A = this.A, C = this.C, X = c.position.x, Y = c.position.y, Z = c.position.z, k = this.E.vh / (2 * Math.tan(c.fov * Math.PI / 360)) / this.minPx, K = this.E.lens || 1, l0 = (this.lod[0] * K) ** 2, l1 = (this.lod[1] * K) ** 2, far = this.cull * this.cull, F = _f; for (let i = 0; i < 5; i++) { const n = P[i].normal; F[i * 4] = n.x; F[i * 4 + 1] = n.y; F[i * 4 + 2] = n.z; F[i * 4 + 3] = P[i].constant; }
    for (const b of this.list) { const L = b.main; for (const l of L) if (l) { l.n = 0; if (l.open) l.open.n = 0; } for (let i = b.i0, e = b.i1; i < e; i++) {
      const q = i * 7, x = C[q], y = C[q + 1], z = C[q + 2], R = C[q + 3], dx = x - X, dy = y - Y, dz = z - Z, d = dx * dx + dy * dy + dz * dz, m = C[q + 6] * k; if (d > m * m || d > far || x * F[0] + y * F[1] + z * F[2] + F[3] < -R || x * F[4] + y * F[5] + z * F[6] + F[7] < -R || x * F[8] + y * F[9] + z * F[10] + F[11] < -R || x * F[12] + y * F[13] + z * F[14] + F[15] < -R || x * F[16] + y * F[17] + z * F[18] + F[19] < -R) continue; const a = i * 8; if (A[a + 7] === 0) continue; if (S && S.hides(x, 2 * y - A[a + 1] + .4, z, b.M.r * A[a + 4] + .4)) continue;
      const f = C[q + 4], ff = f * f, u = (d < l0 * ff ? L[0] : d < l1 * ff ? L[1] : L[2]) || L[1] || L[0], l = A[a + 7] > 2.5 && u.unfold ? u.unfold() : u, t = l.a, o = l.n++ * 8; t[o] = A[a]; t[o + 1] = A[a + 1]; t[o + 2] = A[a + 2]; t[o + 3] = A[a + 3]; t[o + 4] = A[a + 4]; t[o + 5] = A[a + 5]; t[o + 6] = A[a + 6]; t[o + 7] = A[a + 7];
    } this.flush(L); }
  }
  /** round the walker, where a hair's breadth counts, a thing casts the very shape that is seen: a coarser one stands above it here and there and blackens it (tools/castle: hoed earth, paving, awnings, bales) */
  shadow(i, c) {
    if (!this.doShadow || !this.list) return; const e = c.cam.matrixWorldInverse.elements, e0 = e[0], e4 = e[4], e8 = e[8], e12 = e[12], e1 = e[1], e5 = e[5], e9 = e[9], e13 = e[13], q = c.foc ? 0 : c.tx < .085 ? 1 : 2, lim = c.tx * 2.2, r = c.r, A = this.A, C = this.C;
    for (const b of this.list) { const l = b.sh[q]; for (const u of b.sh) if (u) u.n = 0; if (l) for (let i = b.i0, n = b.i1, t = l.a; i < n; i++) { const R = C[i * 7 + 5]; if (R < lim) continue; const a = i * 8, x = A[a], y = A[a + 1], z = A[a + 2], u = e0 * x + e4 * y + e8 * z + e12, v = e1 * x + e5 * y + e9 * z + e13, w = r + R; if (u > w || u < -w || v > w || v < -w || A[a + 7] === 0) continue; const o = l.n++ * 8; t[o] = x; t[o + 1] = y; t[o + 2] = z; t[o + 3] = A[a + 3]; t[o + 4] = A[a + 4]; t[o + 5] = A[a + 5]; t[o + 6] = A[a + 6]; t[o + 7] = A[a + 7]; } this.flush(b.sh); }
  }
}
