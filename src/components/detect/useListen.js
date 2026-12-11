import { useEffect, useRef } from 'react';

/**
 * Synthetic audio for the simulation: a buzzing tone whose loudness follows the
 * nearest Aedes mosquito, plus filtered noise for the chosen background. It is
 * not a recording and not the actual wingbeat of any species.
 */
export function useListen(simRef, on) {
  const ctxRef = useRef(null);
  useEffect(() => {
    if (!on) return undefined;
    let ctx;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return undefined;
    }
    ctxRef.current = ctx;
    const master = ctx.createGain();
    master.gain.value = 0.6;
    master.connect(ctx.destination);

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 490;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 9;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 6;
    lfo.connect(lfoGain).connect(osc.frequency);
    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = 2200;
    const buzzGain = ctx.createGain();
    buzzGain.gain.value = 0;
    osc.connect(tone).connect(buzzGain).connect(master);

    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    const nf = ctx.createBiquadFilter();
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0;
    noise.connect(nf).connect(noiseGain).connect(master);

    osc.start();
    lfo.start();
    noise.start();

    const id = setInterval(() => {
      const S = simRef.current;
      let best = null;
      for (const m of S.aedes) if (!best || m.amp > best.amp) best = m;
      const now = ctx.currentTime;
      if (best) osc.frequency.setTargetAtTime(best.f0, now, 0.1);
      buzzGain.gain.setTargetAtTime(S.paused ? 0 : Math.min(0.22, S.level * 0.28), now, 0.05);
      let g = 0;
      switch (S.noise) {
        case 'fan':
          nf.type = 'lowpass';
          nf.frequency.value = 450;
          g = 0.18;
          break;
        case 'rain':
          nf.type = 'highpass';
          nf.frequency.value = 900;
          g = 0.05 + Math.random() * 0.03;
          break;
        case 'speech':
          nf.type = 'bandpass';
          nf.frequency.value = 700;
          g = S.speechOn ? 0.12 : 0;
          break;
        case 'wind':
          nf.type = 'lowpass';
          nf.frequency.value = 220;
          g = 0.12 + S.gust * 0.3;
          break;
        default:
          nf.type = 'lowpass';
          nf.frequency.value = 300;
          g = 0.01;
      }
      noiseGain.gain.setTargetAtTime(S.paused ? 0 : g, now, 0.08);
    }, 50);

    return () => {
      clearInterval(id);
      ctx.close();
      ctxRef.current = null;
    };
  }, [on, simRef]);
}
