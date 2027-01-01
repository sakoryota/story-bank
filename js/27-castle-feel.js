// Module 27: How the castle town answers a hand. Every press is met at once, by ink and by sound; gold is seen to travel to the purse; what is raised comes down with some weight.
// Nothing in here changes the town. Other modules say what happened and this one lets it be felt. Where the reader has asked for less motion only the sounds remain.

const castleFeel = { bits: [], raf: 0, at: null, el: null, since: 0, busy: false, given: true };
const castleStill = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** presses that settle something gather for a moment before they land: milliseconds */
const CASTLE_WEIGHTY = { practice: 170, mock: 170, build: 140, 'do-work': 160, festival: 160, sail: 140, 'buy-ship': 140, pact: 160, gift: 120, clear: 90 };
/** an answer given to somebody: the brush only runs along the line that was chosen, and the talk goes on */
const CASTLE_LIGHTLY = { say: 120, guest: 120, kata: 120 };

// ==================== INK AND GOLD ON THE GLASS ====================
/* bits: nami, a ring of ink opening out / hane, ink thrown from a stamped button / kona, a flake of gold leaf on its way to the purse.
   t0 and d in seconds, places in pixels of the page. The sheet is only drawn on while something is alive */
function castleThrow(L) { const F = castleFeel; if (castleStill() || !castleView.built) return; F.bits.push(...L); if (!F.raf) F.raf = requestAnimationFrame(castleKona); }
function castleKona(now) {
  const F = castleFeel, cv = castleEl('castle-kona'), c = cv.getContext('2d'), k = Math.min(2, devicePixelRatio || 1), W = Math.round(cv.clientWidth * k), H = Math.round(cv.clientHeight * k); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); const t = now / 1000, base = [k, 0, 0, k, 0, 0];
  F.bits = F.bits.filter(b => {
    const u = (t - b.t0) / b.d; if (u < 0) return true; if (u >= 1) { if (b.land) b.land(); return false; } c.setTransform(...base);
    if (b.k === 'nami') { const e = 1 - Math.pow(1 - u, 4), r = b.r0 + (b.r1 - b.r0) * e; c.strokeStyle = b.c; c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const a = b.a + i / 26 * 6.2832, w = .5 + .5 * Math.sin(i * 2.4 + b.a * 9) * Math.sin(i * .7 + b.a); c.globalAlpha = Math.pow(1 - u, 1.6) * (.35 + .6 * w) * b.v; c.lineWidth = (.7 + 2.6 * w) * (1 - .6 * e); c.beginPath(); c.arc(b.x, b.y, r * (1 + .035 * Math.sin(i * 1.9 + b.a * 5)), a, a + .27); c.stroke(); } }
    else if (b.k === 'hane') { const e = 1 - Math.pow(1 - u, 3), x = b.x + b.vx * e, y = b.y + b.vy * e + 26 * u * u; c.globalAlpha = Math.pow(1 - u, .8) * .9; c.fillStyle = b.c; c.beginPath(); c.ellipse(x, y, b.s * (1 + 1.6 * (1 - e)), b.s * (1 - .35 * (1 - e)), Math.atan2(b.vy, b.vx), 0, 6.2832); c.fill(); }
    else { const s = u * u * (3 - 2 * u), v = 1 - s, X = v * v * v * b.x + 3 * v * v * s * b.p[0] + 3 * v * s * s * b.q[0] + s * s * s * b.to[0], Y = v * v * v * b.y + 3 * v * v * s * b.p[1] + 3 * v * s * s * b.q[1] + s * s * s * b.to[1], f = Math.cos(b.spin * t + b.a), g = Math.abs(f), z = b.s * (1 - .45 * s); c.globalAlpha = Math.min(1, u * 9) * (u > .94 ? (1 - u) / .06 : 1); c.translate(X, Y); c.rotate(b.a + t * b.spin * .4); c.scale(1, .22 + .78 * g); c.fillStyle = `rgb(${Math.round(168 + 87 * g ** 3)} ${Math.round(124 + 112 * g ** 3)} ${Math.round(58 + 130 * g ** 5)})`; c.beginPath(); c.moveTo(-z, -z * .5); c.lineTo(z * .3, -z * .9); c.lineTo(z, z * .3); c.lineTo(-z * .2, z * .8); c.closePath(); c.fill(); }
    return true;
  });
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; F.raf = F.bits.length ? requestAnimationFrame(castleKona) : 0; if (!F.raf) c.clearRect(0, 0, W, H);
}
const castleNow = () => performance.now() / 1000;
function castleRing(x, y, big = 1, c = '#f6eedd') { const t0 = castleNow(); castleThrow([0, .07].map((d, i) => ({ k: 'nami', x, y, t0: t0 + d, d: .55 + .12 * big, r0: 4, r1: (i ? 21 : 34) * big, a: Math.random() * 6.28, v: i ? .6 : .9, c }))); }
function castleSplash(el) { const r = el.getBoundingClientRect(), t0 = castleNow(), c = el.classList.contains('is-now') ? '#b5301f' : '#17181a'; castleThrow(Array.from({ length: 15 }, (_, i) => { const a = Math.random() * 6.28, h = Math.cos(a), v = Math.sin(a); return { k: 'hane', x: r.left + r.width * (.5 + .46 * h), y: r.top + r.height * (.5 + .34 * v), vx: h * (14 + 34 * Math.random()), vy: v * 20 - 9 * Math.random(), s: 1 + 2.3 * Math.random() ** 2, t0: t0 + .01 * (i % 4), d: .42 + .3 * Math.random(), c }; })); }

// ==================== NUMBERS THAT ARE FELT ====================
/** a few words that rise from a place and are gone */
function castleUku(text, x, y, kind = '') { if (!castleView.built) return; const el = document.createElement('b'); el.className = 'ct-uku' + (kind ? ' is-' + kind : ''); el.textContent = text; el.style.left = Math.round(x) + 'px'; el.style.top = Math.round(y) + 'px'; castleEl('view-castle').append(el); setTimeout(() => el.remove(), 1700); }
/** the same beside whatever was pressed last */
function castleUkuHere(text, kind = 'paid') { const q = castleFeel.at || [innerWidth / 2, innerHeight / 2]; castleUku(text, q[0] + 26, q[1] - 16, kind); }
/** where a number stands on the page, or null while it is out of sight */
function castleStand(id) { const el = castleEl(id), r = el && el.getBoundingClientRect(); return r && r.width && getComputedStyle(el).visibility !== 'hidden' ? r : null; }
/** gold leaf, the more of it the more there is, on its way from one place of the glass to another. land: what happens there as it arrives. Answers how many flakes there are */
function castleFlakes(near, to, n, land) {
  const m = Math.round(Math.min(34, 7 + 9 * Math.log10(1 + n))), t0 = castleNow(); castleThrow(Array.from({ length: m }, (_, i) => { const a = -1.57 + (Math.random() - .5) * 3.6, R = 60 + 130 * Math.random(), p = [near[0] + Math.cos(a) * R, near[1] + Math.sin(a) * R * .8]; return { k: 'kona', x: near[0] + 14 * (Math.random() - .5), y: near[1] + 10 * (Math.random() - .5), p, q: [p[0] * .35 + to[0] * .65 + 60 * (Math.random() - .5), to[1] + 90 + 70 * Math.random()], to, s: 3.4 + 4.6 * Math.random(), a: Math.random() * 6.28, spin: 5 + 9 * Math.random(), t0: t0 + .34 * i / m, d: .66 + .26 * Math.random(), land: i % 3 ? null : land }; })); return m;
}
/** gold leaves the place where it was earned and flies to the purse. Answers how long the number has to wait for the first of it */
function castleGold(n) {
  const r = castleStand('castle-koku'), F = castleFeel, now = performance.now(); if (!r || !(n > 0)) return 0; const near = F.at && now - F.since < 2600 ? F.at : [innerWidth / 2, innerHeight * .60]; castleUkuTop('金 +' + castleNum(n), 'gain'); if (castleStill()) { castlePlaySound('kin', { n: 3 }); return 0; }
  castlePlaySound('kin', { n: Math.min(9, 3 + Math.round(castleFlakes(near, [r.left + r.width * .5, r.top + r.height * .55], n, () => castleBeat('castle-koku')) / 5)), late: .56 }); return 640;
}
function castlePaid(n) { if (n > 0) castleUkuTop('金 −' + castleNum(n), 'paid'); }
/** beside the line of numbers at the head of the screen, where nothing else is written */
function castleUkuTop(text, kind) { const el = castleEl('castle-koku'), r = castleStand('castle-koku') && el.closest('.ct-nums').getBoundingClientRect(); if (r) castleUku(text, r.right + 18, r.top + r.height * .5, kind); }
/** one beat of a number as something reaches it */
function castleBeat(id) { const el = castleEl(id); if (el && el.animate && !castleStill()) el.animate([{ scale: 1 }, { scale: 1.12, offset: .3 }, { scale: 1 }], { duration: 260, easing: 'cubic-bezier(.16, 1, .3, 1)' }); }

// ==================== PRESSES ====================
/** the first thing any press gets, before anybody has worked out what it means */
function castleMet(e) {
  const F = castleFeel; F.at = [e.clientX, e.clientY]; F.since = performance.now(); F.el = e.target.closest('button, [data-act]'); F.given = !F.el; if (F.el && e.pointerType !== 'touch') castleGive(); // a finger may only be pushing the page along: it is answered when it lets go
}
function castleGive() { const F = castleFeel, b = F.el; if (F.given) return; F.given = true; const no = b.disabled || b.getAttribute('aria-disabled') === 'true'; castleRing(...F.at, no ? .6 : 1); castlePlaySound(no ? 'dame' : 'osu'); }
/** a click nobody has answered yet: a finger lifted, or the return key on a button */
function castleClicked(b) { const F = castleFeel; if (F.el === b && !F.given) { castleGive(); return; } if (F.el !== b || performance.now() - F.since > 1200) castleKeyed(b); }
/** the same for a key that stands for a button */
function castleKeyed(el) { const F = castleFeel, r = el && !el.hidden && el.getBoundingClientRect(); if (!r || !r.width) return; F.el = el; F.given = true; F.at = [r.left + Math.min(r.width / 2, 60), r.top + r.height / 2]; F.since = performance.now(); el.classList.add('is-hit'); setTimeout(() => el.classList.remove('is-hit'), 130); castleRing(...F.at, .8); castlePlaySound('osu'); }
/** a press that settles something: the brush is held down for a breath, ink flies, and only then does it happen */
async function castleStamp(b, act, then) {
  const F = castleFeel, light = CASTLE_LIGHTLY[act], ms = light || CASTLE_WEIGHTY[act], mark = light ? 'is-done' : 'is-stamp'; if (!ms) { then(); return; } if (F.busy) return; F.busy = true; b.classList.add(mark); if (!light) { castlePlaySound('kettei'); castleSplash(b); } await castleWait(castleStill() ? 0 : ms); F.busy = false; b.classList.remove(mark); if (castleView.on) then();
}
/** what was paid for is finished: a small phrase, once the noise of making it has died down */
function castleWell(ms) { setTimeout(() => { if (castleView.on) castlePlaySound('dekita'); }, ms); }
/** it cannot be done, said kindly: a shake of the head from whatever was pressed, two soft knocks, and the reason */
function castleRefuse(why) { const el = castleFeel.el; castlePlaySound('dame'); if (el && el.isConnected && el.animate && !castleStill()) el.animate([0, -5, 4, -3, 1.5, 0].map(x => ({ translate: x + 'px 0' })), { duration: 340, easing: 'cubic-bezier(.3, 0, .3, 1)' }); if (why) castleSay(why); }
