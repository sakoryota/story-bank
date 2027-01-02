// Shared GLSL. Every surface in the town is lit by the same few functions so sun, haze, snow and lantern glow agree.
export const NOISE = /* glsl */`
float hash11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
vec3 hash31(float p){ vec3 p3 = fract(vec3(p) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xxy + p3.yzz) * p3.zyx); }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
`;
/** alpha of something that sways (leaves, grass, banners): how far it went since the last picture, in pixels. The steps are fine near zero and jittered, so that slow swaying is right on average; the frame blending in engine.js reads it back */
export const WENT = /* glsl */`float went(vec2 px){ vec2 q = clamp(floor(sign(px) * sqrt(abs(px) * 200.) + ign(gl_FragCoord.xy + uFr * 3.713)) + 61., 0., 122.); return unpackHalf2x16(16384u + uint(q.x + 123. * q.y)).x; }`;

export const ENVMAP = /* glsl */`
const float PI = 3.14159265359;
vec2 dirToUv(vec3 d){ return vec2(atan(d.z, d.x) / (2. * PI) + .5, acos(clamp(d.y, -1., 1.)) / PI); }
vec3 uvToDir(vec2 uv){ float a = (uv.x - .5) * 2. * PI, t = uv.y * PI; return vec3(cos(a) * sin(t), cos(t), sin(a) * sin(t)); }
`;

/** how many rooms can stand open at once, and how long a row of their table is */
export const ROOMS = 16, ROOM_ROW = 48;
export const LIGHT_UNIFORMS = /* glsl */`
#define ROOMS ${ROOMS}
uniform vec3 uCam, uSunDir, uSunCol, uFogTint, uGlowCol;
uniform vec3 uSH[9];
uniform sampler2D uEnv, uGlow, uNoise;
uniform float uFill, uKey;         // light thrown back at a viewer standing under a roof
uniform highp sampler2DShadow uShadow;
uniform mat4 uShadowM[4];
uniform vec4 uShadowTexel;   // world size of a texel, per cascade; the first is negative while it is drawn tight round somebody
uniform vec4 uGlowRect;      // xz origin, inverse size
uniform vec4 uFog;           // density, falloff, mist density, mist top
uniform vec4 uCloudSh;       // offset xz, scale, strength
uniform float uTime, uNight, uSnow, uSunSoft, uFr, uMip;
uniform float uYoru;                                           // what is out of doors, for an eye that has got used to a dim room after dark: 1 is as it is
uniform vec4 uChat;                                            // the one we are talking to: where the face is, and how far that light is up
uniform vec4 uLit;                                             // how bright a thing must be to look white right now, whether the lamps of the room are lit, how dark it is outside, and how brightly the lanterns of a journey burn
uniform vec4 uTe[6];                                           // the lanterns people carry near whoever is on foot: where each is, and how brightly it burns
uniform vec4 uGan, uGanD;                                      // the lamp one carries: where it is and how brightly it burns; which way it points, and the cosine of its edge
uniform vec4 uRoomP[ROOMS], uRoomS[ROOMS], uRoomE[ROOMS];      // the rooms that stand open: x, z, cos, sin; half width, floor, half depth, height; how far their light is lifted for an eye outside, up to what, how far the front is out of the way, how much light falls into the street
uniform vec4 uRoomO; uniform int uRoomN;                      // a circle round them all (centre, radius squared, the same with the street before them), how many
uniform highp sampler2D uRooms;                               // one row each: what ceiling and floor throw back, then its windows as glowing rectangles, then its lamps
`;

export const LIGHTING = /* glsl */`
int gRoom = -2; float gLift = 1.;                             // the room this point is in: -1 none, -2 not asked yet
vec3 inRoom(int i, vec3 wp){ vec4 P = uRoomP[i]; vec2 d = wp.xz - P.xy; return vec3(P.z * d.x - P.w * d.y, wp.y - uRoomS[i].y, P.w * d.x + P.z * d.y); }
int roomAt(vec3 wp){ vec2 o = wp.xz - uRoomO.xy; if (dot(o, o) > uRoomO.z) return -1; for (int i = 0; i < uRoomN; i++) { vec4 s = uRoomS[i]; vec3 q = inRoom(i, wp); if (abs(q.x) < s.x + .12 && abs(q.z) < s.z + .12 && q.y > -.6 && q.y < s.w) return i; } return -1; }
bool indoors(vec3 wp){ if (gRoom == -2) gRoom = roomAt(wp); return gRoom >= 0; }
vec3 irradiance(vec3 n){
  vec3 a = max(vec3(0.), uSH[0] + uSH[1]*n.y + uSH[2]*n.z + uSH[3]*n.x + uSH[4]*(n.x*n.y) + uSH[5]*(n.y*n.z)
    + uSH[6]*(3.*n.z*n.z - 1.) + uSH[7]*(n.x*n.z) + uSH[8]*(n.x*n.x - n.y*n.y));
#ifdef BODY
  a = mix(vec3(dot(a, vec3(.30, .55, .15))), a, mix(.80, .36, uNight)) * BODY;   // on somebody we look at the eye takes the blue of the sky for white, and the ground and walls about throw light back
#endif
  return a;
}
float pcf(vec2 uv, float z, vec2 lo, vec2 hi){
  // 5x5 tent filter from 9 hardware-filtered taps
  const float S = 4096.; vec2 st = uv * S; vec2 b = floor(st + .5); vec2 f = st + .5 - b; b = (b - .5) / S;
  float s = f.x, t = f.y;
  float u0 = 4. - 3.*s, u1 = 7., u2 = 1. + 3.*s, a0 = (3. - 2.*s)/u0 - 2., a1 = (3. + s)/u1, a2 = s/u2 + 2.;
  float v0 = 4. - 3.*t, v1 = 7., v2 = 1. + 3.*t, c0 = (3. - 2.*t)/v0 - 2., c1 = (3. + t)/v1, c2 = t/v2 + 2.;
  float r = 0.;
  #define TAP(w, o) r += (w) * texture(uShadow, vec3(clamp(b + (o) / S, lo, hi), z));
  TAP(u0*v0, vec2(a0,c0)) TAP(u1*v0, vec2(a1,c0)) TAP(u2*v0, vec2(a2,c0))
  TAP(u0*v1, vec2(a0,c1)) TAP(u1*v1, vec2(a1,c1)) TAP(u2*v1, vec2(a2,c1))
  TAP(u0*v2, vec2(a0,c2)) TAP(u1*v2, vec2(a1,c2)) TAP(u2*v2, vec2(a2,c2))
  #undef TAP
  return r / 144.;
}
#ifndef CLOSE_BIAS
#define CLOSE_BIAS .004
#endif
#ifndef FAR_BIAS   /* houses throw the shadow of a plainer house than the one that is drawn; the ground throws its own, and what stands on it must not seem to hover */
#define FAR_BIAS .16
#endif
#ifdef CLOSE
/** how much of a disc of radius r (on the map) is open to the sun: another turn of the same few points every frame */
float ring(vec2 uv, float z, float r, vec2 lo, vec2 hi, float n, float a){ float s = 0.; vec2 d = vec2(cos(a + 1.19998), sin(a + 1.19998)) * r * inversesqrt(n); for (float i = .5; i < n; i++) { s += texture(uShadow, vec3(clamp(uv + d * sqrt(i), lo, hi), z)); d = vec2(-.737367 * d.x - .675492 * d.y, .675492 * d.x - .737367 * d.y); } return s / n; }
/** the sun is no point. What stands off by a finger throws a sharp shadow, by a forearm a softer one, and a roof or a neighbour one that has no edge at all. tx: metres to a texel, p.z - zb: just off the surface */
float gBlur = 0.;   // skin: the light that has gone in under it blurs even the shadow of a nose, by this much (metres), and never by less than hides the points of the map
/** the map knows only what comes first on the way from the sun. Where that is the leaf of a far tree it cannot tell whether there is a roof under it: there the points round about are asked, which see past the leaf. sky: how much is open to all that is far away; far, near: how many of the points right here see past what is far, and past everything; round: the same as near for the wider ring of sky */
float under(float sky, float far, float near, float round){ return sky * mix(min(round / sky, 1.), min(near / max(far, .01), 1.), smoothstep(0., .4, far)); }
uniform float uAway;   // 1: a few steps away, where the width of the map's own points is softness enough
float softSun(vec3 p, vec2 uv, vec2 o, float tx, float zb){
  float m = 1. / (2048. * tx + 1800.), q = 1. / (4096. * tx), a = ign(gl_FragCoord.xy + 5.588 * uFr) * 6.2832, z0 = p.z - zb, z1 = p.z - .09 * m, z2 = p.z - .40 * m, b = max(gBlur * q, 1.8 / 4096.); vec2 lo = o + 2.5 / 4096., hi = o + .5 - 2.5 / 4096.;
  float z3 = p.z - 9. * m, sky = ring(uv, z3, .24 * q, lo, hi, 9., a); if (sky < .002) return 0.;      // a house along the street has all of the sun already; the edge of its shadow is as wide as a hand is long
  if (uAway > .5) { float s = gBlur > 0. ? ring(uv, z0, b, lo, hi, 12., .4) : pcf(uv, z0, lo, hi); return sky > .998 ? s : under(sky, pcf(uv, z3, lo, hi), s, ring(uv, z2, .24 * q, lo, hi, 9., a)); }
  float far = ring(uv, z2, .046 * q, lo, hi, 10., a); if (sky < .998) far = under(sky, ring(uv, z3, .046 * q, lo, hi, 10., a), far, ring(uv, z2, .24 * q, lo, hi, 9., a)); if (far < .002) return 0.;
  if (ring(uv, z0, .024 * q, lo, hi, 9., a + 1.3) > .998) return far;                                 // and here nothing stands near enough to throw an edge
  float mid = max(ring(uv, z2, .024 * q, lo, hi, 8., a) - ring(uv, z1, .024 * q, lo, hi, 8., a), 0.), touch = gBlur > 0. ? ring(uv, z1, b, lo, hi, 26., .4) - ring(uv, z0, b, lo, hi, 26., .4) : pcf(uv, z1, lo, hi) - pcf(uv, z0, lo, hi);
  return max(far - mid - max(touch, 0.), 0.); }
#endif
/** In a wood the map round somebody is drawn without the trees that stand off: each would lie over the whole of it with every one of its leaves. Their shade is looked up in the next map, past all that is within two paces, which the first one has. uShadowTexel[1] is negative then */
float crowns(vec3 wp){
  float tx = abs(uShadowTexel[1]); vec3 p = (uShadowM[1] * vec4(wp, 1.)).xyz; vec2 q = abs(p.xy); if (max(q.x, q.y) > .97 || p.z > 1.) return 1.; vec2 o = vec2(.5, 0.), uv = p.xy * .25 + .25 + o, lo = o + 2.5 / 4096., hi = o + .5 - 2.5 / 4096.; float z = p.z - 2.2 / (2048. * tx + 1800.);
#ifdef CLOSE
  return ring(uv, z, .06 / (4096. * tx), lo, hi, 9., ign(gl_FragCoord.xy + 5.588 * uFr) * 6.2832);
#else
  return pcf(uv, z, lo, hi);
#endif
}
float sunShadow(vec3 wp, vec3 n){
  float ndl = clamp(dot(n, uSunDir), 0., 1.), lit = 0., left = 1.; bool tight = uShadowTexel[0] < 0.;
  for (int i = 0; i < 4; i++) {
    float tx = abs(uShadowTexel[i]);
    vec3 p = (uShadowM[i] * vec4(wp + n * tx * (1.2 + 2.2 * (1. - ndl)), 1.)).xyz;
    vec2 q = abs(p.xy); float e = max(q.x, q.y);
    if (e < .985 && p.z < 1.) {
      vec2 o = vec2(float(i & 1), float(i >> 1)) * .5;
      float zb = min(.0004, (tx * 2. + (i == 0 && tight ? CLOSE_BIAS : gRoom >= 0 ? .012 : FAR_BIAS)) / (2048. * tx + 1800.));   // metres to depth: what touches must cast onto what it touches
      vec2 uv = p.xy * .25 + .25 + o; float s;
#ifdef CLOSE
      if (i == 0 && tight) s = softSun(p, uv, o, tx, zb); else
#endif
      if (i < 2) s = pcf(uv, p.z - zb, o + 2.5/4096., o + .5 - 2.5/4096.); else { const vec2 g = vec2(.75, -.75) / 4096.; float z = p.z - zb; s = .25 * (texture(uShadow, vec3(uv + g.xx, z)) + texture(uShadow, vec3(uv + g.xy, z)) + texture(uShadow, vec3(uv + g.yx, z)) + texture(uShadow, vec3(uv + g.yy, z))); }
      if (i == 0 && tight && uShadowTexel[1] < 0. && s > .004) s *= crowns(wp); if (i == 3) s = mix(s, 1., smoothstep(.82, .985, e)); float k = i == 0 && tight ? smoothstep(.70, .96, e) : i < 3 ? smoothstep(.90, .98, e) : 0.; lit += left * (1. - k) * s; left *= k; if (left < .004) return lit;      // one map melts into the next: a line where it stopped would wander over roofs and trees with every step
    }
  }
  return lit + left;
}
/** is the sun out at this place, give or take a hand's breadth: four looks at the first of the wider maps that holds it */
float sunAbout(vec3 wp){ for (int i = uShadowTexel[0] < 0. ? 1 : 0; i < 4; i++) { vec3 p = (uShadowM[i] * vec4(wp, 1.)).xyz; vec2 q = abs(p.xy); if (max(q.x, q.y) < .97 && p.z < 1.) { vec2 uv = p.xy * .25 + .25 + vec2(float(i & 1), float(i >> 1)) * .5; const vec2 g = vec2(1.5, -1.5) / 4096.; float z = p.z - .0004; return .25 * (texture(uShadow, vec3(uv + g.xx, z)) + texture(uShadow, vec3(uv + g.xy, z)) + texture(uShadow, vec3(uv + g.yx, z)) + texture(uShadow, vec3(uv + g.yy, z))); } } return 1.; }
float cloudShade(vec3 wp){
  vec2 p = (wp.xz + uSunDir.xz / max(uSunDir.y, .12) * (1400. - wp.y)) * uCloudSh.z + uCloudSh.xy;
  float n = texture(uNoise, p).r * .62 + texture(uNoise, p * 2.7 + .3).g * .38;
  return 1. - uCloudSh.w * smoothstep(.46, .66, n);
}
/** how much of the sun comes to a place, past roofs and clouds */
float sunAt(vec3 wp, vec3 n){ float s = sunShadow(wp, n); return s > 0. ? s * cloudShade(wp) : 0.; }
#ifdef OPEN_AIR   /* the ground itself never lies in a room, and has no texture unit to spare for one */
vec3 roomLight(vec3 wp, vec3 n){ return vec3(0.); } vec3 roomMirror(vec3 wp, vec3 r, float rough){ return vec3(0.); }
#else
#define ROW(j) texelFetch(uRooms, ivec2(j, gRoom), 0)
/** a rectangle seen from c before its middle, u and v half its width and height: the sum over its four edges of the arc each spans, laid across it (Heitz and others, linearly transformed cosines). Written out for a u that is level and a v that is upright, all four edges at once */
vec3 pane(vec3 c, vec2 u, float h){ float cc = dot(c, c), uu = dot(u, u), hh = h * h, p = 2. * dot(c.xz, u), q = 2. * c.y * h; vec4 I = inversesqrt(cc + uu + hh + vec4(-p - q, p - q, p + q, q - p)), W = I * I.yzwx, x = (cc + vec2(hh - uu, uu - hh).xyxy + vec4(-q, p, q, -p)) * W, y = abs(x), v = (.8543985 + (.4965155 + .0145206 * y) * y) / (3.4175940 + (4.1616724 + y) * y), g = 2. * W * mix(.5 * inversesqrt(max(1. - x * x, 1e-6)) - v, v, step(0., x)); float a = g.x - g.z, b = g.y - g.w, s = g.x + g.y + g.z + g.w; return vec3(c.y * u.y * a - (c.z * b + u.y * s) * h, (c.z * u.x - c.x * u.y) * a, (c.x * b + u.x * s) * h - c.y * u.x * a); }
/** light arriving at a point of the room: rectangles by their edges, lamps by distance, the rest from ceiling and floor */
vec3 roomLight(vec3 wp, vec3 n){
  vec4 A = ROW(0), B = ROW(1); vec3 e = mix(B.rgb, A.rgb, n.y * .5 + .5); int np = int(A.w), nl = int(B.w);
  for (int i = 0; i < np; i++) { vec4 P = ROW(2 + i * 3); vec3 c = P.xyz - wp, F = pane(c, ROW(3 + i * 3).xy, P.w); if (dot(F, c) < 0.) F = -F; float L = length(F); e += ROW(4 + i * 3).rgb * max((L * L + dot(F, n)) / (L + 1.), 0.); }
  for (int i = 0; i < nl; i++) { vec4 P = ROW(26 + i * 2), C = ROW(27 + i * 2); vec3 d = P.xyz - wp; float l = dot(d, d); e += C.rgb * clamp(dot(n, d) * inversesqrt(l) * .84 + .16, 0., 1.) / (l + P.w * P.w + .02); }
  vec4 E = uRoomE[gRoom]; if (E.x > .001) { gLift = pow(max(E.y / max(dot(e, vec3(.30, .55, .15)), 1e-6), 1.), E.x); e *= gLift; }   // an eye out in the sun would see no more than a dark hole
  return e;
}
/** what a polished thing in the room mirrors */
vec3 roomMirror(vec3 wp, vec3 r, float rough){
  vec4 A = ROW(0), B = ROW(1); vec3 c = mix(B.rgb, A.rgb, r.y * .5 + .5) * .62; float k = rough * rough * 1.5 + .012; int np = int(A.w), nl = int(B.w);
  for (int i = 0; i < np; i++) { vec4 P = ROW(2 + i * 3); vec3 U = ROW(3 + i * 3).xyz, o = P.xyz - wp; vec2 N = vec2(-U.y, U.x); float q = dot(r.xz, N), t = dot(o.xz, N) / (abs(q) < 1e-4 ? 1e-4 : q); if (t < 0.) continue; float w = k * t + 1e-5; vec2 s = clamp((vec2(U.z, P.w) + w - abs(vec2(dot(r.xz * t - o.xz, U.xy) / U.z, r.y * t - o.y))) * (.5 / w), 0., 1.); s *= s * (3. - 2. * s); c = mix(c, ROW(4 + i * 3).rgb, s.x * s.y * min(1., U.z * P.w / (w * w + 1e-4) * .7)); }
  for (int i = 0; i < nl; i++) { vec3 d = ROW(26 + i * 2).xyz - wp; float l = length(d); c += ROW(27 + i * 2).rgb / (l * l + .1) * exp((dot(r, d) / l - 1.) / (rough * rough * .35 + .004)) * .35 / (rough + .1); }
  return c * mix(1., gLift, .7);
}
#endif
vec3 envSpec(vec3 r, float rough){ return textureLod(uEnv, dirToUv(r), sqrt(rough) * 6.2).rgb; }
float ggx(float a2, float nh){ float d = nh*nh*(a2 - 1.) + 1.; return a2 / (PI * d * d); }
/** light from the open fronts lying on the street before them */
vec3 spill(vec3 wp, vec3 n){
  vec2 o = wp.xz - uRoomO.xy; vec3 c = vec3(0.); if (dot(o, o) > uRoomO.w) return c;
  for (int i = 0; i < uRoomN; i++) { float e = uRoomE[i].w; if (e < .001) continue; vec3 q = inRoom(i, wp); vec4 s = uRoomS[i], P = uRoomP[i]; float z = q.z - s.z; if (z < .0 || z > 9. || q.y > 5.) continue; float f = max(-dot(n.xz, P.wz), 0.); c += vec3(1., .66, .36) * e * smoothstep(s.x + .2 + z * .8, s.x - .7 - z * .1, abs(q.x)) * (n.y > .5 ? 1. / (1. + z * z * .55) : f / (1. + z * z * .16)) * smoothstep(5., 2.2, q.y); }
  return c;
}
#ifdef BODY
vec4 gLamp = vec4(0., 1., 0., -1.);
/** which way the nearest lanterns are from here, and how one-sided their light is: the map of lamplight grows brighter towards them */
vec4 lampSide(vec2 q){
  if (gLamp.w < 0.) { vec2 e = 1.8 * uGlowRect.zw; float a = textureLod(uGlow, q + vec2(e.x, 0.), 0.).r, b = textureLod(uGlow, q - vec2(e.x, 0.), 0.).r, c = textureLod(uGlow, q + vec2(0., e.y), 0.).r, d = textureLod(uGlow, q - vec2(0., e.y), 0.).r; vec2 g = vec2(a - b, c - d); float k = length(g); gLamp = k > 1e-4 ? vec4(normalize(vec3(g.x / k, .42, g.y / k)), smoothstep(.02, .40, k / ((a + b + c + d) * .25 + .02))) : vec4(0., 1., 0., 0.); }
  return gLamp;
}
#endif
/** the lanterns carried about by those who pass: the nearest to the eye first, and nothing after the first that is out */
vec3 borne(vec3 wp, vec3 n){ vec3 c = vec3(0.); for (int i = 0; i < 6; i++) { if (uTe[i].w < .004) break; vec3 d = uTe[i].xyz - wp; float r = dot(d, d); if (r > 36.) continue; c += uTe[i].w * (clamp(dot(n, d) * inversesqrt(r + .01), -1., 1.) * .54 + .46) * smoothstep(36., 5., r) / (1.6 + r * .78); }
#ifdef BODY
  return c * 1.25;   // whoever carries one is lit from the waist, not floodlit
#else
  return c * 2.05;
#endif
}
vec3 lanternGlow(vec3 wp, vec3 n){
  vec2 q = (wp.xz - uGlowRect.xy) * uGlowRect.zw;
  if (uNight < .01 || min(q.x, q.y) < 0. || max(q.x, q.y) > 1.) return vec3(0.);
  vec4 g = textureLod(uGlow, q, 0.);          // rgb light, a = ground height / 128
  float h = wp.y - g.a * 128.;
  float up = exp(-max(h - 1.6, 0.) * .30), f = .62 + .38 * abs(n.y - .2);
#ifdef BODY
  vec4 s = lampSide(q); float w = clamp(dot(n, s.xyz) * .62 + .38, 0., 1.); f = mix(mix(.46, .94, smoothstep(-.7, .7, n.y)), .16 + 1.85 * w * w, .85 * s.w);   // a body turns one side to the lamp and the other away from it
#endif
  return mix(g.rgb, g.rgb * g.rgb * 1.55, clamp(uKey * 6., 0., 1.)) * up * f * uGlowCol + borne(wp, n) * uGlowCol * uNight + spill(wp, n) * uNight;   // from the street the lanterns make pools of light, not a floodlit town
}
float lum(vec3 c){ return dot(c, vec3(.30, .55, .15)); }
/** near a lantern the shadow of the moon is washed out: left alone it would be the brownest thing in a blue street */
float melt(float sh, vec3 lamp){ if (uNight < .01) return sh; float a = lum(lamp); return mix(sh, .55, a / (a + lum(uSunCol) * .16 + 1e-6)); }
float gOpen = -1.;
/** does the sun reach the ground about here? only then does the ground throw light back up at a body (a stage has light of its own) */
float opened(vec3 wp){ if (gOpen < 0.) gOpen = mix(sunAbout(wp + uSunDir * .95) * cloudShade(wp), 1., smoothstep(.2, .4, uKey)); return gOpen; }
/** how far the light held up in a talk is a lantern: out of doors, after dark */
float torch(vec3 wp){ return indoors(wp) ? 0. : uLit.z; }
/** the light held up to whoever we are talking to: soft, from beside us and a little above, and a paler one behind the shoulder. Out of doors after dark it is a lantern: warm, and strong enough to read a face by. The moon alone left every face blue and grey. bask(): what stands in full sun needs none of it; held up there all the same it bleached every face at noon as white as paper: times gHeld, therefore */
float gHeld = 1.; void bask(float sun){ gHeld = uLit.x / (uLit.x + 2.4 * sun); }
vec3 held(vec3 wp, vec3 n){ if (uChat.w < .01) return vec3(0.); float k = uChat.w * smoothstep(1.20, .30, distance(wp, uChat.xyz)); if (k < .005) return vec3(0.); vec3 to = normalize(uCam - uChat.xyz), sd = normalize(vec3(to.z, 0., -to.x)); float a = clamp(dot(n, normalize(to * .60 + sd * .62 + vec3(0., .50, 0.))) * .74 + .26, 0., 1.), b = max(dot(n, normalize(vec3(0., .42, 0.) - to * .70 - sd * .60)), 0.); float e = torch(wp); return (a * a * mix(vec3(1.02, .93, .82), vec3(1.34, .88, .50), e) * .62 * (1. + 5. * e) + b * vec3(.86, .93, 1.) * .50) * uLit.x * k; }
/** the round pool of light from the lamp in one's belt, and on a journey the glow about those who go along. It has no shadows of its own; what lies behind a wall is far enough down the beam to pass */
vec3 gando(vec3 wp, vec3 n){ if (uGan.w < .004) return vec3(0.); vec3 d = uGan.xyz - wp; float r = length(d); if (r > 60.) return vec3(0.); d /= max(r, .05); vec3 by = vec3(0.); if (uLit.w > .004 && r < 17.) { vec3 q = uGan.xyz + vec3(0., 1.25, 0.) - wp; float s = length(q); by = vec3(1., .68, .40) * (uLit.w * (clamp(dot(n, q) / max(s, .05), -1., 1.) * .44 + .56) * 3.3 * (1. - .40 * max(n.y, 0.)) /* it is there for the faces, not for the ground */ / (1. + s * s * .085) * smoothstep(17., 5., s) * uLit.x); } float c = dot(-d, uGanD.xyz), k = smoothstep(uGanD.w, .965, c) * (.80 + .20 * smoothstep(.955, .975, c) * smoothstep(.992, .975, c)) * smoothstep(60., 26., r); return by + vec3(1., .71, .41) * (uGan.w * k * clamp(dot(n, d) * .56 + .44, 0., 1.) * 11. / (1. + r * r * .011) * uLit.x); }
#ifndef SHEEN
#define SHEEN 1.   /* leaves turn every way at once: a crown never shines at a low sun as a wall or a sheet of paper does. See flora.js */
#endif
/** Near by, all the light that comes to a point is asked for in one place, before whatever is there answers to it (gather, in folk.js). A driver writes a function out again wherever it is called from. While skin, hair, cloth, straw and steel each asked for themselves, a computer that met that shader for the first time stood still over it for two seconds and a half, and there were eight like it. sun: how much of it comes through; lamp: from the lanterns about; sky: from above and all round, or from the windows and walls of a room; hand: the light held up in a talk; torch: the lamp in one's belt; mirror: what a smooth thing there would show; open: does the sun reach the ground */
#ifdef CLOSE
struct Light { float sun, open; vec3 lamp, sky, hand, torch, mirror; }; Light gL;
#define ASK(it, else_) gL.it
#else
#define ASK(it, else_) else_
#endif
vec3 shade(vec3 alb, float rough, float metal, float ao, vec3 n, vec3 v, vec3 wp, float trans){ bool in_ = indoors(wp); ao = mix(ao, max(ao, .62), uFill * smoothstep(16., 3., distance(uCam, wp)));
  vec3 l = uSunDir, h = normalize(l + v); float nl = dot(n, l); float sh = nl > -trans * .5 - .001 ? ASK(sun, sunAt(wp, n)) : 0.; vec3 lamp = in_ ? vec3(0.) : ASK(lamp, lanternGlow(wp, n)); sh = melt(sh, lamp);
  float nv = clamp(dot(n, v), .02, 1.), nh = clamp(dot(n, h), 0., 1.), vh = clamp(dot(v, h), 0., 1.);
  float wrap = clamp((nl + trans * .5) / (1. + trans * .5), 0., 1.);
  vec3 f0 = mix(vec3(.04), alb, metal), dif = alb * (1. - metal);
  float a = max(rough * rough, .015), a2 = a * a, k = a * .5;
  float vis = .25 / ((nv * (1. - k) + k) * (max(nl, 0.) * (1. - k) + k));
  vec3 F = f0 + (1. - f0) * pow(1. - vh, 5.);
  vec3 sun = uSunCol * sh; bask(lum(sun) * wrap / PI);
  vec3 c = sun * (dif * wrap / PI + F * SHEEN * min(ggx(a2, nh) * vis, 40.) * max(nl, 0.)) + (ASK(hand, held(wp, n)) * gHeld * (1. - .55 * smoothstep(.22, .75, lum(dif))) + (in_ ? vec3(0.) : ASK(torch, gando(wp, n)) * (1. - .56 * smoothstep(.12, .42, lum(dif))) /* a sandy road by lamplight is no sheet of paper */)) * dif * ao;
  c += sun * dif * (abs(trans - .5) < .01 ? vec3(1.04, 1., .88) : vec3(1.05, 1.1, .55)) * trans * pow(clamp(dot(-v, normalize(l + n * .35)), 0., 1.), 3.) * .55 / PI;
  if (in_) {
    c += ASK(sky, roomLight(wp, n)) * dif * ao; vec3 r = reflect(-v, n); float fr = pow(1. - nv, 5.); c += ASK(mirror, roomMirror(wp, r, rough)) * mix(f0, max(f0, vec3(1. - rough)), fr) * mix(1., ao, .6); return c;
  }
  c += ASK(sky, irradiance(n)) * dif * ao;
  if (uKey > .01) { float r = smoothstep(24., 6., distance(uCam, wp)); if (r > .001) c += uSunCol * max(uSunDir.y, 0.) * dif * uKey * r * ASK(open, opened(wp)) * clamp(1. - n.y, 0., 1.) * (.3 + .7 * nv) / PI; }   // sunlit ground throws light back up into faces near the viewer
  vec3 r = reflect(-v, n); float hz = clamp(1. + r.y * 1.6, 0., 1.);
  vec2 ab = vec2(-1.04, 1.04) * (min((1. - rough) * (1. - rough), exp2(-9.28 * nv)) * (1. - rough) + (-.0275 * rough + .0425)) + vec2(1.04 - .572 * rough, -.04 + .022 * rough);
  ab.x = clamp(ab.x - .0, 0., 1.);
  vec3 es = ASK(mirror, envSpec(r, rough)); es = mix(es, vec3(lum(es)), .86 * smoothstep(.28, .62, rough) * (1. - uNight));
  c += es * (f0 * ab.x * .78 + clamp(ab.y, 0., 1.)) * hz * ao;
  c += lamp * dif * ao;
  return c;
}
float fogOD(float k, float y0, float y1, float d){
  float dy = (y1 - y0) * k, e0 = exp(-max(y0, -40.) * k);           // both ends as they are: the ratio form overflows from high up
  return d * (abs(dy) < 1e-3 ? e0 : (e0 - exp(-max(y1, -40.) * k)) / dy);
}
vec3 haze(vec3 c, vec3 wp){
  vec3 to = wp - uCam; float d = length(to); vec3 dir = to / d;
  float od = uFog.x * fogOD(uFog.y, uCam.y, wp.y, d);
  vec3 T = exp(-od * vec3(.62, .86, 1.28));
  vec3 sky = textureLod(uEnv, dirToUv(normalize(vec3(dir.x, max(dir.y, 0.) + .05, dir.z))), 3.6).rgb;
  float mu = max(dot(dir, uSunDir), 0.);
  vec3 ins = sky * uFogTint + uSunCol * (.010 * pow(mu, 6.) + .0035);
  c = c * T + ins * (1. - T);
  if (uFog.z > 0.) {                          // low mist lying in the valley, over water and paddies
    float m = uFog.z * fogOD(.060, uCam.y - uFog.w, wp.y - uFog.w, d) * smoothstep(15., 260., d), n = 0.; vec3 s = dir * min(d, 1500.);   // read along the way there, not where it ends: a tree and the slope behind it stand in the same mist. Height counts as well as place, or every bank would stand up in columns
    for (int i = 1; i < 4; i++) { vec3 q = uCam + s * (float(i) * .26 + .04); n += texture(uNoise, q.xz * .00085 + vec2(uTime * .0006, q.y * .0042)).r * .65 + texture(uNoise, q.xz * .0023 + vec2(q.y * .0085, -uTime * .0009)).g * .35; }
    m = min(m, 40.) * mix(.55, 1.45, smoothstep(.36, .64, n / 3.)); float tm = max(exp(-m / (1. + m * .26)), .06);   /* it never quite closes: a ship a few hundred metres out shows her hull as well as her masts */
    c = mix(sky * 1.02 * uFogTint + uSunCol * .012, c, tm);
  }
  return uYoru < .999 && !indoors(wp) ? c * uYoru : c;
}
void snowCover(inout vec3 alb, inout float rough, vec3 n, vec3 wp, float hold){
  if (uSnow < .01) return;
  float k = texture(uNoise, wp.xz * .021).r * .5 + texture(uNoise, wp.xz * .16).g * .3 + .1;
  float s = smoothstep(.72 - uSnow * .30, .88 - uSnow * .26, n.y * (.72 + .4 * k)) * hold;
  alb = mix(alb, vec3(.64, .68, .74), s * min(1., uSnow * 1.2)); rough = mix(rough, .78, s);
}
`;

/** what the last frame shows where a ray from wp along R comes down again; w: how much to trust it */
export const MIRROR = /* glsl */`uniform sampler2D uHist; uniform mat4 uPrevVP;
#define SIDE(u) vec2(clamp((u).x, .003, .997), (u).y)
/* what lies along R from wp, in the last picture; w: how much of it was found. The ray is walked in equal steps of the screen, each asking whether the thing drawn there stands between its last depth and this one, so that a post or a beam is met wherever it is. Where the ray goes behind a rail it is held to have gone in there, and meets what shows on the other side; where it leaves by the side it slides along the edge, for the wall or the wood there surely goes on. Whatever reaches past the top edge is taken to go on upward for a while, or the wood behind a paddy would end in a straight line with the sky under it; and a ray that leaves there behind what the picture shows has gone into the hillside somewhere on the way, not into the sky.
What lies farther off than a stone's throw is read where the ray ends, however short its last step was, and over the whole span that ripples too small to draw throw it up and down (spread): the rim of a mirrored hill is as soft as the water makes it, never cut out with scissors */
#define FAR_OFF 140.
vec4 mirror(vec3 wp, vec3 R, float d, float spread){ vec4 a = uPrevVP * vec4(wp, 1.), b = uPrevVP * vec4(R, 0.); if (a.w < .05) return vec4(0.);
  vec4 s1 = vec4(1.6 * a.w - a.x, 1.6 * a.w + a.x, a.w - a.y, a.w + a.y), s2 = vec4(1.6 * b.w - b.x, 1.6 * b.w + b.x, b.w - b.y, b.w + b.y); float T = 2e5; for (int i = 0; i < 4; i++) if (s2[i] < 0.) T = min(T, -s1[i] / s2[i]); if (b.w < 0.) T = min(T, (.05 - a.w) / b.w); if (T <= 0.) return vec4(0.);
  vec4 e = a + b * T; vec2 u0 = a.xy / a.w * .5 + .5, du = e.xy / e.w * .5 + .5 - u0; float k0 = 1. / a.w, dk = 1. / e.w - k0, j = ign(gl_FragCoord.xy + uFr * 5.588238), lo = 0., wl = a.w, n = d < 90. ? 44. : 24., off = 2e5;
  for (float i = 0.; i < n; i++) { float s = (i + j + .02) / n; if (s > 1.) break; float w = 1. / (k0 + dk * s), z = textureLod(uHist, SIDE(u0 + du * s), 0.).a, t = wl - .25 - wl * .004; if (z >= w) { lo = s; wl = w; } else if (z > t) { float hi = s; for (int k = 0; k < 5; k++) { float m = (lo + hi) * .5, y = textureLod(uHist, SIDE(u0 + du * m), 0.).a; if (y < 1. / (k0 + dk * m) && y > t) hi = m; else lo = m; } vec2 u = SIDE(u0 + du * hi); vec4 c = textureLod(uHist, u, 0.); /* between somebody and what lies behind them the picture blends the two distances, and the ray met a thing that is not there: a dotted line stood on the water on either side of whoever was in it */ if (abs(texelFetch(uHist, ivec2(u * vec2(textureSize(uHist, 0))), 0).a - c.a) > .03 * c.a) continue; if (c.a < FAR_OFF || b.w <= 0.) return vec4(c.rgb, smoothstep(0., .012, u.y)); off = (c.a - a.w) / b.w; break; } }
  if (b.w <= 0.) return vec4(0.); vec2 u = u0 + du;
  if (u.y < .99 || off < 1e5) { vec4 sum = vec4(0.); float all = 0., x = ign(gl_FragCoord.yx + uFr * 3.713) - .5; for (float k = -2.5; k < 3.; k++) { vec4 q = a + (b + uPrevVP[1] * (k + x) * spread * .5) * off; vec2 v = SIDE(q.xy / q.w * .5 + .5); v.y = clamp(v.y, .002, .985); vec4 c = textureLod(uHist, v, 0.); if (c.a < FAR_OFF) { v.x += v.x + x * .1 > .9 || x < 0. && v.x > .1 ? -.06 : .06; c = textureLod(uHist, v, 0.); }   /* somebody stands before it: look past them */
      if (c.a < FAR_OFF) continue; float w = 3.5 - abs(k); all += w; if (c.a < 5e4) sum += vec4(c.rgb, 1.) * w; } return all > 0. ? vec4(sum.rgb / max(sum.a, 1e-4), sum.a / all) : vec4(0.); }
  u = vec2(clamp(u.x + (j - .5) * .09, .01, .99), .985 - .05 * fract(j * 7.3)); vec4 c = textureLod(uHist, u, 0.); float t = (c.a - a.w) / b.w; if (c.a > 5e4 || t < 0.) return vec4(0.); float over = (a.y + b.y * t) / c.a * .5 - .5; return vec4(c.rgb, smoothstep(.34, .05, over) * smoothstep(.02, .30, t / T)); }`;
/** where the front of an opened house has been taken out: how much of a point of its outside is gone. L: what it is made of */
/** oiled paper stretched over split bamboo (tools/castle/forms.py, paper). w: which of its 48 ribs, and how far from the middle; whoever looks up into it has the sun behind it */
export const PAPER = /* glsl */`void oil(vec2 w, vec3 dye, vec3 n, vec3 wp, out vec3 alb, out float rough, out vec3 g, out vec3 thru){   /* g: the way it faces between its ribs; thru: what comes through it from behind */
  float s = .131 * max(w.y, .02), x = fract(w.x + .5) - .5, e = fwidth(w.x), aa = e * s * .7 + 1e-5, near = smoothstep(.9, .25, e), side = n.y > 0. ? 1. : -1., rib = smoothstep(.0022 + aa, max(.0022 - aa, 0.), abs(x) * s) * min(1., .0044 / aa), fib = texture(uNoise, vec2(w.x * .19, w.y * 1.7)).g, fine = texture(uNoise, vec2(w.x * .9, w.y * 11.)).b;
  vec3 a = dFdx(wp), b = dFdy(wp), T = cross(b, n) * dFdx(w.x) + cross(n, a) * dFdy(w.x); T /= max(length(T), 1e-9); g = normalize(n + T * side * sign(x) * (.5 - abs(x)) * .55 * near); alb = dye * mix(.80, 1.08, fib) * mix(.93, 1.06, fine) * (1. - .22 * rib); rough = .50 - .12 * fib;
  vec3 lum_ = vec3(dot(dye, vec3(.3, .55, .15))), deep = mix(lum_, dye, 1.10) * vec3(1.05, .98, .82); float sn = uSnow * smoothstep(.34, .62, abs(n.y) * (.70 + .5 * texture(uNoise, wp.xz * .9).g)) * (.80 + .20 * fine);
  thru = max(deep, 0.) * .62 * mix(1., .16, smoothstep(.0040 + aa, max(.0030 - aa, 0.), abs(x) * s) * min(1., .007 / aa)) * mix(.74, 1.16, fib) * mix(.9, 1.08, fine);
  if (sn > .004) { if (n.y > 0.) { alb = mix(alb, vec3(.64, .68, .74), sn); rough = mix(rough, .78, sn); g = normalize(mix(g, n, .6 * sn)); } thru *= 1. - .82 * sn; } }   /* snow on the paper: white from above, dark from below */
vec3 oiled(vec2 w, vec3 dye, float ao, vec3 n, vec3 v, vec3 wp){ vec3 alb, g, thru, q = -n, t = irradiance(q); float rough, up = dot(q, uSunDir); oil(w, dye, n, wp, alb, rough, g, thru); if (up > 0.) t += uSunCol * up / PI * sunAt(wp + q * .07, q); return shade(alb, rough, 0., ao, g, v, wp, 0.) + thru * t; }`;
export const CUTAWAY = /* glsl */`float cutaway(vec3 wp, float L){ vec2 o = wp.xz - uRoomO.xy; if (dot(o, o) > uRoomO.w) return 0.; for (int i = 0; i < uRoomN; i++) { vec4 s = uRoomS[i]; vec3 q = inRoom(i, wp); float z = q.z - s.z; if (abs(q.x) > s.x || q.y < -.5 || z < -2. * s.z || z > 1.2) continue; if (z < .03 ? q.y < s.w : z < .36 ? q.y < min(s.w + .02, 2.50) : z < .62 ? q.y < 1.2 || L == 15. && q.y < 2.6 : L == 15. && q.y < 2.6) return uRoomE[i].z; } return 0.; }`;
/** a picture on a surface, read as finely as the canvas shows it: the scene is drawn with fewer points, and the frames that follow bring in what lies between them */
const PIC = `vec4 pic(sampler2DArray s, vec3 u){ return texture(s, u, uMip); }`;
export const SURFACE = `precision highp float;\nprecision highp sampler2DArray;\n${ENVMAP}${NOISE}${LIGHT_UNIFORMS}${PIC}${LIGHTING}`;
