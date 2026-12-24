/**
 * SYMBIOTE AUDIO ENGINE — a synthesized "dark phonk" organ.
 *
 * No audio files: the drone is generated with the WebAudio graph so the
 * experience stays self-contained and loads instantly.
 *
 *   sub sine (A0) ─┐
 *   saw pair (A1,  ├─→ lowpass (LFO sweep) ─→ pulse gain ─→ master ─→ analyser
 *   detuned +7ct) ─┤
 *   noise texture ┘
 *
 * `getBass()` averages the lowest FFT bins and writes it into the frame
 * state so the GLSL turbulence + entity scale react to the low end.
 */

import { frameState, damp } from "./frame-state";

const FFT_SIZE = 1024;
const BASS_BIN_COUNT = 9; // bins 0..8 ≈ 0–350 Hz @48kHz

export class SymbioteAudioEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private master: GainNode | null = null;
  private nodes: AudioNode[] = [];
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private bassSmoothed = 0;
  private stopTimer: ReturnType<typeof setInterval> | null = null;
  private bassResetTimer: ReturnType<typeof setTimeout> | null = null;
  playing = false;

  async start(): Promise<void> {
    if (this.playing) return;
    if (this.bassResetTimer) {
      clearTimeout(this.bassResetTimer);
      this.bassResetTimer = null;
    }
    if (!this.ctx) this.build();
    const ctx = this.ctx!;
    if (ctx.state === "suspended") await ctx.resume();

    // fade the creature in
    const now = ctx.currentTime;
    this.master!.gain.cancelScheduledValues(now);
    this.master!.gain.setValueAtTime(0.0001, now);
    this.master!.gain.exponentialRampToValueAtTime(0.5, now + 2.2);

    this.playing = true;
    frameState.audioPlaying = true;
    // feed the frame state from the analyser on its own heartbeat
    this.stopTimer = setInterval(() => this.sampleBass(), 33);
  }

  stop(): void {
    if (!this.playing || !this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
    this.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
    this.playing = false;
    frameState.audioPlaying = false;
    if (this.stopTimer) {
      clearInterval(this.stopTimer);
      this.stopTimer = null;
    }
    if (this.bassResetTimer) clearTimeout(this.bassResetTimer);
    this.bassResetTimer = setTimeout(() => {
      frameState.bass = 0;
      this.bassResetTimer = null;
    }, 900);
  }

  toggle(): Promise<void> {
    return this.playing ? Promise.resolve(this.stop()) : this.start();
  }

  /** normalized 0..1 low-frequency energy, smoothed; 0 when silent */
  getBass(): number {
    return this.playing ? this.bassSmoothed : 0;
  }

  /** spectrum snapshot for the visualizer (returns copy, length = bins) */
  getSpectrum(bins = 48): number[] {
    if (!this.analyser || !this.freqData || !this.playing) {
      return new Array(bins).fill(0);
    }
    this.analyser.getByteFrequencyData(this.freqData);
    const usable = Math.floor(this.freqData.length * 0.5);
    const per = Math.max(1, Math.floor(usable / bins));
    const out: number[] = [];
    for (let b = 0; b < bins; b++) {
      let sum = 0;
      for (let i = 0; i < per; i++) sum += this.freqData[b * per + i] ?? 0;
      out.push(sum / per / 255);
    }
    return out;
  }

  dispose(): void {
    this.stop();
    if (this.bassResetTimer) {
      clearTimeout(this.bassResetTimer);
      this.bassResetTimer = null;
    }
    this.nodes.forEach((n) => n.disconnect());
    this.nodes = [];
    void this.ctx?.close();
    this.ctx = null;
    this.analyser = null;
  }

  /* ------------------------------------------------------------------ */

  private build(): void {
    const ctx = new AudioContext();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = 0.0001;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = FFT_SIZE;
    analyser.smoothingTimeConstant = 0.78;
    this.analyser = analyser;
    this.freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));

    master.connect(analyser);
    analyser.connect(ctx.destination);
    this.master = master;

    // --- sub sine: the abyss ---
    const sub = ctx.createOscillator();
    sub.type = "sine";
    sub.frequency.value = 27.5; // A0
    const subGain = ctx.createGain();
    subGain.gain.value = 0.5;
    sub.connect(subGain).connect(master);
    sub.start();
    this.nodes.push(sub, subGain);

    // --- detuned saw pair through a breathing lowpass ---
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 220;
    lp.Q.value = 6;
    lp.connect(master);

    for (const [freq, detune, level] of [
      [55, -7, 0.16],
      [55, 7, 0.16],
      [110, -12, 0.07],
    ] as const) {
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = freq;
      osc.detune.value = detune;
      const g = ctx.createGain();
      g.gain.value = level;
      osc.connect(g).connect(lp);
      osc.start();
      this.nodes.push(osc, g);
    }

    // LFO sweeping the filter — the "breathing" menace
    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 140;
    lfo.connect(lfoGain).connect(lp.frequency);
    lfo.start();
    this.nodes.push(lfo, lfoGain, lp);

    // --- pulsing kick: scheduled gain chop on the sub (phonk pulse) ---
    const pulse = ctx.createGain();
    pulse.gain.value = 1;
    const pulseLfo = ctx.createOscillator();
    pulseLfo.type = "sine";
    pulseLfo.frequency.value = 0.86; // ~ tempo of a heavy trap heartbeat
    const pulseShape = ctx.createGain();
    pulseShape.gain.value = 0.42;
    pulseLfo.connect(pulseShape).connect(pulse.gain);
    pulseLfo.start();
    subGain.disconnect();
    subGain.connect(pulse).connect(master);
    this.nodes.push(pulse, pulseLfo, pulseShape);

    // --- air texture: filtered noise ---
    const noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;
    noise.loop = true;
    const noiseBp = ctx.createBiquadFilter();
    noiseBp.type = "bandpass";
    noiseBp.frequency.value = 620;
    noiseBp.Q.value = 0.6;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.014;
    noise.connect(noiseBp).connect(noiseGain).connect(master);
    noise.start();
    this.nodes.push(noise, noiseBp, noiseGain);
  }

  private sampleBass(): void {
    if (!this.analyser || !this.freqData || !this.playing) return;
    this.analyser.getByteFrequencyData(this.freqData);
    let sum = 0;
    for (let i = 0; i < BASS_BIN_COUNT; i++) sum += this.freqData[i];
    const target = Math.min(1, sum / BASS_BIN_COUNT / 190);
    this.bassSmoothed += (target - this.bassSmoothed) * damp(0.033, 0.18);
    frameState.bass = this.bassSmoothed;
  }
}

/** module singleton — shared by the render loop and the visualizer */
export const symbioteAudio = new SymbioteAudioEngine();
