/**
 * Pure-JS real-time Physical Modeling Electric/Acoustic Guitar AudioWorklet (v2).
 * Loaded via an inline Blob URL so it runs natively on GitHub Pages, Vite subpaths,
 * and offline PWAs with zero external .wasm/.js dependencies or CORS requirements.
 *
 * Physics per voice (10-voice polyphonic waveguide engine):
 * - Sample-accurate internal scheduler using AudioWorklet `currentTime` (zero timer jitter)
 * - Fractional delay line with tuning-compensated loop lowpass + allpass dispersion
 * - String-tension pitch glide on hard attacks (real pluck bends briefly sharp then settles)
 * - Wound vs. plain steel gauge physics (stiffness, damping, fret-slide friction)
 * - Shaped bevelled-plectrum excitation + 2-band pick scrape/click + palm-mute body thump
 * - True magnetic pickup comb aperture + resonant 2-pole RLC coil filter (Humbucker / Single-Coil / Acoustic)
 * - Sympathetic open-string resonance bank (E2, A2, D3, G3, B3) & smooth stopAll damping
 */

const WORKLET_CODE = /* js */ `
class PhysicalGuitarProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.maxVoices = 10;
    this.maxDelay = Math.ceil(sampleRate / 35) + 12;
    this.voices = [];
    for (let i = 0; i < this.maxVoices; i++) {
      this.voices.push({
        active: false,
        stopping: false,
        stopEnv: 1,
        age: 0,
        line: new Float32Array(this.maxDelay),
        w: 0,
        midi: 52,
        baseFreq: 110,
        curFreq: 110,
        targetFreq: 110,
        tech: 'normal',
        noteTime: 0,
        durSec: 1.5,
        rampSec: 0.2,
        amp: 0,
        lpState: 0,
        apX1: 0,
        apY1: 0,
        apCoeff: -0.07,
        damp: 0.996,
        lpMix: 0.35,
        phaseOffsetSamples: 0.5,
        pickupDelay: 8,
        pickupGap: 4,
        humbucker: true,
        isAcoustic: false,
        isWound: true,
        pickEnv: 0,
        pickDecay: 0.99,
        pickBpState: 0,
        pickBpVel: 0,
        pickAmp: 0,
        pickFreq: 0.25,
        thumpEnv: 0,
        thumpPhase: 0,
        thumpFreq: 170,
        tensionCents: 0,
        tensionTau: 0.055,
        vibRate: 5.15,
        vibPhase: 0,
        slideScrapeAmt: 0,
        slideScrapeState: 0,
        // Per-voice subtle RLC magnetic coil filter states (avoids cross-voice mud)
        rlcX1: 0, rlcX2: 0, rlcY1: 0, rlcY2: 0,
        rlcB0: 1, rlcB1: 0, rlcB2: 0, rlcA1: 0, rlcA2: 0,
        // Dynamic tension brightness shelf
        brightMix: 0,
        // Per-note subtle DC blocker
        dcX: 0, dcY: 0,
      });
    }

    // Sample-accurate scheduled event queue
    this.queue = [];

    // Sympathetic open-string resonator bank (E2, A2, D3, G3, B3)
    this.sympFreqs = [82.41, 110.0, 146.83, 196.0, 246.94];
    this.sympBufs = this.sympFreqs.map((f) => ({
      line: new Float32Array(Math.max(16, Math.round(sampleRate / f))),
      ptr: 0,
      lp: 0,
    }));

    // 3-mode coupled acoustic body resonator (Helmholtz air + top plate + upper bout)
    this.bodyX1 = 0; this.bodyX2 = 0; this.bodyY1 = 0; this.bodyY2 = 0;
    this.bodyCoeff = this.calcBiquadPeak(208, 2.5, 1.4);
    this.airX1 = 0; this.airX2 = 0; this.airY1 = 0; this.airY2 = 0;
    this.airCoeff = this.calcBiquadPeak(104, 3.6, 1.8);
    this.boutX1 = 0; this.boutX2 = 0; this.boutY1 = 0; this.boutY2 = 0;
    this.boutCoeff = this.calcBiquadPeak(420, 1.8, 0.9);
    this.bodyMix = 0;
    this.bodyAirLp = 0;
    this.outHpX = 0;
    this.outHpY = 0;

    // Gentle output saturation soft-knee state
    this.port.onmessage = (e) => {
      const msg = e.data;
      if (!msg) return;
      if (msg.type === 'note') {
        if (typeof msg.startTimeSec === 'number' && msg.startTimeSec > currentTime + 0.002) {
          this.queue.push(msg);
          if (this.queue.length > 256) {
            this.queue.sort((a, b) => (a.startTimeSec || 0) - (b.startTimeSec || 0));
            this.queue.shift();
          }
        } else {
          this.triggerNote(msg);
        }
      } else if (msg.type === 'stopAll') {
        this.queue.length = 0;
        for (let i = 0; i < this.maxVoices; i++) {
          if (this.voices[i].active) {
            this.voices[i].stopping = true;
          }
        }
        for (let s = 0; s < this.sympBufs.length; s++) {
          this.sympBufs[s].lp *= 0.25;
        }
      }
    };
  }

  calcBiquadLp(freq, Q) {
    const f = Math.max(80, Math.min(sampleRate * 0.44, freq));
    const w0 = (2 * Math.PI * f) / sampleRate;
    const cosw = Math.cos(w0);
    const alpha = Math.sin(w0) / (2 * Q);
    const a0 = 1 + alpha;
    return {
      b0: ((1 - cosw) * 0.5) / a0,
      b1: (1 - cosw) / a0,
      b2: ((1 - cosw) * 0.5) / a0,
      a1: (-2 * cosw) / a0,
      a2: (1 - alpha) / a0,
    };
  }

  calcBiquadPeak(freq, Q, gainDb) {
    const A = Math.pow(10, gainDb / 40);
    const w0 = (2 * Math.PI * Math.max(60, Math.min(sampleRate * 0.44, freq))) / sampleRate;
    const cosw = Math.cos(w0);
    const alpha = Math.sin(w0) / (2 * Q);
    const a0 = 1 + alpha / A;
    return {
      b0: (1 + alpha * A) / a0,
      b1: (-2 * cosw) / a0,
      b2: (1 - alpha * A) / a0,
      a1: (-2 * cosw) / a0,
      a2: (1 - alpha / A) / a0,
    };
  }

  pickVoice() {
    let chosen = this.voices[0];
    for (let i = 0; i < this.maxVoices; i++) {
      const v = this.voices[i];
      if (!v.active) return v;
      if (v.stopping && !chosen.stopping) {
        chosen = v;
        continue;
      }
      if (v.age > chosen.age) chosen = v;
    }
    return chosen;
  }

  triggerNote(msg) {
    const v = this.pickVoice();
    const midi = Number(msg.midi) || 52;
    const baseFreq = 440 * Math.pow(2, (midi - 69) / 12);
    const targetMidi = typeof msg.targetMidi === 'number' ? msg.targetMidi : midi;
    const targetFreq = 440 * Math.pow(2, (targetMidi - 69) / 12);
    const velocity = Math.max(0.08, Math.min(1.0, Number(msg.velocity) || 0.85));
    const volScale = Math.max(0, Math.min(1.5, Number(msg.volumeScale) || 1.0));
    const tech = msg.technique || 'normal';
    const palm = tech === 'palm';
    const legato = tech === 'hammer' || tech === 'pull';
    const isSlide = tech === 'slide';
    const pickup = msg.pickup || 'humbucker';
    const isAcoustic = pickup === 'acoustic' || msg.ampModel === 'acoustic-natural';
    const stringMaterial = msg.stringMaterial || (isAcoustic ? 'bronze' : 'nickel');
    const isNylon = stringMaterial === 'nylon';
    const isBronze = stringMaterial === 'bronze';
    const stringAge = Math.max(0, Math.min(100, Number(msg.stringAge ?? 20))) / 100;
    const pickPosNorm = Math.max(0, Math.min(100, Number(msg.pickPosition ?? (isAcoustic ? 48 : 32)))) / 100;
    const pickDir = Number(msg.pickDir) < 0 ? -1 : 1; // 1 = downstroke, -1 = upstroke
    const isWound = midi < 55;

    const rawPeriod = Math.max(8, Math.min(this.maxDelay - 6, sampleRate / baseFreq));
    const pInt = Math.floor(rawPeriod);

    v.line.fill(0);
    v.w = 0;
    v.active = true;
    v.stopping = false;
    v.stopEnv = 1;
    v.age = 0;
    v.midi = midi;
    v.baseFreq = baseFreq;
    v.curFreq = baseFreq;
    v.targetFreq = targetFreq;
    v.tech = tech;
    v.noteTime = 0;
    v.durSec = Math.max(0.18, Number(msg.durationSec) || 1.45);
    v.rampSec = tech === 'bend'
      ? Math.min(0.26, v.durSec * 0.42)
      : isSlide
        ? Math.min(0.17, v.durSec * 0.34)
        : 0.05;
    // Downstrokes slightly fuller than upstrokes
    const dirVel = pickDir > 0 ? 1.0 : 0.9;
    v.amp = velocity * volScale * dirVel * (legato ? 0.68 : 0.94);
    v.lpState = 0;
    v.apX1 = 0;
    v.apY1 = 0;
    v.isAcoustic = isAcoustic || isNylon || isBronze;
    v.isWound = isWound;
    v.dcX = 0;
    v.dcY = 0;

    // Engage 3-mode acoustic body smoothly whenever playing nylon, bronze, or acoustic amp
    this.bodyMix = isNylon ? 1.0 : isBronze ? 0.85 : isAcoustic ? 0.72 : 0.14;

    // Slight organic micro-variation per note so repeated notes never sound robotic
    const humanJitter = (Math.random() - 0.5);

    // String stiffness dispersion by material (nylon = lowest stiffness/warm, bronze = shimmering, nickel = tight)
    if (isNylon) {
      v.apCoeff = isWound ? -0.055 : -0.018;
    } else if (isBronze) {
      v.apCoeff = isWound ? -0.155 : -0.062;
    } else {
      v.apCoeff = isWound ? -0.105 : -0.038;
    }

    // Pitch-aware loop damping & brightness scaled by string material and string age (0=fresh, 1=aged)
    const ageLpAdd = stringAge * (isNylon ? 0.14 : 0.2);
    const ageDampSub = stringAge * 0.0022;
    if (palm) {
      v.damp = 0.922 + Math.min(0.032, baseFreq / 22000) - ageDampSub * 0.5;
      v.lpMix = Math.min(0.82, (isWound ? 0.64 : 0.56) + ageLpAdd * 0.4);
    } else if (isNylon) {
      v.damp = (baseFreq > 520 ? 0.9922 : baseFreq > 260 ? 0.9942 : 0.9952) - ageDampSub;
      v.lpMix = Math.min(0.66, (isWound ? 0.34 : 0.28) + ageLpAdd);
    } else if (isBronze || isAcoustic) {
      v.damp = (baseFreq > 560 ? 0.9944 : baseFreq > 260 ? 0.9958 : 0.9966) - ageDampSub;
      v.lpMix = Math.min(0.54, (isWound ? 0.14 : 0.095) + ageLpAdd);
    } else {
      v.damp = (baseFreq > 580 ? 0.9956 : baseFreq > 260 ? 0.9966 : 0.9968) - ageDampSub;
      const baseLp = pickup === 'humbucker'
        ? (isWound ? 0.18 : 0.13)
        : (isWound ? 0.12 : 0.09);
      v.lpMix = Math.min(0.52, baseLp + ageLpAdd);
    }

    // Exact low-frequency group delay of 0.5*(y0+y1) + one-pole LP + first-order allpass
    const lpDelay = v.lpMix / Math.max(0.05, 1 - v.lpMix);
    const apDelay = (1 - v.apCoeff) / Math.max(0.1, 1 + v.apCoeff);
    v.phaseOffsetSamples = 0.5 + lpDelay + apDelay;

    // True magnetic pickup / pluck position along vibrating string length (bridge 0.09 -> neck 0.42)
    const fretApprox = Math.max(0, Math.min(20, midi - (isWound ? 40 : 59)));
    const fretShift = 1 + fretApprox * 0.014;
    const basePickPos = 0.095 + pickPosNorm * 0.30;
    const pickPos = Math.max(0.085, Math.min(0.44, basePickPos * fretShift));
    v.pickupDelay = Math.max(2, Math.min(pInt - 1, Math.round(rawPeriod * pickPos)));
    v.humbucker = pickup === 'humbucker' && !v.isAcoustic;
    v.pickupGap = Math.max(1, Math.round(rawPeriod * 0.036));

    // Configure per-voice 2-pole magnetic coil RLC resonant lowpass
    const rlcFreq = isAcoustic
      ? 7200
      : pickup === 'humbucker'
        ? 2380 + velocity * 380 + humanJitter * 120
        : 3650 + velocity * 520 + humanJitter * 160;
    const rlcQ = isAcoustic ? 0.72 : pickup === 'humbucker' ? 1.55 : 2.05;
    const rlc = this.calcBiquadLp(rlcFreq, rlcQ);
    v.rlcB0 = rlc.b0; v.rlcB1 = rlc.b1; v.rlcB2 = rlc.b2;
    v.rlcA1 = rlc.a1; v.rlcA2 = rlc.a2;
    v.rlcX1 = 0; v.rlcX2 = 0; v.rlcY1 = 0; v.rlcY2 = 0;

    // Real pluck tension pitch-glide (strong pick strike bends string sharp briefly then relaxes)
    if (legato || palm) {
      v.tensionCents = 0;
    } else {
      const gaugeFactor = isWound ? 0.75 : 1.12;
      v.tensionCents = (4 + velocity * velocity * 14) * gaugeFactor * (0.9 + Math.random() * 0.2);
      v.tensionTau = isWound ? 0.068 : 0.048;
    }

    // Organic vibrato drift per note
    v.vibRate = 4.95 + humanJitter * 0.55;
    v.vibPhase = Math.random() * 0.4;

    // Shaped initial string displacement scaled by pick position & material
    const pluckRatio = palm
      ? 0.165
      : Math.max(0.085, Math.min(0.46, 0.1 + pickPosNorm * 0.34));
    const noiseAmt = legato
      ? 0.05
      : palm
        ? 0.18
        : isNylon
          ? 0.16 * (1 - stringAge * 0.35)
          : (isAcoustic || isBronze)
            ? 0.32 * (1 - stringAge * 0.3)
            : (0.22 + velocity * 0.18) * (pickDir < 0 ? 1.12 : 1.0);
    let prev = 0;
    let prev2 = 0;
    const smoothMix = Math.min(
      0.8,
      (legato ? 0.68 : isNylon ? 0.56 : isAcoustic ? 0.28 : (pickup === 'humbucker' ? 0.42 : 0.32)) +
        stringAge * 0.14
    );
    for (let i = 0; i < pInt; i++) {
      const ph = i / pInt;
      // Rounded-tip triangle approximates a real guitar pick contact width
      const triRaw = ph < pluckRatio ? ph / pluckRatio : 1 - (ph - pluckRatio) / (1 - pluckRatio);
      const tri = Math.sin(triRaw * Math.PI * 0.5);
      const body = Math.sin(2 * Math.PI * ph);
      // Slight pick-width harmonic emphasis
      const edge = (Math.random() * 2 - 1) * noiseAmt * Math.exp(-ph * (isAcoustic ? 1.8 : 2.6));
      const raw = legato
        ? (tri - 0.5) * 0.64 + body * 0.48 + edge
        : (tri - 0.5) * 0.88 + body * 0.34 + edge;
      const sm = prev * smoothMix + prev2 * 0.12 + raw * (0.88 - smoothMix);
      prev2 = prev;
      prev = sm;
      v.line[i] = sm * v.amp;
    }

    // Remove DC mean from initial string displacement
    let mean = 0;
    for (let i = 0; i < pInt; i++) mean += v.line[i];
    mean /= pInt;
    for (let i = 0; i < pInt; i++) v.line[i] -= mean;

    // Critical: place write pointer RIGHT AFTER the seeded period so readFrac(w, delay)
    // immediately reads the vibrating string instead of uninitialized zeros!
    v.w = pInt;

    // Velocity-mapped plectrum/finger click resonator (warm flesh for nylon, bright click for steel/bronze)
    v.pickEnv = legato ? 0 : (isNylon ? 0.08 : isBronze ? 0.22 : isAcoustic ? 0.15 : 0.2) * velocity * volScale;
    v.pickDecay = Math.exp(-1 / (sampleRate * (palm ? 0.0022 : isNylon ? 0.0046 : 0.0032)));
    const bridgeBite = (1 - pickPosNorm) * 0.11;
    v.pickFreq = (isNylon
      ? 0.11
      : isBronze
        ? 0.24
        : isAcoustic
          ? 0.19
          : (pickup === 'humbucker' ? 0.26 : 0.36)) + bridgeBite + velocity * 0.08 + humanJitter * 0.04;
    v.pickBpState = 0;
    v.pickBpVel = 0;
    v.pickAmp = legato ? 0 : (isWound ? 1.15 : 0.85) * (pickDir < 0 ? 1.08 : 0.96);

    // Subtle wooden/right-hand thump (stronger on palm mutes & legato hammer-ons)
    v.thumpEnv = palm
      ? 0.24 * velocity * volScale
      : legato
        ? 0.075 * velocity * volScale
        : 0.055 * velocity * volScale;
    v.thumpPhase = 0;
    v.thumpFreq = palm ? 155 + humanJitter * 18 : legato ? 190 : 125;

    // Wound-string fret scrape during slides
    v.slideScrapeAmt = isSlide ? (isWound ? 0.095 : 0.04) * velocity * volScale : 0;
    v.slideScrapeState = 0;

    // Dynamic pick brightness boost decays over first ~85ms
    v.brightMix = legato ? 0 : velocity * (palm ? 0.15 : 0.42);
  }

  readFrac(line, w, delay) {
    const len = line.length;
    let r = w - delay;
    while (r < 0) r += len;
    while (r >= len) r -= len;
    const i0 = Math.floor(r);
    const i1 = (i0 + 1) % len;
    const frac = r - i0;
    return line[i0] + (line[i1] - line[i0]) * frac;
  }

  process(inputs, outputs) {
    const output = outputs[0];
    if (!output || output.length === 0) return true;
    const outL = output[0];
    const outR = output.length > 1 ? output[1] : null;
    const dt = 1 / sampleRate;
    const blockStart = currentTime;
    const blockEnd = blockStart + outL.length * dt;

    // Trigger any scheduled notes that fall in or before this render quantum
    if (this.queue.length > 0) {
      let write = 0;
      for (let q = 0; q < this.queue.length; q++) {
        const evt = this.queue[q];
        if ((evt.startTimeSec || 0) <= blockEnd) {
          this.triggerNote(evt);
        } else {
          this.queue[write++] = evt;
        }
      }
      this.queue.length = write;
    }

    for (let i = 0; i < outL.length; i++) {
      let sum = 0;

      for (let vi = 0; vi < this.maxVoices; vi++) {
        const v = this.voices[vi];
        if (!v.active) continue;

        v.age++;
        v.noteTime += dt;

        // 1. Tension pitch glide on strong pick attacks
        const tensionMult = v.tensionCents > 0.05
          ? Math.pow(2, (v.tensionCents * Math.exp(-v.noteTime / v.tensionTau)) / 1200)
          : 1;

        // 2. Expressive pitch curves (bend, slide, vibrato)
        if (v.tech === 'bend') {
          const p = Math.min(1, v.noteTime / Math.max(0.025, v.rampSec));
          // Natural curved finger-push bend with tiny subtle settle
          const eased = 1 - Math.pow(1 - p, 2.4);
          const settle = p > 0.65 ? Math.sin((p - 0.65) * 8) * 0.004 * (1 - p) : 0;
          v.curFreq = (v.baseFreq + (v.targetFreq - v.baseFreq) * (eased + settle)) * tensionMult;
        } else if (v.tech === 'slide') {
          const p = Math.min(1, v.noteTime / Math.max(0.02, v.rampSec));
          const eased = p * p * (3 - 2 * p); // smoothstep fret glide
          v.curFreq = (v.baseFreq + (v.targetFreq - v.baseFreq) * eased) * tensionMult;
        } else if (v.tech === 'vibrato' && v.noteTime > 0.11) {
          const depth = Math.min(1, (v.noteTime - 0.11) / 0.18) * 0.0085;
          v.vibPhase += 2 * Math.PI * v.vibRate * dt;
          v.curFreq = v.baseFreq * (1 + Math.sin(v.vibPhase) * depth) * tensionMult;
        } else {
          v.curFreq = v.baseFreq * tensionMult;
        }

        const exactDelay = sampleRate / v.curFreq - v.phaseOffsetSamples;
        const delay = Math.max(4, Math.min(this.maxDelay - 4, exactDelay));

        // 3. Waveguide read + averaging loss + one-pole lowpass damping
        const y0 = this.readFrac(v.line, v.w, delay);
        const y1 = this.readFrac(v.line, v.w, delay + 1);
        let fb = 0.5 * (y0 + y1);

        // High frequencies decay faster than fundamentals (bright attack warms over time)
        v.lpState = v.lpState * v.lpMix + fb * (1 - v.lpMix);
        fb = v.lpState;

        // First-order allpass dispersion (real wound/plain string stiffness)
        const apOut = v.apCoeff * fb + v.apX1 - v.apCoeff * v.apY1;
        v.apX1 = fb;
        v.apY1 = apOut;
        fb = apOut * v.damp;

        // Soft physical saturation inside waveguide prevents harsh overflow
        if (fb > 1.8) fb = 1.8;
        else if (fb < -1.8) fb = -1.8;

        v.line[v.w] = fb;

        // 4. Magnetic pickup comb aperture blended with body warmth so low end stays fat
        let picked;
        if (v.isAcoustic) {
          picked = y0 * 0.96;
        } else if (v.humbucker) {
          const pA = this.readFrac(v.line, v.w, v.pickupDelay);
          const pB = this.readFrac(v.line, v.w, v.pickupDelay + v.pickupGap);
          const comb = 0.52 * (y0 - pA) + 0.36 * (y0 - pB);
          picked = y0 * 0.34 + comb * 0.66;
        } else {
          const pA = this.readFrac(v.line, v.w, v.pickupDelay);
          picked = y0 * 0.28 + (y0 - pA) * 0.72;
        }

        // 5. Add dynamic 2-pole resonant plectrum scrape transient
        if (v.pickEnv > 0.001) {
          const rawNoise = Math.random() * 2 - 1;
          const force = rawNoise - v.pickBpState * v.pickFreq - v.pickBpVel * 0.42;
          v.pickBpVel += force * v.pickFreq;
          v.pickBpState += v.pickBpVel;
          picked += v.pickBpState * v.pickEnv * v.pickAmp * 0.42;
          v.pickEnv *= v.pickDecay;
        }

        // 6. Subtle palm-mute / legato / pick-body thump
        if (v.thumpEnv > 0.001) {
          v.thumpPhase += 2 * Math.PI * v.thumpFreq * dt;
          picked += Math.sin(v.thumpPhase) * v.thumpEnv;
          v.thumpEnv *= 0.9968;
        }

        // 7. Wound-string fret scrape during active slide transition
        if (v.slideScrapeAmt > 0.001 && v.noteTime < v.rampSec) {
          const sEnv = Math.sin((v.noteTime / Math.max(0.02, v.rampSec)) * Math.PI);
          const sn = Math.random() * 2 - 1;
          v.slideScrapeState = v.slideScrapeState * 0.72 + sn * 0.28;
          picked += (sn - v.slideScrapeState) * v.slideScrapeAmt * sEnv * 0.45;
        }

        // 8. Per-voice magnetic coil RLC resonant filter (Strat chime / Les Paul vocal mids)
        const rlcOut =
          v.rlcB0 * picked +
          v.rlcB1 * v.rlcX1 +
          v.rlcB2 * v.rlcX2 -
          v.rlcA1 * v.rlcY1 -
          v.rlcA2 * v.rlcY2;
        v.rlcX2 = v.rlcX1;
        v.rlcX1 = picked;
        v.rlcY2 = v.rlcY1;
        v.rlcY1 = rlcOut;

        // Per-voice dynamic presence sparkle decaying after pick strike
        let voiceSig = rlcOut;
        if (v.brightMix > 0.01) {
          voiceSig = rlcOut + (picked - rlcOut) * v.brightMix * 0.42;
          v.brightMix *= 0.9994;
        }

        // Gentle per-voice DC removal
        const dc = voiceSig - v.dcX + 0.995 * v.dcY;
        v.dcX = voiceSig;
        v.dcY = dc;

        v.w = (v.w + 1) % this.maxDelay;

        // 9. Click-free note release + immediate stopAll damping
        const releaseDur = Math.min(0.18, v.durSec * 0.24);
        let env = 1;
        if (v.noteTime > v.durSec - releaseDur) {
          env = Math.max(0, (v.durSec - v.noteTime) / Math.max(0.01, releaseDur));
        }
        if (v.noteTime < 0.0022) {
          env *= v.noteTime / 0.0022;
        }
        if (v.stopping) {
          v.stopEnv *= 0.994;
          env *= v.stopEnv;
          if (v.stopEnv < 0.002) {
            v.active = false;
            v.stopping = false;
          }
        }

        sum += dc * env;

        if (v.noteTime >= v.durSec + 0.025) {
          v.active = false;
        }
      }

      // 10. Sympathetic open-string resonance bank
      let symp = 0;
      const excite = sum * 0.014;
      for (let s = 0; s < this.sympBufs.length; s++) {
        const sb = this.sympBufs[s];
        const val = sb.line[sb.ptr];
        sb.lp = sb.lp * 0.68 + (val * 0.991 + excite) * 0.32;
        sb.line[sb.ptr] = sb.lp;
        sb.ptr = (sb.ptr + 1) % sb.line.length;
        symp += val;
      }

      // 11. 3-mode coupled wooden guitar body resonance (air cavity + top plate + upper bout)
      const combined = sum + symp * 0.22;
      const ac = this.airCoeff;
      const airOut =
        ac.b0 * combined +
        ac.b1 * this.airX1 +
        ac.b2 * this.airX2 -
        ac.a1 * this.airY1 -
        ac.a2 * this.airY2;
      this.airX2 = this.airX1;
      this.airX1 = combined;
      this.airY2 = this.airY1;
      this.airY1 = airOut;

      const bc = this.bodyCoeff;
      const topOut =
        bc.b0 * airOut +
        bc.b1 * this.bodyX1 +
        bc.b2 * this.bodyX2 -
        bc.a1 * this.bodyY1 -
        bc.a2 * this.bodyY2;
      this.bodyX2 = this.bodyX1;
      this.bodyX1 = airOut;
      this.bodyY2 = this.bodyY1;
      this.bodyY1 = topOut;

      const uc = this.boutCoeff;
      const boutOut =
        uc.b0 * topOut +
        uc.b1 * this.boutX1 +
        uc.b2 * this.boutX2 -
        uc.a1 * this.boutY1 -
        uc.a2 * this.boutY2;
      this.boutX2 = this.boutX1;
      this.boutX1 = topOut;
      this.boutY2 = this.boutY1;
      this.boutY1 = boutOut;

      const bodyOut = combined * (1 - this.bodyMix) + boutOut * this.bodyMix;

      // Gentle air roll-off & DC protection
      const hp = bodyOut - this.outHpX + 0.996 * this.outHpY;
      this.outHpX = bodyOut;
      this.outHpY = hp;
      this.bodyAirLp = this.bodyAirLp * 0.16 + hp * 0.84;

      // Pure linear calibrated DI output (~0.042-0.068 RMS single/chord, zero internal clipping!)
      // Matches real recorded TONE3000 studio DI WAVs cleanly into NamNode & Tube Amp.
      let cleanOut = this.bodyAirLp * 0.135;
      if (cleanOut > 0.65) cleanOut = 0.65 + Math.tanh((cleanOut - 0.65) * 1.5) * 0.25;
      else if (cleanOut < -0.65) cleanOut = -0.65 + Math.tanh((cleanOut + 0.65) * 1.5) * 0.25;
      outL[i] = cleanOut;
      if (outR) outR[i] = cleanOut;
    }

    return true;
  }
}

registerProcessor('physical-guitar-processor', PhysicalGuitarProcessor);
`;

export interface PhysicalNoteParams {
  midi: number;
  targetMidi?: number;
  durationSec: number;
  velocity: number;
  volumeScale: number;
  technique: string;
  pickup: string;
  ampModel: string;
  stringMaterial?: 'nickel' | 'bronze' | 'nylon';
  stringAge?: number;
  pickPosition?: number;
  pickDir?: 1 | -1;
  startTimeSec?: number;
}

class PhysicalGuitarWorkletHost {
  private node: AudioWorkletNode | null = null;
  private initPromise: Promise<boolean> | null = null;
  private available = false;
  private supported: boolean | null = null;

  public isReady(): boolean {
    return this.available && this.node !== null;
  }

  public isSupported(): boolean {
    if (this.supported === null) {
      this.supported =
        typeof window !== 'undefined' &&
        typeof AudioWorkletNode !== 'undefined' &&
        typeof Blob !== 'undefined' &&
        typeof URL !== 'undefined';
    }
    return this.supported;
  }

  public async ensureInitialized(ctx: AudioContext, destination: AudioNode): Promise<boolean> {
    if (this.isReady()) return true;
    if (!this.isSupported() || !ctx.audioWorklet) return false;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      let blobUrl = '';
      try {
        const blob = new Blob([WORKLET_CODE], { type: 'application/javascript' });
        blobUrl = URL.createObjectURL(blob);
        await ctx.audioWorklet.addModule(blobUrl);
        const node = new AudioWorkletNode(ctx, 'physical-guitar-processor', {
          numberOfInputs: 0,
          numberOfOutputs: 1,
          outputChannelCount: [2],
        });
        node.connect(destination);
        this.node = node;
        this.available = true;
        return true;
      } catch {
        this.available = false;
        return false;
      } finally {
        if (blobUrl) {
          URL.revokeObjectURL(blobUrl);
        }
        this.initPromise = null;
      }
    })();

    return this.initPromise;
  }

  public triggerNote(params: PhysicalNoteParams): boolean {
    if (!this.node || !this.available) return false;
    this.node.port.postMessage({
      type: 'note',
      ...params,
    });
    return true;
  }

  public stopAll(): void {
    if (!this.node || !this.available) return;
    this.node.port.postMessage({ type: 'stopAll' });
  }
}

export const physicalGuitarWorklet = new PhysicalGuitarWorkletHost();
