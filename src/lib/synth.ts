// Sons do macaquinho gerados no navegador com Web Audio, sem nenhum arquivo de áudio.
// Tudo passa por um AnalyserNode, que o canvas usa para desenhar a onda neon no chão.

export class MonkeySynth {
  ctx: AudioContext;
  master: GainNode;
  analyser: AnalyserNode;
  private noise: AudioBuffer;

  constructor() {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.7;
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 2048;
    this.master.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    // 2 segundos de ruído branco, reaproveitado por todos os sons
    const len = this.ctx.sampleRate * 2;
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  }

  resume() {
    return this.ctx.state === 'suspended' ? this.ctx.resume() : Promise.resolve();
  }

  setMuted(muted: boolean) {
    this.master.gain.setTargetAtTime(muted ? 0 : 0.7, this.ctx.currentTime, 0.02);
  }

  private noiseSource() {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    return src;
  }

  /** Pratos de lata: osciladores quadrados em frequências "metálicas" + ruído agudo. */
  cymbal(when = this.ctx.currentTime) {
    const out = this.ctx.createGain();
    out.gain.setValueAtTime(0.0001, when);
    out.gain.exponentialRampToValueAtTime(0.55, when + 0.005);
    out.gain.exponentialRampToValueAtTime(0.0001, when + 0.45);

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6000;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 9500;
    bp.Q.value = 0.8;

    // Razões inspiradas em baterias eletrônicas clássicas: soam como metal batendo
    [205.3, 304.4, 369.6, 522.7, 540, 800].forEach((f) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.value = f * 2.1;
      osc.connect(bp);
      osc.start(when);
      osc.stop(when + 0.5);
    });
    const n = this.noiseSource();
    const nGain = this.ctx.createGain();
    nGain.gain.value = 0.6;
    n.connect(nGain).connect(hp);
    n.start(when);
    n.stop(when + 0.5);

    bp.connect(hp);
    hp.connect(out).connect(this.master);
  }

  /** Passinho de lata: um "tic" curto e grave. */
  step(when = this.ctx.currentTime) {
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, when);
    osc.frequency.exponentialRampToValueAtTime(90, when + 0.08);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.25, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.1);
    osc.connect(g).connect(this.master);
    osc.start(when);
    osc.stop(when + 0.12);
  }

  /** Estouro: ruído com filtro descendo + uma sub-batida que cai de tom. */
  boom(when = this.ctx.currentTime) {
    const n = this.noiseSource();
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(4000, when);
    lp.frequency.exponentialRampToValueAtTime(60, when + 1.6);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(1, when);
    ng.gain.exponentialRampToValueAtTime(0.0001, when + 1.8);
    n.connect(lp).connect(ng).connect(this.master);
    n.start(when);
    n.stop(when + 2);

    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, when);
    sub.frequency.exponentialRampToValueAtTime(28, when + 0.9);
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(1, when);
    sg.gain.exponentialRampToValueAtTime(0.0001, when + 1.2);
    sub.connect(sg).connect(this.master);
    sub.start(when);
    sub.stop(when + 1.3);
  }

  close() {
    this.ctx.close();
  }
}
