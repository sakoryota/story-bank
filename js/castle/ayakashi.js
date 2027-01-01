// The seven that came of words nobody said. They are ink: no model is packed for them, each is a formula for how far a point is from its skin, and the light of the night falls on that.
// Who they are and what sends them off is js/40; here they stand up, swell while it is silent, are cut, and go up as gold.
import { THREE, raw, clamp, lerp, smooth } from './engine.js';
import { SURFACE } from './glsl.js';

// ---------------------------------------------------------------- shapes
/** metres, y up, facing +z, the ground at 0. uSwell: how long it has been silent, 0 to 1 */
const TOOLS = /* glsl */`
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float smax(float a, float b, float k){ return -smin(-a, -b, k); }
float cap(vec3 p, vec3 a, vec3 b, float r0, float r1){ vec3 u = p - a, v = b - a; float h = clamp(dot(u, v) / dot(v, v), 0., 1.); return length(u - v * h) - mix(r0, r1, h); }
float ell(vec3 p, vec3 r){ float k = length(p / r), q = length(p / (r * r)); return k * (k - 1.) / max(q, 1e-4); }
vec2 spin(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
/* the pool of ink it stands in, torn at the rim */
float pool(vec3 p, float r){ float a = atan(p.x, p.z), q = r * (1. + .13 * sin(a * 3. + 1.7) + .09 * sin(a * 7. - uT * .3) + .05 * sin(a * 13. + uT * .5)); return ell(p, vec3(q, .22, q)); }
`;
/** what the two dragons have in common: the head (its nose towards +z, two metres and a half of it), the comb along the back, and a claw */
const DRAGON = /* glsl */`
const vec3 HEAD0 = vec3(0., 11.9, 8.3);
float fin(float s, vec2 dir, float r){ float k = abs(fract(s * .62) - .5) * 2.; return .62 * r * k * k * smoothstep(.62, .98, dot(dir, normalize(vec2(.62, .78)))); }
vec3 headTurn(vec3 h){ h.yz = spin(h.yz, -.42 - .05 * sin(uT * .8)); h.xz = spin(h.xz, .10 * sin(uT * .55)); h.xy = spin(h.xy, .05 * sin(uT * .7)); return h; }
float claw(vec3 q){ float d = length(q) - .26; for (int i = 0; i < 4; i++) { float a = float(i) * 1.15 - .6; vec3 k = vec3(.42 * sin(a), .42 * cos(a), .30), e = vec3(.62 * sin(a), .62 * cos(a), .78), f = vec3(.34 * sin(a), .34 * cos(a), 1.16); d = smin(d, cap(q, vec3(0.), k, .15, .11), .06); d = smin(d, cap(q, k, e, .11, .08), .04); d = min(d, cap(q, e, f, .075, .008)); } return d; }
float head(vec3 h){
  vec3 m = vec3(abs(h.x), h.yz); float open = .16 + .09 * sin(uT * 1.1) + .18 * uSwell, d = cap(h, vec3(0., .05, -.5), vec3(0., .02, .6), .80, .62); d = smin(d, cap(h, vec3(0., -.02, .6), vec3(0., -.06, 1.85), .52, .33), .22); d = smin(d, ell(h - vec3(0., .16, 1.98), vec3(.40, .22, .30)), .12); d = smin(d, ell(m - vec3(.20, .22, 2.06), vec3(.15, .12, .17)), .08); d = smin(d, ell(m - vec3(.42, .50, .50), vec3(.24, .17, .50)), .14); d = smin(d, ell(m - vec3(.66, -.12, -.2), vec3(.34, .42, .52)), .2);
  vec3 j = h - vec3(0., -.38, -.1); j.yz = spin(j.yz, open); float lo = cap(j, vec3(0., -.05, 0.), vec3(0., -.10, 1.72), .40, .20); lo = smin(lo, ell(j - vec3(0., -.16, 1.68), vec3(.20, .13, .18)), .08); lo = smin(lo, cap(j, vec3(0., -.24, 1.5), vec3(0., -.95, 1.35), .13, .01), .1); d = smin(d, lo, .10); d = smax(d, -ell(m - vec3(.44, .28, .72), vec3(.17, .12, .24)), .06);
  /* fangs */ float z = clamp(floor((h.z - .55) / .30 + .5), 0., 4.) * .30 + .55, x = .40 - .07 * (z - .55); d = min(d, cap(m, vec3(x, -.30, z), vec3(x * .96, -.62 - .10 * step(1.6, z), z + .03), .060, .004)); vec3 jm = vec3(abs(j.x), j.yz); float zj = clamp(floor((j.z - .6) / .32 + .5), 0., 3.) * .32 + .6; d = min(d, cap(jm, vec3(.27 - .05 * zj, .08, zj), vec3(.26 - .05 * zj, .36, zj + .02), .050, .004));
  /* horns, with a branch */ d = smin(d, cap(m, vec3(.36, .55, -.35), vec3(.82, 1.35, -1.25), .17, .125), .08); d = smin(d, cap(m, vec3(.82, 1.35, -1.25), vec3(.90, 1.62, -2.35), .125, .025), .05); d = smin(d, cap(m, vec3(.66, 1.06, -.92), vec3(1.10, 1.92, -1.10), .10, .015), .04);
  /* whiskers, one long curve each, which go with the air */ { float w = uT * 1.3 + step(0., h.x) * 1.7; vec3 a = vec3(.30, .02, 1.95); if (length(h - vec3(0., -.4, 1.2)) < 3.6) for (int i = 1; i < 7; i++) { float k = float(i) / 6.; vec3 b = vec3(.30 + 2.3 * pow(k, .8) + .16 * sin(k * 6. + w), .02 + .62 * sin(k * 3.3) - 1.25 * k * k + .20 * k * sin(k * 5. - w), 1.95 + .85 * sin(k * 2.9) - 2.5 * k * k); d = min(d, cap(m, a, b, .050 * (1.1 - k) + .008, .050 * (.93 - k) + .008)); a = b; } }
  /* the mane */ float an = atan(h.x, h.y), sp = abs(fract(an * 2.07) - .5) * 2.; vec3 q = h - vec3(0., .05, -1.05); float r = 1.02 + .55 * sp * sp + .2 * sin(an * 5. + uT * 2.); d = smin(d, max(length(q.xy) - r * smoothstep(-1.6, .6, q.z + 1.2), abs(q.z + .25) - .62 - .25 * sp) * .6, .25); return d; }`;
const SHAPE = {
  /* a monk as high as a house, bent forward over whoever looks up at him */
  mikoshi: /* glsl */`float shape(vec3 p){
    float k = 1. + .42 * uSwell; p /= k; float y = clamp(p.y, 0., 6.5); vec3 q = p; q.z -= .034 * y * y - .1 * sin(uT * .6) * y * .1; q.x -= .05 * sin(uT * .43) * y * .3; float a = atan(q.x, q.z), fold = sin(a * 9. + .8 * sin(y * .9)) * .5 + sin(a * 23. + 2.) * .22;
    float r = mix(2.75, 1.25, smoothstep(0., 4.9, y)) + .22 * smoothstep(1.4, 0., y) + fold * .13 * smoothstep(5.2, 1., y), robe = max((length(q.xz * vec2(.86, 1.)) - r) * .86, q.y - 5.3), d = robe;
    d = smin(d, ell(q - vec3(0., 4.75, 0.), vec3(2.25, 1.0, 1.35)), .7); float s = abs(q.x); vec3 m = vec3(s, q.yz);
    d = smin(d, cap(m, vec3(1.75, 4.7, .1), vec3(2.65, 2.9, 1.5), .78, .98), .5); d = smin(d, cap(m, vec3(2.55, 2.75, 1.6), vec3(2.2, 2.1, 2.6), .34, .26), .25);
    for (int i = 0; i < 3; i++) { float f = float(i) - 1.; d = smin(d, cap(m, vec3(2.2 + f * .2, 2.15, 2.55), vec3(1.95 + f * .36, 1.35 - .1 * f * f, 3.05), .13, .03), .12); }
    vec3 h = q - vec3(0., 6.75, .55); h.xy = spin(h.xy, .07 * sin(uT * .5)); d = smin(d, cap(q, vec3(0., 5.2, .1), vec3(0., 6.3, .5), .62, .5), .5); float c = ell(h, vec3(.92, 1.06, 1.02)); c = smin(c, ell(h - vec3(0., -.62, .34), vec3(.74, .52, .72)), .3);
    c = smin(c, ell(vec3(abs(h.x) - .36, h.y - .26, h.z - .84), vec3(.42, .15, .24)), .16); c = smin(c, cap(h, vec3(0., .12, .98), vec3(0., -.24, 1.16), .10, .17), .14); c = smin(c, ell(vec3(abs(h.x) - .97, h.y + .12, h.z + .02), vec3(.12, .34, .2)), .1);
    c = smax(c, -ell(vec3(abs(h.x) - .36, h.y - .03, h.z - 1.0), vec3(.27, .17, .24)), .08); c = smax(c, -ell(h - vec3(0., -.64, 1.08), vec3(.52, .10 + .06 * sin(uT * 1.3), .3)), .07); d = smin(d, c, .22); return smin(d, pool(p, 4.6), 1.3) * k; }`,
  /* a wall, where there was a road */
  nurikabe: /* glsl */`float shape(vec3 p){
    vec3 q = p; q.z += .05 * sin(p.y * 1.1 + uT * .7); q.x += .12 * sin(uT * .5) * p.y * .25; float w = 3.7 + .7 * uSwell + .18 * sin(q.y * 1.9 + 1.), h = 2.55 + .8 * uSwell; vec3 b = abs(q - vec3(0., h + .55, 0.)) - vec3(w, h, .52) + .55; float d = length(max(b, 0.)) + min(max(b.x, max(b.y, b.z)), 0.) - .55;
    d -= .09 * smoothstep(.45, .55, sin(q.y * 2.3 + .9 * sin(q.x * .7) + 1.) * .5 + .5) * smoothstep(.2, .6, q.z); float s = abs(q.x); d = smin(d, cap(vec3(s, q.yz), vec3(w - .2, 2.9, .2), vec3(w + .85, 1.75, .9), .36, .30), .35); d = smin(d, cap(vec3(s, q.yz), vec3(1.5, .7, .1), vec3(1.65, .1, .5), .55, .62), .3);
    float y = h * 1.30; d = smax(d, -ell(vec3(s - .95, q.y - y, q.z - .62), vec3(.50, .22, .3)), .1); d = smax(d, -ell(q - vec3(0., y - 1.35, .66), vec3(1.05, .09, .3)), .08); return smin(d, pool(p, 4.9), .9); }`,
  /* the same one three times, calling through its hands */
  yamabiko: /* glsl */`float one(vec3 p, float ph){
    p.y -= .05 * sin(uT * 2.1 - ph); float call = .5 + .5 * sin(uT * 2.1 - ph); float d = ell(p - vec3(0., 1.05, -.1), vec3(.98, 1.12, .88)); d = smin(d, ell(p - vec3(0., 1.85, .05), vec3(.72, .62, .60)), .4); vec3 m = vec3(abs(p.x), p.yz), h = m - vec3(0., 2.62, .28); h.yz = spin(h.yz, -.22 - .1 * call);
    float c = ell(h, vec3(.60, .58, .60)); c = smin(c, ell(h - vec3(0., -.16, .48), vec3(.30, .24, .30)), .16); c = smin(c, ell(h - vec3(.30, .24, .36), vec3(.26, .10, .16)), .1); c = smin(c, ell(h - vec3(.68, .20, -.04), vec3(.13, .40, .30)), .12); c = smax(c, -ell(h - vec3(0., -.24, .78), vec3(.17, .07 + .09 * call, .26)), .05);
    d = smin(d, c, .2); d = smin(d, cap(m, vec3(.80, 1.75, .05), vec3(.92, 1.45, .85), .30, .24), .2); d = smin(d, cap(m, vec3(.92, 1.45, .85), vec3(.42, 2.28, 1.16), .22, .15), .12); d = smin(d, ell(m - vec3(.38, 2.40, 1.18), vec3(.11, .24, .17)), .08); d = smin(d, cap(m, vec3(.62, .55, .1), vec3(.95, .42, 1.0), .46, .30), .25); d = smin(d, cap(m, vec3(.95, .42, 1.0), vec3(1.02, .10, 1.35), .26, .16), .15);
    return smin(d, pool(p, 1.9), .5); }
  /* one of them, or only how far off it is, as long as that is far */ float echo(vec3 p, vec3 at, float s, float ph){ vec3 q = (p - at) / s; float b = length((q - vec3(0., 1.55, .1)) * vec3(.72, .92, .72)) - 1.75; return b > .8 / s ? b * s : one(q, ph) * s; }
  float shape(vec3 p){ return min(echo(p, vec3(0.), 1.25 * (1. + .3 * uSwell), 0.), min(echo(p, vec3(-4.3, 0., -3.1), 1.12, 1.1), echo(p, vec3(4.5, 0., -5.2), 1., 2.2))); }`,
  /* a weasel that runs round and round in its own wind till it is a wheel, with sickles on the rim */
  kamaitachi: /* glsl */`const vec3 HUB = vec3(0., 4.35, 0.); const float A1 = -.62, R1 = 2.55;
  float blade(vec3 p){ vec2 c = p.xy - HUB.xy; float best = 9.; for (int i = 0; i < 3; i++) { vec2 b = spin(c, float(i) * 2.0944 + uT * (1.5 + 1.2 * uSwell)); b -= vec2(.25, 3.05); best = min(best, max(length(b) - 1.38, 1.30 - length(b - vec2(-.66, -.52)))); } return max(best, abs(p.z + .1) - .05) * .85; }
  float shape(vec3 p){
    vec2 c = p.xy - HUB.xy; float rho = length(c), f = fract((atan(c.x, c.y) - A1) / 6.2832), d = 9.; for (int k = 0; k < 2; k++) { float s = min(f + float(k), 1.72), r = R1 - 1.02 * s, th = mix(.66, .06, pow(s / 1.72, 1.25)) * (1. + .07 * sin(s * 40. - uT * 9.)); d = min(d, length(vec2((rho - r) * .94, p.z + .5 * s - .1)) - th); }
    vec3 st = HUB + vec3(R1 * sin(A1), R1 * cos(A1), .1), hc = st + vec3(-.35, .30 + .12 * sin(uT * 1.3), 1.55); d = smin(d, cap(p, st, hc - vec3(0., .05, .5), .64, .52), .4);
    vec3 h = (p - hc) / 1.42; h.yz = spin(h.yz, -.34 + .07 * sin(uT * 1.7)); h.xz = spin(h.xz, .22 + .16 * sin(uT * .8)); vec3 s = vec3(abs(h.x), h.yz); float q = ell(h, vec3(.56, .48, .62)); q = smin(q, ell(h - vec3(0., -.13, .60), vec3(.27, .22, .42)), .2); q = smin(q, ell(h - vec3(0., -.04, 1.00), vec3(.11, .085, .09)), .05); q = smin(q, ell(s - vec3(.43, .44, -.08), vec3(.20, .24, .10)), .09); q = smin(q, ell(s - vec3(.25, .17, .40), vec3(.21, .07, .14)), .07); q = smax(q, -ell(h - vec3(0., -.31, .84), vec3(.19, .09 + .05 * sin(uT * 2.), .34)), .04); q = min(q, cap(s, vec3(.10, -.24, 1.02), vec3(.10, -.42, 1.02), .035, .006));
    for (int i = 0; i < 3; i++) { float e = float(i) - 1.; q = min(q, cap(s, vec3(.22, -.07 + .05 * e, .94), vec3(.92, .02 + .26 * e, .86), .016, .005)); } d = smin(d, q * 1.42, .25);
    /* paws that reach out of the wheel */ vec3 m = vec3(abs(p.x - st.x), p.y - st.y, p.z); d = smin(d, cap(m, vec3(.45, -.55, .2), vec3(1.05, -1.05, 1.35), .30, .20), .2); for (int i = 0; i < 3; i++) { float e = float(i) - 1.; d = min(d, cap(m, vec3(1.05, -1.05, 1.35), vec3(1.05 + .26 * e, -1.62, 1.95), .10, .008)); }
    d = smin(d, blade(p), .03); float y = clamp(p.y, 0., 1.7); d = smin(d, max((length(p.xz - .22 * vec2(sin(y * 3. - uT * 6.), cos(y * 3. - uT * 6.))) - .62 + .26 * y) * .7, p.y - 1.5), .6); return smin(d, pool(p, 2.9), .7); }
  /* the steel */ float pale(vec3 p){ return smoothstep(.06, .015, blade(p)); }`,
  /* a spider of earth */
  tsuchigumo: /* glsl */`float shape(vec3 p){
    float s = 1. + .22 * uSwell, br = .04 * sin(uT * 1.6); p /= s; vec3 q = p - vec3(0., .12 * sin(uT * .8), 0.), m = vec3(abs(q.x), q.yz); float d = ell(q - vec3(0., 3.05, -2.0), vec3(1.75 + br, 1.5 + br, 2.1)); d = smin(d, ell(q - vec3(0., 2.2, .25), vec3(.95, .72, 1.0)), .5); d = smin(d, ell(q - vec3(0., 2.05, 1.35), vec3(.72, .58, .62)), .3); d = smin(d, cap(m, vec3(.24, 1.8, 1.8), vec3(.30, 1.22, 2.25), .20, .14), .15); d = smin(d, cap(m, vec3(.30, 1.22, 2.25), vec3(.10, .72, 2.15), .12, .02), .08);
    for (int i = 0; i < 4; i++) { float f = float(i), st = sin(uT * 1.1 + f * 1.9 + step(0., q.x) * 2.6), up = .55 * max(st, 0.) * step(.5, mod(f, 2.)); vec3 a = vec3(.62, 2.15, .75 - f * .42), k = vec3(2.35 + .25 * sin(f * 2.), 4.3 + .35 * f - .2 * f * f * .5 + up * .5, 2.3 - f * 1.75), e = vec3(3.75 + .35 * sin(f * 1.7), up, 4.0 - f * 2.75); d = smin(d, cap(m, a, k, .21, .15), .16); d = smin(d, cap(m, k, mix(k, e, .62) + vec3(.35, .35, 0.), .16, .11), .06); d = smin(d, cap(m, mix(k, e, .62) + vec3(.35, .35, 0.), e, .11, .03), .05); }
    return min(d, pool(p, 3.4)) * s; }`,
  /* the lord of them all, wound round the tree where the god comes down; in its claw it keeps what was never said */
  kokuryu: DRAGON + /* glsl */`float shape(vec3 p){
    float a = atan(p.x, p.z), rho = length(p.xz), k = clamp(floor((p.y - 1.6) / 5.4 - a / 6.2832 + .5), 0., 2.), t = (k + a / 6.2832 + .5) / 3., yk = 1.6 + 5.4 * (k + a / 6.2832), br = .05 * sin(uT * 1.4 - t * 9.), r = (.20 + .82 * smoothstep(.0, .42, t)) * (1. + br); vec2 c = vec2(rho - 2.55 - .25 * sin(t * 11. + uT * .35), (p.y - yk) * .955); float l = length(c), s = t * 51., d = l - r - fin(s, c / max(l, .01), r);
    d = max(d, p.y - 15.5); vec3 n0 = vec3(0., 14.05, -2.5), n1 = vec3(2.9, 15.6, .6), n2 = vec3(1.9, 15.2, 4.9), n3 = HEAD0 + vec3(0., .1, -1.1); float nk = smin(cap(p, n0, n1, 1.0, .98), cap(p, n1, n2, .98, .90), .9); nk = smin(nk, cap(p, n2, n3, .90, .74), .8); d = smin(d, nk, .5);
    vec3 h = headTurn(p - HEAD0); float hb = length(h - vec3(0., .2, .3)) - 3.5; d = hb < .4 ? smin(d, head(h), .4) : min(d, hb + .2);
    /* the arm that holds the jewel */ vec3 e = vec3(-3.9, 7.9 + .15 * sin(uT * .9), 4.4), g = e + vec3(.3, .1, 1.9); float w = cap(p, vec3(-2.6, 8.4, 2.2), vec3(-3.6, 8.1, 6.6), 1.35, 1.45); if (w > .7) d = min(d, w); else { w = cap(p, vec3(-2.3, 8.6, 1.2), e, .52, .36); w = smin(w, cap(p, e, g, .34, .24), .2); d = smin(d, w, .5); d = smin(d, claw(p - g), .15); } return smin(d, pool(p, 5.2), .9); }
  vec3 scales(vec3 p){ float a = atan(p.x, p.z), rho = length(p.xz), k = clamp(floor((p.y - 1.6) / 5.4 - a / 6.2832 + .5), 0., 2.), t = (k + a / 6.2832 + .5) / 3., yk = 1.6 + 5.4 * (k + a / 6.2832); vec2 c = vec2(rho - 2.55, (p.y - yk) * .955); return vec3(t * 51., atan(c.y, c.x), smoothstep(1.35, 1.1, length(c)) * step(p.y, 15.)); }`,
  /* the same when it has been let go: it swims through the air over the town */
  ryu: DRAGON + /* glsl */`vec2 mid(float z){ float k = smoothstep(21., 2., z); return vec2(4.0 * sin(.205 * z + uT * 1.3) * k, 2.3 * sin(.165 * z + uT * 1. + 1.) * k); }
  float shape(vec3 p){ float z = clamp(p.z, -46., 19.), t = (z + 46.) / 65., r = (.08 + 1.0 * smoothstep(0., .55, t)) * (1. - .28 * smoothstep(.86, 1., t)); vec2 m = mid(z), c = p.xy - m; float l = length(c), d = length(vec3(c, p.z - z)) * .74 - r * .93 - fin(z * 1.15, vec2(c.x * .78 + c.y * .62, c.y * .78 - c.x * .62) / max(l, .01), r) * .9;
    for (int i = 0; i < 2; i++) { float zz = i == 0 ? 9. : -7.; vec2 o = mid(zz); vec3 q = vec3(abs(p.x - o.x), p.y - o.y, p.z - zz), e = vec3(1.75, -1.25, -1.4), g = e + vec3(.25, -.45, 1.5); float w = length(q - vec3(1.3, -.9, -.4)) - 2.6; if (w > .5) { d = min(d, w + .2); continue; } w = smin(cap(q, vec3(.5, -.3, .2), e, .50, .30), cap(q, e, g, .28, .18), .2); d = smin(d, w, .35); d = smin(d, claw(q - g), .12); }
    vec3 h = headTurn(p - vec3(mid(19.), 20.)); float hb = length(h - vec3(0., .2, .3)) - 3.5; return hb < .4 ? smin(d, head(h), .4) : min(d, hb + .2); }
  vec3 scales(vec3 p){ vec2 c = p.xy - mid(p.z); return vec3(p.z * .52, atan(c.y, c.x) * .75, .8 * smoothstep(1.35, 1.05, length(c)) * smoothstep(18.8, 16., p.z)); }`,
  /* a woman under an umbrella, and no face */
  nopperabo: /* glsl */`float shape(vec3 p){
    float s = 1.8 + .30 * uSwell; p /= s; vec3 q = p; q.x -= .05 * sin(uT * .7) * p.y; float y = clamp(q.y, 0., 2.), a = atan(q.x, q.z), r = mix(.50, .255, smoothstep(0., 1.15, y)) + .05 * smoothstep(1.2, 1.7, y) + .22 * smoothstep(.35, 0., y) + .012 * sin(a * 11. + y * 2.) * smoothstep(1.2, .2, y), d = max((length(q.xz * vec2(.90, 1.06)) - r) * .88, q.y - 1.62); vec3 m = vec3(abs(q.x), q.yz);
    d = smin(d, ell(q - vec3(0., 1.58, -.01), vec3(.42, .16, .22)), .12); d = smin(d, cap(vec3(q.x + .36, q.yz), vec3(0., 1.52, 0.), vec3(-.10, .92, .18), .13, .15), .08); d = smin(d, max(ell(q - vec3(-.47, .72, .16), vec3(.07, .44, .20)), -q.y + .3), .08); d = smin(d, cap(q, vec3(.36, 1.52, 0.), vec3(.46, 1.14, .24), .13, .12), .08); d = smin(d, cap(q, vec3(.46, 1.14, .24), vec3(.20, 1.45, .36), .11, .05), .06);
    d = smin(d, cap(q, vec3(0., 1.6, 0.), vec3(0., 1.84, .02), .085, .08), .05); vec3 h = q - vec3(0., 2.02, .03); d = smin(d, ell(h, vec3(.165, .225, .185)), .03); d = smin(d, ell(h - vec3(0., .045, -.075), vec3(.235, .235, .205)), .03); d = smin(d, ell(h - vec3(0., .25, -.13), vec3(.13, .11, .13)), .05); d = smin(d, cap(q, vec3(0., 1.95, -.17), vec3(.03 * sin(uT), .9, -.30), .13, .05), .08);
    vec3 u = q - vec3(.16, 2.52, .02); u.xy = spin(u.xy, -.10); float ur = length(u.xz), rib = abs(sin(atan(u.x, u.z) * 9.)); float cone = abs(u.y + ur * .36 + .02 * rib * ur) * .9 - .018; d = min(d, max(cone, ur - 1.22 + .03 * rib)); d = min(d, cap(q, vec3(.20, 1.45, .34), vec3(.18, 2.55, .04), .016, .016)); d = smin(d, cap(u, vec3(0., -.05, 0.), vec3(0., .12, 0.), .05, .03), .04);
    return smin(d, pool(p, 1.5), .25) * s; }
  /* what is pale: an egg where the face should be */ float pale(vec3 p){ float s = 1.8 + .30 * uSwell; p /= s; p.x -= .05 * sin(uT * .7) * p.y; vec3 h = p - vec3(0., 2.02, .03); return smoothstep(.012, -.004, ell(h - vec3(0., -.03, .055), vec3(.135, .185, .150))) * smoothstep(.02, .09, h.z); }`
};
/** what the page may not know and the shader must: the box it fills (at its largest), where its eyes are, and how they burn. An eye: [x, y, z, size], for a shape that is not swollen */
const BODY = {
  mikoshi: { box: [[-6.6, 0, -4.6], [6.6, 11.8, 6.6]], ink: .17, eyes: [[-.36, 6.80, 1.50, .17], [.36, 6.80, 1.50, .17]], aura: [.42, .5], grow: k => 1 + .42 * k, lean: y => .034 * Math.min(y, 6.5) ** 2 },
  nurikabe: { box: [[-6.4, 0, -4.4], [6.4, 8.2, 4.4]], ink: .10, eyes: [[-.95, 0, .55, .20], [.95, 0, .55, .20]] },
  yamabiko: { box: [[-7, 0, -7.5], [7.4, 4.9, 3.2]], ink: .13, eyes: [[0, 2.75, .82, .1]] },
  kamaitachi: { box: [[-7, 0, -4.2], [7, 10.2, 5]], ink: .065, eyes: [[0, 0, 0, .12]] },
  tsuchigumo: { box: [[-7, 0, -7], [7, 7.4, 6.4]], ink: .09, eyes: [[-.20, 2.24, 1.88, .11], [.20, 2.24, 1.88, .11], [-.46, 2.30, 1.66, .075], [.46, 2.30, 1.66, .075], [-.30, 2.50, 1.62, .06], [.30, 2.50, 1.62, .06], [-.12, 2.02, 1.96, .05], [.12, 2.02, 1.96, .05]] },
  nopperabo: { box: [[-3.4, 0, -3.4], [3.4, 5.9, 3.4]], ink: .028, eyes: [] },
  kokuryu: { box: [[-7.2, 0, -5.6], [6.6, 19.2, 12.6]], ink: .055, eyes: [[-.42, .30, .74, .21], [.42, .30, .74, .21]], jewel: [-3.6, 8.05, 7.25, .40], aura: [.40, 1.8] },
  ryu: { box: [[-8.2, -7.2, -47.5], [8.2, 7.6, 24]], ink: .05, eyes: [[-.42, .30, .74, .15], [.42, .30, .74, .15]], aura: [.10, 0], fair: true }
};
const VERT = /* glsl */`precision highp float; in vec3 position; uniform mat4 projectionMatrix, viewMatrix; uniform vec3 uO, uB0, uB1; uniform vec4 uR; out vec3 vW;
void main(){ vec3 p = mix(uB0, uB1, position * .5 + .5) * uR.z; vW = vec3(uR.x * p.x + uR.y * p.z, p.y, uR.x * p.z - uR.y * p.x) + uO; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
const FRAG = kind => /* glsl */`${SURFACE}
uniform mat4 projectionMatrix, viewMatrix; uniform vec3 uO, uB0, uB1; uniform vec4 uR, uEyes[8], uEyeC, uCut, uCutT; uniform float uT, uSwell, uInk, uGone, uUp, uHurt, uVoice, uWhite; uniform vec4 uFair, uJewel; uniform vec2 uAura; uniform int uEyeN; in vec3 vW; out vec4 o;
${TOOLS}${SHAPE[kind]}
vec3 into(vec3 d){ return vec3(uR.x * d.x - uR.y * d.z, d.y, uR.y * d.x + uR.x * d.z); }
/* how the ink runs: long strands, down the thing and round it. The number of strands round it is whole, so that they meet behind its back */
vec2 strands(vec3 p){ float a = atan(p.x, p.z + .35 * sin(p.y * .6)) / 6.2832 + .018 * sin(p.y * 1.3 + uT * .4); vec2 n = vec2(texture(uNoise, vec2(a * 3., p.y * .035 + uT * .016)).g, texture(uNoise, vec2(a * 8., p.y * .060 + uT * .034)).b); return n; }
float smoke(vec3 p){ return texture(uNoise, p.xy * vec2(.13, .085) + p.z * vec2(.071, .037) - vec2(0., uT * .045)).g * .62 + texture(uNoise, vec2(p.x + p.z * .8, p.y * .55) * .37 - vec2(uT * .012, uT * .10)).b * .38; }
/* its skin is never still, and breaks up where it rises out of the ground or is going */
float skin(vec3 p){ float d = shape(p); if (d > .30 + 3.4 * uInk) return d - uInk; vec2 n = strands(p); return d - ((n.x - .48) * 1.7 + abs(n.y - .5) * 1.5 - .22 + (smoke(p) - .45) * .9) * uInk; }
void main(){
  vec3 wd = normalize(vW - uCam), ro = into(uCam - uO) / uR.z, rd = into(wd); float side = dot(wd, uCut.xyz), gap = 1.;
  if (uCut.w > 0.) { float g = .020 * uCut.w; ro -= into(uCutT.xyz) * sign(side) * uCutT.w * uCut.w / uR.z; gap = smoothstep(g * .35, g, abs(side)); }   /* the cut goes through the eye: every ray lies wholly on one side of it */
  vec3 a = (uB0 - ro) / rd, b = (uB1 - ro) / rd, lo = min(a, b), hi = max(a, b); float t0 = max(max(lo.x, max(lo.y, lo.z)), .02), t1 = min(hi.x, min(hi.y, hi.z)); if (t1 <= t0) discard;
  float t = t0, d = 1., dm = 1e9, tm = t0; bool hit = false; t += .35 * ign(gl_FragCoord.xy + uFr * 5.588238); for (int i = 0; i < 72; i++) { d = skin(ro + rd * t); if (d < dm) { dm = d; tm = t; } if (d < .0016 * t + .004) { hit = true; break; } t += max(d * .72, .022); if (t > t1) break; }
  if (!hit) t = tm; vec3 p = ro + rd * t, wp = uCam + wd * t * uR.z; float n0 = smoke(p * 1.7 + 3.), up = smoothstep(0., .9, uUp * (uB1.y * 1.25) - p.y + (n0 - .5) * 2.4);
  float soft = (.10 + 2.3 * uInk) * (.55 + 1.1 * smoothstep(0., uB1.y * .8, p.y)), q0 = smoothstep(soft, 0., dm), fr = texture(uNoise, vec2(dot(wd.xz, vec2(-rd.z, rd.x)) + p.x * .55 + p.z * .31 + .05 * sin(p.y * 2. + uT), p.y * .16 - uT * .11)).b * .6 + texture(uNoise, vec2(p.x * .23 - p.z * .17, p.y * .07 - uT * .05)).g * .4, al = hit ? 1. : smoothstep(.60, .80, fr * .62 + q0 * .58) * smoothstep(0., .25, q0); al *= up * gap; float burn = 0.;
  if (uGone > 0.) { float k = smoke(p * .8 + 11.) * .8 + .35 * n0 + .10 * p.y / uB1.y, e = k - uGone * 1.15; al *= smoothstep(0., .10, e); burn = smoothstep(.16, .02, e) * smoothstep(-.02, .03, e); }
  vec3 c = vec3(0.); if (al > .003 && hit) {
    vec2 e = vec2(.022, -.022); vec3 n = normalize(e.xyy * skin(p + e.xyy) + e.yyx * skin(p + e.yyx) + e.yxy * skin(p + e.yxy) + e.xxx * skin(p + e.xxx)); float ao = clamp(.45 + 1.1 * shape(p + n * .42), .25, 1.); vec3 N = normalize(vec3(uR.x * n.x + uR.y * n.z, n.y, uR.x * n.z - uR.y * n.x));
    vec2 sn = strands(p); float fine = texture(uNoise, vec2(atan(p.x, p.z) / 6.2832 * 21., p.y * .085 + uT * .034)).b, streak = smoothstep(.46, .70, sn.x * .45 + fine * .55), nv = max(dot(N, -wd), 0.), rim = pow(1. - nv, 2.6); al *= smoothstep(-.10, .34, nv + (n0 - .5) * 1.1); vec3 alb = mix(vec3(.0060, .0064, .0088), vec3(.046, .048, .060), streak * .6), pl = vec3(0.);
#ifdef PALE
    float w = pale(p); alb = mix(alb, uFair.rgb, w); streak *= 1. - w; pl = vec3(.90, .93, 1.) * w * uFair.w * uLit.x;
#endif
#ifdef SCALES
    vec3 sc = scales(p); if (sc.z > .01) { vec2 q = vec2(sc.x / .52, sc.y * 2.5465); q.y += .5 * mod(floor(q.x), 2.); vec2 u = fract(q) - vec2(1., .5); float e = max(fwidth(q.x), fwidth(q.y)), r = length(u * vec2(.92, 1.15)), on = sc.z * (1. - smoothstep(.3, 1., e)), edge = smoothstep(.62, .92, r); streak = mix(streak, smoothstep(.95, .45, r) * .85, on); ao *= 1. - .55 * edge * on; al = max(al, .0); }
    if (uWhite > 0.) { alb = mix(alb, mix(vec3(.50, .47, .40), vec3(.86, .82, .70), streak), uWhite); pl = vec3(1., .88, .70) * uWhite * uLit.x * (.15 + .13 * streak + .30 * rim) * (.6 + .4 * ao); }
#endif
    c = shade(alb, mix(.30, .58, streak), 0., ao, N, -wd, wp, 0.) * .8 + (irradiance(N) * .10 + vec3(.50, .66, 1.) * uLit.x * .030 * uNight * (.35 + .65 * max(N.y, 0.))) * rim * ao * (.55 + .9 * fine) + pl;
    { vec3 to = normalize(vec3(uCam.x, uO.y + 1., uCam.z) - wp); float k = max(dot(N, to), 0.); c += vec3(1., .56, .20) * uLit.x * uVoice * (k * k * .13 * (.35 + 1.3 * streak) + k * rim * .30) * smoothstep(uB1.y * 1.3, 0., p.y); }   /* whoever speaks throws light on it */
    c += vec3(1., .22, .08) * uHurt * rim * .35 * uLit.x;
    /* whatever light there is comes from high up beside it, and is seen on the wet of the ink */ { vec3 rt = normalize(vec3(-wd.z, 0., wd.x)), L1 = normalize(vec3(0., .8, 0.) - rt * .62 - wd * .18); float k = max(dot(N, L1), 0.); c += vec3(.50, .66, 1.) * uLit.x * uNight * ao * (k * k * .085 * (.25 + 1.6 * streak) + rim * .20 * (.35 + .65 * max(N.y, 0.)) * (.4 + 1.1 * fine)) * (1. - uWhite) * (1. + uAura.y); }
  } else if (al > .003) c = vec3(.010, .011, .014) * irradiance(vec3(0., 1., 0.));
  c = haze(c, wp); vec3 gold = vec3(1., .60, .20) * uLit.x; c += gold * burn * 3.2; if (uCut.w > 0.) c += gold * smoothstep(.013, .002, abs(side)) * uCutT.w * 1.15 * (hit ? 1. : .25) * smoothstep(0., .25, uCut.w); c *= al; float dz = t;
  /* and about it the night is paler, as paper is about a wash of ink: without that nobody would see what is black in the dark */ if (!hit) { vec3 m = min(p - uB0, uB1 - p); float q = max(dm, 0.); c += vec3(.44, .60, 1.) * uLit.x * uNight * uAura.x * exp(-q * .95) * smoothstep(0., soft, q) * (.30 + 1.5 * smoothstep(.36, .70, smoke(p * .55 + 5.))) * smoothstep(0., 2.4, min(m.x, min(m.z, m.y + 1.6))) * up * (1. - uGone); }
  /* eyes: they burn through the smoke about them, and light it */ for (int i = 0; i < uEyeN; i++) { vec3 e = uEyes[i].xyz - ro; float r = uEyes[i].w, te = dot(e, rd); if (te > (hit ? t + r * 2.2 : 1e9)) continue; vec3 v = e - rd * te; v.y *= 1.55; float q = length(v) / r, core = smoothstep(1., .55, q), pupil = smoothstep(.34, .16, length(v * vec3(1., .35, 1.)) / r), halo = .030 / (q * q * .25 + .05) * smoothstep(5., 1., q); float k = (core * (1. - .86 * pupil) * 1.7 + halo) * uEyeC.w * up * (1. - smoothstep(0., .5, uGone)); c += haze(uEyeC.rgb * uLit.x, uCam + wd * te * uR.z) * k; if (k > .02) { dz = min(dz, te); al = max(al, core * uEyeC.w * up); } }
  if (uJewel.w > 0.) { vec3 e = uJewel.xyz - ro; float te = dot(e, rd), q = length(e - rd * te) / uJewel.w; if (te < (hit ? t + .5 : 1e9)) { float k = (smoothstep(1., .8, q) * (1.1 + .5 * smoothstep(.9, .1, q)) + .05 / (q * q * .2 + .06) * smoothstep(7., 1., q)) * up * (1. - uGone); c += gold * k; if (q < 1.) { dz = min(dz, te); al = max(al, up); } } }
  if (al < .004 && max(c.r, max(c.g, c.b)) < 1e-4) discard; vec4 z = projectionMatrix * viewMatrix * vec4(uCam + wd * dz * uR.z, 1.); gl_FragDepth = clamp(z.z / z.w * .5 + .5, 0., .9999999); o = vec4(c, al); }`;

export class Ayakashi {
  constructor(w) { this.w = w; this.on = ''; this.made = {}; this.t = 0; this.blow = null; }
  /** its shader is put together before anybody waits for it */
  ready(k) {
    if (this.made[k]) return this.made[k]; const E = this.w.E, B = BODY[k], V = THREE.Vector4, V3 = THREE.Vector3, U = { uO: { value: new V3() }, uR: { value: new V(1, 0, 1, 0) }, uB0: { value: new V3(...B.box[0]) }, uB1: { value: new V3(...B.box[1]) }, uEyes: { value: Array.from({ length: 8 }, () => new V()) }, uEyeN: { value: B.eyes.length }, uEyeC: { value: B.fair ? new V(1, .58, .16, 1) : new V(1, .20, .05, 1) }, uCut: { value: new V(0, 1, 0, 0) }, uCutT: { value: new V(1, 0, 0, 0) }, uT: { value: 0 }, uSwell: { value: 0 }, uInk: { value: B.ink }, uGone: { value: 0 }, uUp: { value: 0 }, uHurt: { value: 0 }, uVoice: { value: 0 }, uWhite: { value: B.fair ? 1 : 0 }, uFair: { value: k === 'kamaitachi' ? new V(.42, .45, .50, .020) : new V(.60, .565, .50, .035) }, uJewel: { value: new V(...(B.jewel || [0, 0, 0, 0])) }, uAura: { value: new THREE.Vector2(...(B.aura || [.30, 0])) } };
    const g = new THREE.BoxGeometry(2, 2, 2), m = new THREE.Mesh(g, raw(VERT, (SHAPE[k].includes('float pale(') ? '#define PALE\n' : '') + (SHAPE[k].includes('vec3 scales(') ? '#define SCALES\n' : '') + FRAG(k), { ...E.U, ...U }, { side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor })); m.frustumCulled = false; m.renderOrder = 78; m.visible = false; E.scene.add(m); return this.made[k] = { m, U, B };
  }
  /** it stands up out of the ground at [x, y, z], and looks towards yaw (radians, 0 is +z) */
  rise(k, [x, y, z], yaw, o = {}) { this.clear(); const M = this.ready(k); this.on = k; Object.assign(this, { M, x, y, z, yaw, size: o.size || 1, t: 7.3, up: o.up ?? 0, swell: 0, want: 0, gone: 0, going: false, hurt: 0, voice: 0, blow: null }); M.U.uCut.value.w = M.U.uCutT.value.w = 0; M.m.visible = true; this.step(0); this.w.poke(3); return true; }
  clear() { if (this.M) this.M.m.visible = false; this.M = null; this.on = ''; this.blow = null; }
  /** how high its middle is over the ground: there the eye rests, and there a stroke goes through */
  get mid() { return this.M ? this.M.B.box[1][1] * .42 * this.size : 0; }
  /** A stroke goes through it. a: the way the stroke runs on the picture (radians; 0 to the right, upwards is more). hard: how far the halves are driven apart. last: it does not close again, and the ink goes up in gold */
  strike(a, hard = 1, last = false) { if (!this.M) return; this.blow = { t: 0, a, hard, last }; this.hurt = 1; this.w.poke(3); }
  /** the plane of the cut holds the eye and the line of the stroke: found anew each time, since the picture shakes */
  sever(dt) {
    const b = this.blow, { uCut, uCutT } = this.M.U; if (!b) return; b.t += dt; const t = b.t, e = this.w.E.cam.matrixWorld.elements, C = Math.cos(b.a), S = Math.sin(b.a), R = [0, 1, 2], d = R.map(i => e[i] * C + e[4 + i] * S), f = R.map(i => -e[8 + i]), to = [this.x - e[12], this.y + this.mid - e[13], this.z - e[14]];
    let n = [f[1] * d[2] - f[2] * d[1], f[2] * d[0] - f[0] * d[2], f[0] * d[1] - f[1] * d[0]]; const k = (n[0] * to[0] + n[1] * to[1] + n[2] * to[2]) / (to[0] ** 2 + to[1] ** 2 + to[2] ** 2); n = n.map((v, i) => v - to[i] * k); const l = Math.hypot(...n) || 1;
    const open = 1 - Math.pow(1 - Math.min(1, t / .16), 3), shut = b.last ? 0 : smooth(.55, 1.5, t); uCut.value.set(n[0] / l, n[1] / l, n[2] / l, open * (1 - shut)); uCutT.value.set(...d, b.hard * (.35 + 1.1 * open) * (1 - .35 * smooth(.2, 1.1, t)));
    if (b.last && t > .7) this.going = true; if (t > 1.5 && !b.last) { this.blow = null; uCut.value.w = 0; }
  }
  step(dt) {
    const M = this.M; if (!M) return; const { U, B } = M, k = this.on; this.t += dt; this.up = Math.min(1, this.up + dt / 2.6); this.swell += (this.want - this.swell) * (1 - Math.exp(-dt * 2)); if (this.going) this.gone = Math.min(1, this.gone + dt / 2.4); this.hurt *= Math.exp(-dt * 2.2); this.sever(dt); if (this.gone >= 1) { this.clear(); return; }
    const t = this.t, c = Math.cos(this.yaw), s = Math.sin(this.yaw); U.uT.value = t; U.uO.value.set(this.x, this.y, this.z); U.uR.value.set(c, s, this.size, 0); U.uUp.value = smooth(0, 1, this.up); U.uSwell.value = this.swell; U.uGone.value = this.gone; U.uHurt.value = this.hurt; U.uVoice.value = this.voice || 0;
    const blink = Math.abs((t * .23) % 1 - .5) < .012 ? .1 : 1; U.uEyeC.value.w = smooth(.55, 1, this.up) * blink * (.86 + .14 * Math.sin(t * 2.3)); this.eyes(k, B, U); if (!this.small) this.w.poke(.4);
  }
  /** where its eyes are at this moment: they go where the shape above puts the face */
  eyes(k, B, U) {
    const t = this.t, K = this.swell, L = U.uEyes.value; U.uEyeN.value = B.eyes.length;
    if (k === 'mikoshi') { const g = B.grow(K), a = .07 * Math.sin(t * .5); B.eyes.forEach(([x, y, z, r], i) => { const hx = x, hy = y - 6.75, c = Math.cos(a), s = Math.sin(a), Y = 6.5; L[i].set((c * hx + s * hy + .05 * Math.sin(t * .43) * Y * .3) * g, (6.75 - s * hx + c * hy) * g, (z + .034 * Y * Y - .1 * Math.sin(t * .6) * Y * .1) * g, r * g); }); }
    else if (k === 'nurikabe') { const h = 2.55 + .8 * K, y = h * 1.30; B.eyes.forEach(([x, , z, r], i) => L[i].set(x - .12 * Math.sin(t * .5) * y * .25, y, z - .05 * Math.sin(y * 1.1 + t * .7), r)); }
    else if (k === 'yamabiko') { let i = 0; U.uEyeN.value = 6; for (const [X, Z, S, ph] of [[0, 0, 1.25 * (1 + .3 * K), 0], [-4.3, -3.1, 1.12, 1.1], [4.5, -5.2, 1, 2.2]]) { const call = .5 + .5 * Math.sin(t * 2.1 - ph), a = -.22 - .1 * call, c = Math.cos(a), s = Math.sin(a), hy = .10, hz = .50; for (const e of [-1, 1]) L[i++].set(X + e * .25 * S, (2.62 + c * hy + s * hz + .05 * Math.sin(t * 2.1 - ph)) * S, Z + (.28 - s * hy + c * hz) * S, .095 * S); } }
    else if (k === 'kamaitachi') { const A = -.62, C = [2.55 * Math.sin(A) - .35, 4.35 + 2.55 * Math.cos(A) + .30 + .12 * Math.sin(t * 1.3), 1.65], sp = (x, y, a) => [Math.cos(a) * x - Math.sin(a) * y, Math.sin(a) * x + Math.cos(a) * y]; U.uEyeN.value = 2; [-1, 1].forEach((e, i) => { let x = e * .245, y = .13, z = .545; [x, z] = sp(x, z, -.22 - .16 * Math.sin(t * .8)); [y, z] = sp(y, z, .34 - .07 * Math.sin(t * 1.7)); L[i].set(C[0] + x * 1.42, C[1] + y * 1.42, C[2] + z * 1.42, .165); }); }
    else if (k === 'kokuryu' || k === 'ryu') { const sp = (x, y, a) => [Math.cos(a) * x - Math.sin(a) * y, Math.sin(a) * x + Math.cos(a) * y], f = z => Math.min(1, Math.max(0, (21 - z) / 19)), e = f(19) ** 2 * (3 - 2 * f(19)), O = k === 'ryu' ? [4 * Math.sin(.205 * 19 + t * 1.3) * e, 2.3 * Math.sin(.165 * 19 + t + 1) * e, 20] : [0, 11.9, 8.3]; B.eyes.forEach(([x, y, z, r], i) => { [x, y] = sp(x, y, -.05 * Math.sin(t * .7)); [x, z] = sp(x, z, -.10 * Math.sin(t * .55)); [y, z] = sp(y, z, .42 + .05 * Math.sin(t * .8)); L[i].set(O[0] + x, O[1] + y, O[2] + z, r); }); }   // the turns of headTurn, undone
    else if (k === 'tsuchigumo') { const g = 1 + .22 * K; B.eyes.forEach(([x, y, z, r], i) => L[i].set(x * g, (y + .12 * Math.sin(t * .8)) * g, z * g, r * g)); }
  }
}

/** The black one, white again. It comes over the mountains once, and from then on it goes round above the town, now lower and now higher, by day and by night */
export class Ryu {
  constructor(w) { this.w = w; this.shot = null; this.it = new Ayakashi(w); this.it.small = true; this.t = 0; this.on = false; this.came = 1; }
  /** on: whether it is there. come: it is seen to arrive */
  set(on, come = false) { if (on && come) { this.came = 0; this.t = 0; } if (on === this.on) return; this.on = on; if (!on) { this.shot = null; this.it.clear(); return; } if (!come) { this.came = 1; this.t = 40; } this.it.rise('ryu', this.at(this.t), 0, { up: 1, size: 2 }); }
  /** where its middle is t seconds after it set out */
  at(t) { const a = -2.35 - t * 2 * Math.PI / 190, x = 10 + 350 * Math.cos(a), z = 40 + 290 * Math.sin(a), y = 122 + 20 * Math.sin(t * .071 + 1), k = this.came >= 1 ? 1 : smooth(0, 1, t / 15); return [lerp(-420, x, k), lerp(330, y, k), lerp(-1250, z, k)]; }
  /** the eye flies beside it for a while: first it looks it in the face, and then falls back along its side, with the town far below */
  film(on) { this.shot = on ? this.t : null; }
  look(cam) { const d = this.it, s = this.t - this.shot, a = d.yaw + .50 + s * .105, R = 76 + 3 * s, f = 33 - 3.6 * s; cam.position.set(d.x + Math.sin(a) * R + Math.sin(d.yaw) * f, d.y + 2 + 1.5 * s, d.z + Math.cos(a) * R + Math.cos(d.yaw) * f); cam.lookAt(d.x + Math.sin(d.yaw) * f, d.y, d.z + Math.cos(d.yaw) * f); cam.fov = 42; }
  step(dt) { if (!this.on) return; const d = this.it; this.t += dt; if (this.came < 1 && this.t > 15) this.came = 1; const p = this.at(this.t), q = this.at(this.t + .6); [d.x, d.y, d.z] = p; d.yaw = Math.atan2(q[0] - p[0], q[2] - p[2]); d.step(dt); }
}
