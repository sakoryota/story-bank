// Module 15: 60fps Audio-Driven Interviewer Lip-Sync & Micro-Expression Facial Rig Engine.
// Uses real Web Audio multi-band FFT formant analysis (low/mid/sibilant bands) to drive 6-viseme lip articulation,
// natural blinking, saccadic gaze, mood postures, and live candidate-turn micro-reactions at 60fps ($0, 0ms I/O).

const VR_RIG_STYLES = {
  bar_raiser: {
    bgTop: '#1E293B', bgBot: '#0F172A',
    suit: '#1E293B', shirt: '#E2E8F0', tie: '#4F46E5',
    skin: '#ECC4A3', skinShade: '#D7A57F',
    hair: '#1E2430', glasses: true, earrings: false,
    lipColor: '#B56E63', hairStyle: 'short_exec'
  },
  hiring_manager: {
    bgTop: '#134E4A', bgBot: '#0F172A',
    suit: '#0F3D3E', shirt: '#F8FAFC', tie: null,
    skin: '#F2CCB0', skinShade: '#DFAD8A',
    hair: '#3B2314', glasses: false, earrings: true,
    lipColor: '#B85C65', hairStyle: 'shoulder_wave'
  },
  tech_peer: {
    bgTop: '#312E81', bgBot: '#0F172A',
    suit: '#27273A', shirt: '#3F3F58', tie: null,
    skin: '#C48A64', skinShade: '#A9704C',
    hair: '#18181B', glasses: true, earrings: false,
    lipColor: '#995D50', hairStyle: 'cropped'
  },
  exec_vp: {
    bgTop: '#3B1D36', bgBot: '#0F172A',
    suit: '#2D1A2B', shirt: '#F1F5F9', tie: null,
    skin: '#F3D1B8', skinShade: '#DFB190',
    hair: '#4A2E20', glasses: false, earrings: true,
    lipColor: '#A84E5B', hairStyle: 'sleek_bob'
  }
};

function renderArticulatedAvatarSvg(personaId) {
  const p = VR_RIG_STYLES[personaId] || VR_RIG_STYLES.bar_raiser;
  const uid = 'rig_' + String(personaId || 'bar_raiser').replace(/[^a-z0-9]/gi, '');
  const hairBack = p.hairStyle === 'shoulder_wave'
    ? `<path d="M52 72 Q46 122 54 152 L146 152 Q154 122 148 72 Q142 36 100 34 Q58 36 52 72 Z" fill="${p.hair}"/>`
    : p.hairStyle === 'sleek_bob'
      ? `<path d="M54 70 Q50 112 60 132 L140 132 Q150 112 146 70 Q140 36 100 34 Q60 36 54 70 Z" fill="${p.hair}"/>`
      : '';
  const hairTop = p.hairStyle === 'cropped'
    ? `<path d="M64 76 Q65 44 100 42 Q135 44 136 76 Q128 58 100 58 Q72 58 64 76 Z" fill="${p.hair}"/>`
    : p.hairStyle === 'short_exec'
      ? `<path d="M62 78 Q62 42 100 40 Q138 42 138 78 Q130 56 108 55 Q82 54 62 78 Z" fill="${p.hair}"/>`
      : `<path d="M61 80 Q63 42 100 40 Q137 42 139 80 Q126 56 100 58 Q74 56 61 80 Z" fill="${p.hair}"/>`;
  const glassesSvg = p.glasses
    ? `<g opacity="0.88" stroke="#0F172A" stroke-width="2.1" fill="rgba(255,255,255,0.08)">
         <rect x="70" y="80" width="24" height="15" rx="4.5"/>
         <rect x="106" y="80" width="24" height="15" rx="4.5"/>
         <line x1="94" y1="87" x2="106" y2="87"/>
       </g>`
    : '';
  const tieSvg = p.tie
    ? `<polygon points="100,148 94,162 100,196 106,162" fill="${p.tie}"/>`
    : '';
  const earringsSvg = p.earrings
    ? `<circle cx="62" cy="100" r="2.2" fill="#E2E8F0"/><circle cx="138" cy="100" r="2.2" fill="#E2E8F0"/>`
    : '';

  return `<svg viewBox="0 0 200 200" class="h-full w-full select-none" aria-hidden="true">
    <defs>
      <linearGradient id="${uid}_bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${p.bgTop}"/>
        <stop offset="100%" stop-color="${p.bgBot}"/>
      </linearGradient>
      <radialGradient id="${uid}_face" cx="50%" cy="42%" r="58%">
        <stop offset="0%" stop-color="${p.skin}"/>
        <stop offset="100%" stop-color="${p.skinShade}"/>
      </radialGradient>
      <clipPath id="${uid}_eyeL"><ellipse cx="82" cy="87.5" rx="8.5" ry="5.2"/></clipPath>
      <clipPath id="${uid}_eyeR"><ellipse cx="118" cy="87.5" rx="8.5" ry="5.2"/></clipPath>
    </defs>
    <rect width="200" height="200" fill="url(#${uid}_bg)"/>
    <circle cx="100" cy="76" r="78" fill="rgba(255,255,255,0.04)"/>

    <!-- Shoulders & Suit -->
    <g data-rig="torso">
      <path d="M24 202 Q34 152 100 148 Q166 152 176 202 Z" fill="${p.suit}"/>
      <polygon points="84,148 100,178 116,148" fill="${p.shirt}"/>
      ${tieSvg}
      <rect x="88" y="128" width="24" height="25" rx="10" fill="${p.skinShade}"/>
    </g>

    <!-- Articulated Head Group (60fps Tilt, Nod, Gaze, Blink & 6-Viseme Mouth) -->
    <g data-rig="head" style="transform-origin: 100px 104px;">
      ${hairBack}
      <!-- Ears -->
      <ellipse cx="63" cy="92" rx="4.5" ry="8" fill="${p.skinShade}"/>
      <ellipse cx="137" cy="92" rx="4.5" ry="8" fill="${p.skinShade}"/>
      ${earringsSvg}

      <!-- Face Contour -->
      <path d="M64 84 C64 52, 136 52, 136 84 C136 116, 120 135, 100 135 C80 135, 64 116, 64 84 Z" fill="url(#${uid}_face)"/>
      <!-- Subtle cheek & jaw depth -->
      <ellipse cx="77" cy="102" rx="9" ry="5" fill="${p.lipColor}" opacity="0.09"/>
      <ellipse cx="123" cy="102" rx="9" ry="5" fill="${p.lipColor}" opacity="0.09"/>
      <path data-rig="jaw-shade" d="M84 128 Q100 134 116 128" fill="none" stroke="${p.skinShade}" stroke-width="2" opacity="0.45"/>

      ${hairTop}

      <!-- Articulated Eyebrows -->
      <path data-rig="brow-l" d="M72 78 Q82 74.5 91 77.5" fill="none" stroke="${p.hair}" stroke-width="2.7" stroke-linecap="round"/>
      <path data-rig="brow-r" d="M109 77.5 Q118 74.5 128 78" fill="none" stroke="${p.hair}" stroke-width="2.7" stroke-linecap="round"/>

      <!-- Left & Right Eyes with Saccadic Pupils + Eyelid Blink Shutters -->
      <g>
        <ellipse cx="82" cy="87.5" rx="8.5" ry="5.1" fill="#F8FAFC"/>
        <g clip-path="url(#${uid}_eyeL)">
          <g data-rig="pupil-l">
            <circle cx="82" cy="87.5" r="3.7" fill="#1E293B"/>
            <circle cx="83.2" cy="86.2" r="1.2" fill="#FFFFFF" opacity="0.9"/>
          </g>
          <rect data-rig="lid-l" x="72" y="81" width="20" height="13" fill="${p.skinShade}" style="transform-origin: 82px 81px; transform: scaleY(0.06);"/>
        </g>
        <path d="M73.5 87.2 Q82 82.2 90.5 87.2" fill="none" stroke="#1E293B" stroke-width="1.4" opacity="0.72"/>
      </g>
      <g>
        <ellipse cx="118" cy="87.5" rx="8.5" ry="5.1" fill="#F8FAFC"/>
        <g clip-path="url(#${uid}_eyeR)">
          <g data-rig="pupil-r">
            <circle cx="118" cy="87.5" r="3.7" fill="#1E293B"/>
            <circle cx="119.2" cy="86.2" r="1.2" fill="#FFFFFF" opacity="0.9"/>
          </g>
          <rect data-rig="lid-r" x="108" y="81" width="20" height="13" fill="${p.skinShade}" style="transform-origin: 118px 81px; transform: scaleY(0.06);"/>
        </g>
        <path d="M109.5 87.2 Q118 82.2 126.5 87.2" fill="none" stroke="#1E293B" stroke-width="1.4" opacity="0.72"/>
      </g>

      ${glassesSvg}

      <!-- Nose -->
      <path d="M100 88 L98 103 Q100 105.5 103.5 103" fill="none" stroke="${p.skinShade}" stroke-width="2" stroke-linecap="round"/>

      <!-- 6-Viseme Articulated Mouth -->
      <g data-rig="mouth-group">
        <path data-rig="mouth-cavity" d="M89 115 Q100 116 111 115 Q100 116 89 115 Z" fill="#4A1D24" opacity="0.92"/>
        <path data-rig="mouth-teeth" d="M92 115 Q100 116 108 115" fill="none" stroke="#F8FAFC" stroke-width="2" stroke-linecap="round" opacity="0"/>
        <path data-rig="mouth-upper" d="M88 115 Q100 113.5 112 115" fill="none" stroke="${p.lipColor}" stroke-width="2.4" stroke-linecap="round"/>
        <path data-rig="mouth-lower" d="M89 115.5 Q100 117.5 111 115.5" fill="none" stroke="${p.lipColor}" stroke-width="2.1" stroke-linecap="round"/>
      </g>
    </g>

    <!-- Subtle Notepad Cue when Interviewer is Taking Notes -->
    <g data-rig="note-cue" opacity="0" style="transition: opacity 240ms ease;">
      <rect x="138" y="158" width="32" height="22" rx="4" fill="#F8FAFC" opacity="0.9"/>
      <line x1="143" y1="164" x2="164" y2="164" stroke="#64748B" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="143" y1="169" x2="160" y2="169" stroke="#64748B" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="143" y1="174" x2="156" y2="174" stroke="#6366F1" stroke-width="1.5" stroke-linecap="round"/>
    </g>
  </svg>`;
}

// Pure multi-band FFT -> Viseme parameter solver (unit-testable!)
function computeVisemeFromSpectrum(freqBytes, sampleRate = 48000, fftSize = 512) {
  if (!freqBytes || !freqBytes.length) return { open: 0, wide: 0, sibilant: 0, energy: 0 };
  const binHz = sampleRate / fftSize;
  const bandAvg = (loHz, hiHz) => {
    const start = Math.max(1, Math.floor(loHz / binHz));
    const end = Math.min(freqBytes.length - 1, Math.ceil(hiHz / binHz));
    if (end < start) return 0;
    let sum = 0;
    for (let i = start; i <= end; i++) sum += freqBytes[i];
    return sum / ((end - start + 1) * 255);
  };
  const low = bandAvg(120, 520);     // Fundamental & open vowels (ah/oh)
  const mid = bandAvg(520, 2300);    // Formants (ee/ae/eh)
  const high = bandAvg(2500, 6800);  // Fricatives/sibilants (s/f/v/th)
  const energy = Math.min(1, low * 1.45 + mid * 1.15 + high * 0.5);
  const open = energy < 0.04 ? 0 : Math.min(1, Math.max(0, (low * 1.9 + mid * 0.75 - 0.05) * 1.45));
  const wide = energy < 0.04 ? 0 : Math.max(-0.45, Math.min(0.55, (mid - low * 0.82) * 1.9));
  const sibilant = energy < 0.04 ? 0 : Math.min(1, Math.max(0, (high * 2.2 - low * 0.4)));
  return { open, wide, sibilant, energy };
}

const vrAvatarEngine = {
  openSmooth: 0,
  wideSmooth: 0,
  sibSmooth: 0,
  gazeX: 0,
  gazeY: 0,
  targetGazeX: 0,
  targetGazeY: 0,
  nextBlinkAt: 0,
  blinkEndAt: 0,
  blinkPendingDouble: false,
  nextSaccadeAt: 0,
  nodImpulse: 0,
  lastMood: 'attentive',
  liveReactionMood: null, // Subtle temporary micro-reaction while candidate is speaking
  liveReactionUntil: 0,
  freqBuf: null,

  triggerNod() {
    this.nodImpulse = 1.0;
  },

  applyLiveCandidateSignal({ eyeContactPct = null, elapsedSec = 0, isMonotone = false, silentSec = 0 } = {}) {
    const now = performance.now();
    if (elapsedSec > 130) {
      this.liveReactionMood = 'skeptical';
      this.liveReactionUntil = now + 2600;
    } else if (eyeContactPct !== null && eyeContactPct < 42) {
      this.liveReactionMood = 'curious';
      this.liveReactionUntil = now + 2000;
    } else if (isMonotone && elapsedSec > 18) {
      this.liveReactionMood = 'noting';
      this.liveReactionUntil = now + 2000;
    } else if (silentSec > 4.2 && elapsedSec > 6) {
      this.liveReactionMood = 'curious';
      this.liveReactionUntil = now + 1800;
    }
  },

  tickFrame(nowMs, { vrState, mood, ttsAnalyser, sampleRate = 48000 }) {
    const host = document.getElementById('vr-interviewer-svg');
    if (!host) return 0;

    // 1. Determine active expression mood (including live subtle reactions during candidate turn)
    let activeMood = mood || 'attentive';
    if (vrState === 'recording' && this.liveReactionMood && nowMs < this.liveReactionUntil) {
      activeMood = this.liveReactionMood;
    }
    if (activeMood !== this.lastMood) {
      if (activeMood === 'impressed') this.nodImpulse = 1.0;
      this.lastMood = activeMood;
    }

    // 2. Real-Time 60fps Audio-Driven Viseme Analysis
    let targetOpen = 0;
    let targetWide = 0;
    let targetSib = 0;
    let auraLevel = 0;

    if (vrState === 'interviewer_speaking') {
      if (ttsAnalyser && typeof ttsAnalyser.getByteFrequencyData === 'function') {
        if (!this.freqBuf || this.freqBuf.length !== ttsAnalyser.frequencyBinCount) {
          this.freqBuf = new Uint8Array(ttsAnalyser.frequencyBinCount);
        }
        ttsAnalyser.getByteFrequencyData(this.freqBuf);
        const vis = computeVisemeFromSpectrum(this.freqBuf, sampleRate, ttsAnalyser.fftSize);
        if (vis.energy > 0.03) {
          targetOpen = vis.open;
          targetWide = vis.wide;
          targetSib = vis.sibilant;
          auraLevel = Math.min(1, vis.energy * 1.35);
        } else {
          // Very quiet pause between words or Device TTS fallback check
          const deviceActive = typeof speechSynthesis !== 'undefined' && speechSynthesis.speaking;
          if (deviceActive) {
            targetOpen = Math.max(0, 0.25 + 0.35 * Math.sin(nowMs / 75) + 0.2 * Math.sin(nowMs / 131));
            targetWide = 0.2 * Math.sin(nowMs / 160);
            auraLevel = 0.35 + targetOpen * 0.45;
          }
        }
      } else {
        targetOpen = Math.max(0, 0.25 + 0.32 * Math.sin(nowMs / 82) + 0.2 * Math.sin(nowMs / 137));
        targetWide = 0.2 * Math.sin(nowMs / 170);
        auraLevel = 0.35 + targetOpen * 0.4;
      }
    } else if (vrState === 'interviewer_noting') {
      auraLevel = 0.14 + 0.1 * Math.sin(nowMs / 360);
    }

    // Fast attack / natural release smoothing
    const openAlpha = targetOpen > this.openSmooth ? 0.45 : 0.24;
    this.openSmooth += (targetOpen - this.openSmooth) * openAlpha;
    this.wideSmooth += (targetWide - this.wideSmooth) * 0.28;
    this.sibSmooth += (targetSib - this.sibSmooth) * 0.3;

    // 3. Physiological Blinking (2.6s - 5.2s randomized + occasional double-blink)
    if (!this.nextBlinkAt) this.nextBlinkAt = nowMs + 1800 + Math.random() * 2400;
    let lidScaleY = 0.06;
    if (nowMs >= this.nextBlinkAt && nowMs <= this.nextBlinkAt + 145) {
      const progress = (nowMs - this.nextBlinkAt) / 145;
      lidScaleY = Math.sin(progress * Math.PI);
    } else if (nowMs > this.nextBlinkAt + 145) {
      if (this.blinkPendingDouble) {
        this.blinkPendingDouble = false;
        this.nextBlinkAt = nowMs + 160;
      } else {
        this.blinkPendingDouble = Math.random() < 0.16;
        this.nextBlinkAt = nowMs + 2600 + Math.random() * 2700;
      }
    }
    if (activeMood === 'skeptical') lidScaleY = Math.max(lidScaleY, 0.24);

    // 4. Saccadic Gaze & Head Posture
    if (nowMs >= this.nextSaccadeAt) {
      this.nextSaccadeAt = nowMs + 1400 + Math.random() * 2400;
      if (vrState === 'interviewer_noting' || activeMood === 'noting') {
        this.targetGazeX = 2.0 + (Math.random() - 0.5) * 1.2;
        this.targetGazeY = 2.4;
      } else if (activeMood === 'skeptical') {
        this.targetGazeX = (Math.random() - 0.5) * 0.8;
        this.targetGazeY = -0.3;
      } else {
        this.targetGazeX = (Math.random() - 0.5) * 1.8;
        this.targetGazeY = (Math.random() - 0.5) * 1.1;
      }
    }
    this.gazeX += (this.targetGazeX - this.gazeX) * 0.14;
    this.gazeY += (this.targetGazeY - this.gazeY) * 0.14;

    if (this.nodImpulse > 0.005) this.nodImpulse *= 0.91;
    else this.nodImpulse = 0;

    const headTilt = activeMood === 'curious' ? 3.2 : activeMood === 'skeptical' ? -2.2 : activeMood === 'noting' ? 2.5 : Math.sin(nowMs / 2600) * 1.1;
    const headShiftY = (vrState === 'interviewer_noting' ? 2.4 : 0) + Math.sin(this.nodImpulse * Math.PI * 2) * 3.2 * this.nodImpulse;

    // 5. Apply Transforms to Articulated SVG Rig
    const headEl = host.querySelector('[data-rig="head"]');
    if (headEl) headEl.style.transform = `translateY(${headShiftY.toFixed(2)}px) rotate(${headTilt.toFixed(2)}deg)`;

    const lidL = host.querySelector('[data-rig="lid-l"]');
    const lidR = host.querySelector('[data-rig="lid-r"]');
    if (lidL) lidL.style.transform = `scaleY(${Math.max(0.06, Math.min(1, lidScaleY)).toFixed(3)})`;
    if (lidR) lidR.style.transform = `scaleY(${Math.max(0.06, Math.min(1, lidScaleY)).toFixed(3)})`;

    const pupL = host.querySelector('[data-rig="pupil-l"]');
    const pupR = host.querySelector('[data-rig="pupil-r"]');
    const gStr = `translate(${this.gazeX.toFixed(2)}px, ${this.gazeY.toFixed(2)}px)`;
    if (pupL) pupL.style.transform = gStr;
    if (pupR) pupR.style.transform = gStr;

    const browL = host.querySelector('[data-rig="brow-l"]');
    const browR = host.querySelector('[data-rig="brow-r"]');
    let browLift = 0;
    let browTilt = 0;
    if (activeMood === 'skeptical') { browLift = 1.6; browTilt = 4.5; }
    else if (activeMood === 'curious') { browLift = -1.8; browTilt = -2.2; }
    else if (activeMood === 'impressed') { browLift = -2.1; browTilt = -1.5; }
    else if (vrState === 'interviewer_speaking') { browLift = -this.openSmooth * 1.2; }
    if (browL) {
      browL.style.transformOrigin = '82px 76px';
      browL.style.transform = `translateY(${browLift.toFixed(2)}px) rotate(${browTilt.toFixed(1)}deg)`;
    }
    if (browR) {
      browR.style.transformOrigin = '118px 76px';
      browR.style.transform = `translateY(${browLift.toFixed(2)}px) rotate(${(-browTilt).toFixed(1)}deg)`;
    }

    // 6-Viseme Mouth Curves
    const openPx = this.openSmooth * 9.5;
    const widthDelta = this.wideSmooth * 5.2 - (this.openSmooth > 0.55 ? 2.2 : 0);
    const smileCurve = activeMood === 'impressed' ? 2.6 : activeMood === 'skeptical' ? -1.4 : 0.6;
    const lx = (88.5 - widthDelta).toFixed(1);
    const rx = (111.5 + widthDelta).toFixed(1);
    const topY = (114.6 - openPx * 0.22 - smileCurve * 0.15).toFixed(1);
    const botY = (115.6 + openPx * 0.92 + smileCurve * 0.35).toFixed(1);
    const cornerY = (115.0 - smileCurve * 0.45).toFixed(1);

    const cavity = host.querySelector('[data-rig="mouth-cavity"]');
    const teeth = host.querySelector('[data-rig="mouth-teeth"]');
    const upper = host.querySelector('[data-rig="mouth-upper"]');
    const lower = host.querySelector('[data-rig="mouth-lower"]');
    if (cavity) {
      cavity.setAttribute('d', `M${lx} ${cornerY} Q100 ${topY} ${rx} ${cornerY} Q100 ${botY} ${lx} ${cornerY} Z`);
      cavity.setAttribute('opacity', openPx > 0.7 ? '0.94' : '0');
    }
    if (teeth) {
      const teethVis = openPx > 1.8 || this.sibSmooth > 0.28;
      teeth.setAttribute('d', `M${(92 - widthDelta * 0.4).toFixed(1)} ${(Number(topY) + 1.8).toFixed(1)} Q100 ${(Number(topY) + 2.4).toFixed(1)} ${(108 + widthDelta * 0.4).toFixed(1)} ${(Number(topY) + 1.8).toFixed(1)}`);
      teeth.setAttribute('opacity', teethVis ? String(Math.min(0.92, openPx / 5 + this.sibSmooth * 0.5)) : '0');
    }
    if (upper) upper.setAttribute('d', `M${lx} ${cornerY} Q100 ${topY} ${rx} ${cornerY}`);
    if (lower) lower.setAttribute('d', `M${lx} ${cornerY} Q100 ${botY} ${rx} ${cornerY}`);

    const noteCue = host.querySelector('[data-rig="note-cue"]');
    if (noteCue) noteCue.setAttribute('opacity', vrState === 'interviewer_noting' ? '1' : '0');

    return auraLevel;
  }
};
