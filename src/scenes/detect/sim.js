/*
 * BuzzGuard semi-field simulation.
 *
 * Follows the processing chain of Chapter 3 — 8 kHz audio, band-pass 100–3,500 Hz,
 * 2-s windows with a 1-s hop, 64-band log-mel spectrogram (hop 128 → 62.5 columns/s),
 * a score per window, threshold, 2-of-3 rule, merged events, CSV log — but the sound
 * and the CNN are SIMULATED: spectrogram columns are synthesised from the positions of
 * simulated insects and noise sources, and the "CNN score" is a noisy function of how
 * much Aedes wingbeat energy the window holds. Wingbeat frequencies are illustrative.
 */
function mulberry32(seed) {
  let a = seed >>> 0 || 1;
  return function rand() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const SR = 8000;
export const HOP = 128;
export const COLS_PER_S = SR / HOP; // 62.5
export const N_MELS = 64;
export const WINDOW_S = 2;
export const HOP_S = 1;
export const HISTORY_COLS = 320; // ≈ 5 s on screen
export const MODEL_VERSION = 'buzzguard-cnn-v1-int8';

export const NOISES = {
  quiet: { label: 'Quiet', mask: 0.05 },
  fan: { label: 'Fan', mask: 0.09 },
  rain: { label: 'Rain', mask: 0.11 },
  speech: { label: 'Speech', mask: 0.07 },
  wind: { label: 'Wind', mask: 0.1 },
};

/* Scene geometry (metres). */
const DEVICE = [-0.75, 0.62, 0.55];
const CONTAINER = [0.95, 0, -0.45];
export const DEVICE_SCALE = 0.02; // the 18 cm enclosure drawn at 2× (cm → m × 2)
export const DEVICE_ROT = Math.atan2(CONTAINER[0] - DEVICE[0], CONTAINER[2] - DEVICE[2]); // inlet faces the container
const INLET_LOCAL = [3, 4.2, 6.4]; // cm, from the enclosure model
const rot = (x, z) => [x * Math.cos(DEVICE_ROT) + z * Math.sin(DEVICE_ROT), -x * Math.sin(DEVICE_ROT) + z * Math.cos(DEVICE_ROT)];
const [ix, iz] = rot(INLET_LOCAL[0] * DEVICE_SCALE, INLET_LOCAL[2] * DEVICE_SCALE);
export const WORLD = {
  container: CONTAINER,
  device: DEVICE,
  inlet: [DEVICE[0] + ix, DEVICE[1] + INLET_LOCAL[1] * DEVICE_SCALE, DEVICE[2] + iz],
  enclosure: [6, 2.6, 5],
};
export const AUDIBLE_RANGE = 0.7; // simulated effective detection distance

const mel = (f) => 2595 * Math.log10(1 + f / 700);
const imel = (m) => 700 * (Math.pow(10, m / 2595) - 1);
const MEL_HI = mel(SR / 2);
export const MEL_CENTERS = Array.from({ length: N_MELS }, (_, i) => imel(((i + 1) * MEL_HI) / (N_MELS + 1)));
const MEL_BW = MEL_CENTERS.map((_, i) => Math.max(18, (imel(((i + 2) * MEL_HI) / (N_MELS + 1)) - imel((i * MEL_HI) / (N_MELS + 1))) * 0.32));
const BANDPASS = MEL_CENTERS.map((f) => 1 / (1 + Math.pow(100 / f, 4)) / (1 + Math.pow(f / 3500, 8)));

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const sigmoid = (x) => 1 / (1 + Math.exp(-x));
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

function makeInsects(n, seed, kind) {
  const r = mulberry32(seed);
  return Array.from({ length: n }, (_, i) => ({
    i,
    kind,
    // illustrative fundamentals: female Aedes aegypti in the mid-hundreds of Hz; a fly far lower
    f0: kind === 'aedes' ? 455 + r() * 70 : 175 + r() * 40,
    ax: 0.35 + r() * 0.5,
    ay: 0.15 + r() * 0.35,
    az: 0.3 + r() * 0.5,
    wx: 0.25 + r() * 0.5,
    wy: 0.4 + r() * 0.7,
    wz: 0.22 + r() * 0.45,
    px: r() * 6.3,
    py: r() * 6.3,
    pz: r() * 6.3,
    we: 0.035 + r() * 0.05,
    pe: r() * 6.3,
    h: 0.55 + r() * 0.5,
    pos: [0, 0, 0],
    amp: 0,
  }));
}

function placeInsect(m, t) {
  const home = WORLD.container;
  const [ix, iy, iz] = WORLD.inlet;
  let x = home[0] + Math.sin(m.wx * t + m.px) * m.ax;
  let y = m.h + Math.sin(m.wy * t + m.py) * m.ay;
  let z = home[2] + Math.sin(m.wz * t + m.pz) * m.az;
  if (m.kind === 'other') {
    x += Math.sin(t * 0.13 + m.pe) * 1.4;
    z += Math.cos(t * 0.11 + m.pe) * 1.1;
  }
  // periodic excursions toward the device inlet (where it can be heard)
  const e = smooth((Math.sin(m.we * t + m.pe) - 0.8) / 0.15);
  const jx = ix + 0.12 + Math.sin(t * 1.7 + m.px) * 0.12;
  const jy = iy + Math.sin(t * 2.1 + m.py) * 0.08;
  const jz = iz + 0.18 + Math.sin(t * 1.3 + m.pz) * 0.12;
  m.pos[0] = x + (jx - x) * e;
  m.pos[1] = y + (jy - y) * e;
  m.pos[2] = z + (jz - z) * e;
  const d = dist(m.pos, WORLD.inlet);
  m.amp = 1 / (1 + Math.pow(d / (AUDIBLE_RANGE * 0.64), 4));
  m.vel = e;
}

const pad = (n, w = 2) => String(n).padStart(w, '0');
function iso(ms) {
  // ISO 8601 in Philippine time (UTC+08:00), as the DS3231 would be set
  const d = new Date(ms + 8 * 3600 * 1000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}+08:00`;
}

export function createDetectSim({ released = 6, noise = 'quiet', otherInsects = false, threshold = 0.5, seed = 7 } = {}) {
  const S = {
    t: 0,
    speed: 1,
    paused: false,
    released,
    noise,
    otherInsects,
    threshold,
    seed,
    rtcStart: Date.UTC(2026, 11, 11, 1, 0, 0), // 09:00 PHT
    rand: mulberry32(seed * 977),
    aedes: makeInsects(released, seed, 'aedes'),
    others: makeInsects(1, seed + 31, 'other'),
    // spectrogram history (normalised 0..1) and per-column truth
    cols: Array.from({ length: HISTORY_COLS }, () => new Float32Array(N_MELS)),
    colTruth: new Float32Array(HISTORY_COLS),
    head: 0,
    colCount: 0,
    colAcc: 0,
    // per-window bookkeeping (columns since the last hop)
    winCols: [], // last 125 columns' features {s, conf, truth}
    windows: [],
    recent: [],
    eventOpen: null,
    events: [],
    episodes: [],
    episodeOpen: null,
    lastAudibleT: -99,
    log: [],
    nextEventId: 1,
    nextHop: WINDOW_S,
    nextStatus: 60,
    level: 0,
    otherLevel: 0,
    speechOn: false,
    speechT: 0,
    pitch: 160,
    gust: 0,
    lastDetectAt: -99,
    version: 0,
  };
  S.log.push('event_id,timestamp,duration_s,peak_conf,mean_conf,model_version');

  S.setReleased = (n) => {
    S.released = n;
    S.aedes = makeInsects(n, S.seed, 'aedes');
  };

  function synthColumn(out) {
    const r = S.rand;
    const nz = S.noise;
    const t = S.t;
    // speech bursts
    if (nz === 'speech' && t > S.speechT) {
      S.speechOn = !S.speechOn;
      S.speechT = t + (S.speechOn ? 0.4 + r() * 1.4 : 0.3 + r() * 1.0);
      S.pitch = 110 + r() * 110;
    }
    S.gust += (r() - 0.5) * 0.08;
    S.gust = Math.max(0, Math.min(1, S.gust * 0.995 + 0.003));

    let aedesSum = 0;
    let aedesMax = 0;
    let far = 0;
    let farF = 0;
    const comps = [];
    for (const m of S.aedes) {
      aedesSum += m.amp;
      aedesMax = Math.max(aedesMax, m.amp);
      if (m.amp > 0.04) comps.push([m.f0 * (1 + Math.sin(t * 3 + m.px) * 0.01), m.amp]);
      else {
        far += m.amp;
        farF += m.f0 * m.amp;
      }
    }
    if (far > 0) comps.push([farF / far, far]);
    let otherAmp = 0;
    if (S.otherInsects)
      for (const m of S.others) {
        otherAmp += m.amp;
        comps.push([m.f0, m.amp * 1.2]);
      }
    S.level = aedesSum;
    S.otherLevel = otherAmp;

    for (let b = 0; b < N_MELS; b++) {
      const fc = MEL_CENTERS[b];
      const bw = MEL_BW[b];
      let e = 0.00012 * (0.6 + r() * 0.8);
      for (const [f0, a] of comps) {
        for (let k = 1; k <= 7; k++) {
          const d = (fc - f0 * k) / (bw + k * 4);
          if (d > 4 || d < -4) continue;
          e += a * 0.06 * Math.pow(0.62, k - 1) * Math.exp(-0.5 * d * d);
        }
      }
      if (nz === 'fan') {
        e += 0.01 * Math.exp(-fc / 260) + 0.0012 * (0.7 + r() * 0.6);
        for (const h of [100, 200, 300]) {
          const d = (fc - h) / (bw + 6);
          e += 0.006 * Math.exp(-0.5 * d * d);
        }
      } else if (nz === 'rain') {
        e += 0.0028 * (0.4 + r() * 1.2) * (0.6 + fc / 4000) + (r() < 0.03 ? 0.02 * r() : 0);
      } else if (nz === 'speech' && S.speechOn) {
        const formant = Math.exp(-0.5 * ((fc - 550) / 220) ** 2) + 0.6 * Math.exp(-0.5 * ((fc - 1600) / 400) ** 2) + 0.3 * Math.exp(-0.5 * ((fc - 2600) / 400) ** 2);
        for (let k = 1; k <= 20; k++) {
          const d = (fc - S.pitch * k) / (bw + 3);
          if (d > 4 || d < -4) continue;
          e += 0.02 * formant * Math.exp(-0.5 * d * d);
        }
      } else if (nz === 'wind') {
        e += 0.03 * (0.3 + S.gust) * Math.exp(-fc / 180) + 0.0008 * r();
      }
      e *= BANDPASS[b];
      const db = 10 * Math.log10(e);
      out[b] = Math.max(0, Math.min(1, (db + 44) / 40));
    }
    const mask = NOISES[nz].mask + (nz === 'speech' && S.speechOn ? 0.05 : 0) + (nz === 'wind' ? S.gust * 0.06 : 0);
    const sNear = aedesSum / (aedesSum + mask);
    const conf = (S.otherInsects ? Math.min(1, otherAmp * 2.5) * 1.3 : 0) + (nz === 'speech' && S.speechOn ? 0.9 : 0) + (nz === 'fan' ? 0.2 : 0);
    return { s: sNear, conf, truth: aedesMax > 0.15 ? 1 : 0 };
  }

  function closeEvent(endT) {
    const ev = S.eventOpen;
    ev.end = endT;
    const dur = ev.end - ev.start;
    S.events.push(ev);
    S.log.push(`${ev.id},${iso(S.rtcStart + ev.start * 1000)},${dur.toFixed(0)},${ev.peak.toFixed(2)},${(ev.sum / ev.n).toFixed(2)},${MODEL_VERSION}`);
    S.eventOpen = null;
  }

  function hop() {
    const cols = S.winCols;
    const n = cols.length || 1;
    let x = 0;
    let conf = 0;
    let truth = 0;
    for (const c of cols) {
      x += c.s;
      conf += c.conf;
      truth += c.truth;
    }
    x /= n;
    conf /= n;
    const g = (S.rand() + S.rand() + S.rand() - 1.5) * 0.9; // ≈ N(0, 0.45) in logit space
    const score = sigmoid(9 * (x - 0.42) + conf * 2.2 - 0.4 + g);
    const positive = score > S.threshold;
    const w = { t1: S.t, t0: S.t - WINDOW_S, score, positive, truth: truth / n > 0.15 };
    S.windows.push(w);
    if (S.windows.length > 60) S.windows.shift();
    S.recent.push(positive);
    if (S.recent.length > 3) S.recent.shift();
    const votes = S.recent.filter(Boolean).length;
    if (votes >= 2) {
      if (!S.eventOpen) {
        // the event starts at the first positive window of the current run
        const firstPos = S.windows.slice(-3).find((q) => q.positive);
        S.eventOpen = { id: S.nextEventId++, start: firstPos ? firstPos.t0 : w.t0, peak: 0, sum: 0, n: 0 };
        S.lastDetectAt = S.t;
      }
      if (positive) {
        S.eventOpen.peak = Math.max(S.eventOpen.peak, score);
        S.eventOpen.sum += score;
        S.eventOpen.n += 1;
      }
    } else if (S.eventOpen) {
      closeEvent(S.t - HOP_S);
    }
    w.votes = votes;
    w.inEvent = !!S.eventOpen;
  }

  function trackTruth(truth) {
    if (truth) {
      S.lastAudibleT = S.t;
      if (!S.episodeOpen) S.episodeOpen = { start: S.t, end: S.t };
      S.episodeOpen.end = S.t;
    } else if (S.episodeOpen && S.t - S.lastAudibleT > 1) {
      S.episodes.push(S.episodeOpen);
      S.episodeOpen = null;
    }
  }

  S.step = (dtReal) => {
    if (S.paused) return;
    const dt = Math.min(dtReal, 0.1) * S.speed;
    S.colAcc += dt * COLS_PER_S;
    while (S.colAcc >= 1) {
      S.colAcc -= 1;
      S.t += 1 / COLS_PER_S;
      for (const m of S.aedes) placeInsect(m, S.t);
      for (const m of S.others) placeInsect(m, S.t * 1.3);
      const col = S.cols[S.head];
      const f = synthColumn(col);
      S.colTruth[S.head] = f.truth;
      S.head = (S.head + 1) % HISTORY_COLS;
      S.colCount++;
      S.winCols.push(f);
      if (S.winCols.length > WINDOW_S * COLS_PER_S) S.winCols.shift();
      trackTruth(f.truth);
      if (S.t >= S.nextHop) {
        S.nextHop += HOP_S;
        hop();
      }
      if (S.t >= S.nextStatus) {
        S.log.push(`# status,${iso(S.rtcStart + S.t * 1000)},running,windows=${Math.round(S.t - 1)}`);
        S.nextStatus += 60;
      }
    }
    if (S.log.length > 400) S.log.splice(1, S.log.length - 400);
    S.version++;
  };

  /** Event-level evaluation as in the semi-field protocol: a detection is correct within 2 s of a reference mark. */
  S.stats = () => {
    const eps = S.episodeOpen ? [...S.episodes, S.episodeOpen] : S.episodes;
    const evs = S.eventOpen ? [...S.events, { ...S.eventOpen, end: S.t }] : S.events;
    const hit = (ev, ep) => ev.start <= ep.end + 2 && ev.end >= ep.start - 2;
    const detected = eps.filter((ep) => evs.some((ev) => hit(ev, ep))).length;
    const fa = evs.filter((ev) => !eps.some((ep) => hit(ev, ep)) && S.t - ev.end > 2).length;
    const hours = Math.max(S.t, 1) / 3600;
    return { refs: eps.length, detected, events: evs.length, falseAlarms: fa, faPerHour: fa / hours, rate: eps.length ? detected / eps.length : null };
  };

  S.clock = () => iso(S.rtcStart + S.t * 1000);
  return S;
}
