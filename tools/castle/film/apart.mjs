// One frame of the town taken apart: the steps it goes through inside the engine, one laid over the other from the left edge up to a line.
// Nothing is made up for the film. Every view reads what the engine has just worked with: the depth, the four shadow maps, the dark of the corners, the small picture, and the large one rebuilt from it.
const AT = `uniform sampler2D uD; uniform mat4 uInv, uEye; uniform vec2 uIn; const vec3 INK = vec3(.062, .070, .092);
  vec3 at(ivec2 q){ q = clamp(q, ivec2(0), ivec2(uIn) - 1); vec4 p = uInv * vec4((vec2(q) + .5) / uIn * 2. - 1., texelFetch(uD, q, 0).r * 2. - 1., 1.); return p.xyz / p.w; }
  vec3 faces(ivec2 q, vec3 p){ vec3 r = at(q + ivec2(1, 0)) - p, l = p - at(q - ivec2(1, 0)), t = at(q + ivec2(0, 1)) - p, b = p - at(q - ivec2(0, 1)); return normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(t.z) < abs(b.z) ? t : b)); }
  bool sky(ivec2 q){ return texelFetch(uD, q, 0).r > .999999; }`;
/** the way every surface faces, as a colour */
const SHAPE = AT + `void main(){ ivec2 q = ivec2(vUv * uIn); if (sky(q)) { o = vec4(INK, 1.); return; } vec3 p = at(q), n = mat3(uEye) * faces(q, p); vec3 c = n * .5 + .5; float far = smoothstep(200., 5200., -p.z); c = mix(c, vec3(dot(c, vec3(.33))), .30); o = vec4(mix(c * .98, INK, far * .72), 1.); }`;
/** where the sun gets to, asked of the same maps as in the game: each of the four has a colour, from near to far */
const SUN = AT + `uniform sampler2DShadow uShadow; uniform mat4 uShadowM[4]; uniform vec4 uTx; uniform vec3 uSunDir;
  void main(){ ivec2 q = ivec2(vUv * uIn); if (sky(q)) { o = vec4(INK, 1.); return; } vec3 p = at(q), n = mat3(uEye) * faces(q, p), wp = (uEye * vec4(p, 1.)).xyz; float ndl = dot(n, uSunDir), lit = 1.; vec3 dye = vec3(.45, .55, .62);
    for (int i = 0; i < 4; i++) { float tx = abs(uTx[i]); vec3 s = (uShadowM[i] * vec4(wp + n * tx * 2., 1.)).xyz; vec2 a = abs(s.xy); if (max(a.x, a.y) > .97 || s.z > 1.) continue; vec2 uv = s.xy * .25 + .25 + vec2(float(i & 1), float(i >> 1)) * .5; float z = s.z - (tx * 2. + .2) / (2048. * tx + 1800.); lit = 0.; for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) lit += texture(uShadow, vec3(uv + vec2(x, y) / 4096., z)) / 9.; dye = i == 0 ? vec3(.98, .80, .42) : i == 1 ? vec3(.93, .46, .28) : i == 2 ? vec3(.42, .68, .55) : vec3(.38, .55, .80); break; }
    o = vec4(mix(INK * 1.5, dye, lit * (.30 + .70 * smoothstep(-.02, .55, ndl)) * step(-.02, ndl)), 1.); }`;
/** how much of the sky each corner sees */
const SHADE = `uniform sampler2D uAO; const vec3 PAPER = vec3(.925, .894, .822); void main(){ float a = texture(uAO, vUv).r; o = vec4(PAPER * mix(.06, 1., pow(a, 2.4)), 1.); }`;
const LOOK = `uniform sampler2D uT; uniform vec3 uZ; uniform vec2 uIn; vec4 w4(float f){ float a = f * f, b = a * f; return vec4(-.5 * b + a - .5 * f, 1.5 * b - 2.5 * a + 1., -1.5 * b + 2. * a + .5 * f, .5 * b - .5 * a); }
  vec4 fine(vec2 u){ vec2 s = vec2(textureSize(uT, 0)), p = u * s - .5, f = fract(p); ivec2 b = ivec2(floor(p)), hi = ivec2(s) - 1; vec4 x = w4(f.x), y = w4(f.y), c = vec4(0.); for (int j = 0; j < 4; j++) for (int i = 0; i < 4; i++) c += texelFetch(uT, clamp(b + ivec2(i - 1, j - 1), ivec2(0), hi), 0) * x[i] * y[j]; return vec4(clamp(c.rgb, 0., 1.), 1.); }
  void main(){ vec2 u = uZ.xy + (vUv - uZ.xy) / uZ.z; o = `;
/** on the page: APART.show(old view, new view, where the line is from 0 to 1, { x, y, z }: the point looked at and how many times larger) */
export const APART = `window.APART = (() => {
  const E = castleView.world.E, R = E.R, U = E.U, M4 = U.uPrevVP.value.constructor, v = value => ({ value }), make = (fs, u) => { const m = E.mCopy.clone(); m.fragmentShader = 'precision highp float; precision highp int; precision highp sampler2DShadow; in vec2 vUv; out vec4 o; ' + fs; m.uniforms = u; m.needsUpdate = true; return m; };
  const S = { uD: v(null), uInv: v(new M4()), uEye: v(new M4()), uIn: v({ x: 1, y: 1 }) }, Z = v({ x: .5, y: .5, z: 1 });
  const shape = make(${JSON.stringify(SHAPE)}, S), sun = make(${JSON.stringify(SUN)}, { ...S, uShadow: U.uShadow, uShadowM: U.uShadowM, uTx: U.uShadowTexel, uSunDir: U.uSunDir }), shade = make(${JSON.stringify(SHADE)}, { uAO: v(null) });
  const points = make(${JSON.stringify(LOOK + `texelFetch(uT, clamp(ivec2(u * uIn), ivec2(0), ivec2(uIn) - 1), 0); }`)}, { uT: v(null), uZ: Z, uIn: S.uIn }), whole = make(${JSON.stringify(LOOK + `fine(u); }`)}, { uT: v(null), uZ: Z, uIn: S.uIn }); let big = null;
  const draw = name => {
    if (name === 'shape') return E.pass(shape, null); if (name === 'sun') return E.pass(sun, null); if (name === 'shade') { shade.uniforms.uAO.value = E.ao1.texture; return E.pass(shade, null); }
    if (name === 'small') { const f = E.mFin.uniforms, was = [f.uC.value, f.uBloom.value]; points.uniforms.uT.value = E.main.texture; E.pass(points, big); f.uC.value = big.texture; f.uBloom.value = 0; E.pass(E.mFin, null); [f.uC.value, f.uBloom.value] = was; return; }
    if (Z.value.z > 1.0005) { E.pass(E.mFx, big); whole.uniforms.uT.value = big.texture; return E.pass(whole, null); } E.pass(E.mFx, null);
  };
  return { show(a, b, x, z) {
    const W = E.canvas.width, H = E.canvas.height; if (!big || big.width !== E.oW || big.height !== E.oH) { big && big.dispose(); big = E._rt(E.oW, E.oH); }
    S.uD.value = E.main.depthTexture; S.uInv.value.copy(E.cam.projectionMatrix).invert(); S.uEye.value.copy(E.cam.matrixWorld); S.uIn.value = { x: E.main.width, y: E.main.height }; Object.assign(Z.value, z || { x: .5, y: .5, z: 1 });
    const c = Math.round(W * x); R.setScissorTest(true); if (c < W) { R.setScissor(c, 0, W - c, H); draw(a); } if (c > 0) { R.setScissor(0, 0, c, H); draw(b); } R.setScissorTest(false); R.setScissor(0, 0, W, H);
  }, spot(x, y, z) { const p = new U.uCam.value.constructor(x, y, z).applyMatrix4(E.VP); return { x: p.x * .5 + .5, y: p.y * .5 + .5 }; }, size: () => [E.main.width * E.main.height, E.oW * E.oH] };
})()`;
