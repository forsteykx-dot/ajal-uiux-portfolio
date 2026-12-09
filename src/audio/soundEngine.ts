interface ChainPreset {
  rate: number;
  top: number;
  q: number;
  lift: number;
  hall: number;
  level: number;
}

const NORMAL_CHAIN: ChainPreset = { rate: 1, top: 20000, q: 0.8, lift: 10, hall: 0, level: 1 };
const ZERO_G_CHAIN: ChainPreset = { rate: 2 ** (-5 / 12), top: 6000, q: 0.7, lift: 90, hall: 0.8, level: 1.1 };

function createReverbImpulse(ctx: AudioContext, seconds: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
    }
  }
  return buffer;
}

class AudioChain {
  ctx: AudioContext;
  noHall: boolean;
  music: GainNode;
  effects: GainNode;
  out: GainNode;
  lift: BiquadFilterNode;
  level: GainNode;
  top: BiquadFilterNode;
  hall?: GainNode;
  hallRoom?: ConvolverNode;

  constructor(ctx: AudioContext, noHall: boolean) {
    this.ctx = ctx;
    this.noHall = noHall;
    this.music = ctx.createGain();
    this.effects = ctx.createGain();
    this.out = ctx.createGain();

    this.lift = ctx.createBiquadFilter();
    this.lift.type = "highpass";
    this.lift.frequency.value = NORMAL_CHAIN.lift;

    this.level = ctx.createGain();
    this.level.gain.value = NORMAL_CHAIN.level;

    this.top = ctx.createBiquadFilter();
    this.top.type = "lowpass";
    this.top.frequency.value = NORMAL_CHAIN.top;
    this.top.Q.value = NORMAL_CHAIN.q;

    this.music.connect(this.lift).connect(this.level).connect(this.top);
    this.effects.connect(this.top);
    this.top.connect(this.out);
  }

  prepare(): void {
    if (!this.hallRoom && !this.noHall) {
      this.hallRoom = this.ctx.createConvolver();
      this.hallRoom.buffer = createReverbImpulse(this.ctx, 6);
    }
  }

  set(preset: ChainPreset, tau: number): void {
    const now = this.ctx.currentTime;
    const ramp = (param: AudioParam, value: number) => param.setTargetAtTime(value, now, tau);
    ramp(this.top.frequency, preset.top);
    ramp(this.top.Q, preset.q);
    ramp(this.lift.frequency, preset.lift);
    ramp(this.level.gain, preset.level);

    if (preset.hall && !this.hall && !this.noHall) {
      this.prepare();
      const damp = this.ctx.createBiquadFilter();
      damp.type = "lowpass";
      damp.frequency.value = 3500;
      this.hall = this.ctx.createGain();
      this.hall.gain.value = 0;
      this.top.connect(this.hallRoom!).connect(damp).connect(this.hall).connect(this.out);
    }
    if (this.hall) ramp(this.hall.gain, preset.hall);
  }
}

const randBetween = (min: number, max: number): number => min + Math.random() * (max - min);

class SynthKit {
  ctx: AudioContext;
  out: AudioNode;
  white?: AudioBuffer;

  constructor(ctx: AudioContext, out: AudioNode) {
    this.ctx = ctx;
    this.out = out;
  }

  noise(): AudioBuffer {
    if (this.white) return this.white;
    const { sampleRate } = this.ctx;
    const buf = this.ctx.createBuffer(1, sampleRate, sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    this.white = buf;
    return buf;
  }

  shaped(at: number, attack: number, duration: number, gainPeak: number, pan: number): GainNode {
    const g = this.ctx.createGain();
    const p = this.ctx.createStereoPanner();
    p.pan.value = pan;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(gainPeak, at + attack);
    g.gain.exponentialRampToValueAtTime(1e-4, at + duration);
    g.connect(p).connect(this.out);
    return g;
  }

  tone(
    at: number,
    fromFreq: number,
    toFreq: number,
    duration: number,
    gainPeak: number,
    type: OscillatorType = "sine",
    pan = 0,
    attack = 0.002,
  ): void {
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(fromFreq, at);
    if (toFreq !== fromFreq) osc.frequency.exponentialRampToValueAtTime(toFreq, at + duration);
    osc.connect(this.shaped(at, attack, duration, gainPeak, pan));
    osc.start(at);
    osc.stop(at + duration + 0.02);
  }

  burst(at: number, duration: number, gainPeak: number, freq: number, q: number, pan = 0): void {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise();
    src.loop = true;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = freq;
    bp.Q.value = q;
    src.connect(bp).connect(this.shaped(at, 0.001, duration, gainPeak, pan));
    src.start(at, Math.random() * 0.9);
    src.stop(at + duration + 0.02);
  }

  shards(
    at: number,
    count: number,
    span: number,
    gainPeak: number,
    minFreq = 2600,
    maxFreq = 9500,
    tailScale = 1,
  ): void {
    for (let i = 0; i < count; i++) {
      const delay = span * Math.random() ** 2.2;
      const freq = minFreq * (maxFreq / minFreq) ** +Math.random();
      this.tone(
        at + delay,
        freq,
        freq * 0.985,
        randBetween(0.018, 0.07) * tailScale,
        gainPeak * (1 - (delay / span) * 0.75) * randBetween(0.45, 1),
        "sine",
        randBetween(-0.8, 0.8),
        0.001,
      );
    }
  }
}

const DECK_SAMPLE_RATE = 32000;

class BufferDeck {
  ctx: AudioContext;
  src: string;
  out: GainNode;
  buffer?: AudioBuffer;
  loading?: Promise<AudioBuffer>;
  source?: AudioBufferSourceNode;
  at = 0;
  since = 0;
  rate = 1;
  wanted = false;

  constructor(ctx: AudioContext, src: string) {
    this.ctx = ctx;
    this.src = src;
    this.out = ctx.createGain();
  }

  load(): Promise<AudioBuffer> {
    return (this.loading ??= fetch(this.src)
      .then((res) => {
        if (!res.ok) throw new Error(`${res.status}`);
        return res.arrayBuffer();
      })
      .then(async (buf) => {
        try {
          return await new OfflineAudioContext(2, 1, DECK_SAMPLE_RATE).decodeAudioData(buf.slice(0));
        } catch {
          return await this.ctx.decodeAudioData(buf);
        }
      })
      .then((decoded) => {
        this.buffer = decoded;
        return decoded;
      })
      .catch((err) => {
        this.loading = undefined;
        throw err;
      }));
  }

  async play(): Promise<void> {
    this.wanted = true;
    const buffer = this.buffer ?? (await this.load());
    if (!this.wanted || this.source) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    src.playbackRate.value = this.rate;
    src.connect(this.out);
    src.start(0, this.at % buffer.duration);
    this.since = this.ctx.currentTime;
    this.source = src;
  }

  pause(): void {
    this.wanted = false;
    if (this.source) {
      this.advance();
      this.source.stop();
      this.source.disconnect();
      this.source = undefined;
    }
  }

  get playbackRate(): number {
    return this.rate;
  }

  set playbackRate(val: number) {
    this.advance();
    this.rate = val;
    this.source?.playbackRate.setValueAtTime(val, this.ctx.currentTime);
  }

  advance(): void {
    const now = this.ctx.currentTime;
    if (this.source && this.buffer) {
      this.at = (this.at + (now - this.since) * this.rate) % this.buffer.duration;
    }
    this.since = now;
  }
}

function playGlassHit(kit: SynthKit, blow: number, at: number, gainScale = 1, pitchScale = 1): void {
  const shatter = blow === 4;
  const invPitch = 1 / pitchScale;
  const rootPitch = Math.sqrt(pitchScale);
  kit.burst(at, (shatter ? 0.14 : 0.03) * invPitch, (shatter ? 0.34 : 0.13) * gainScale, 4200 * rootPitch, 0.6);
  kit.tone(
    at,
    (shatter ? 150 : 240) * rootPitch,
    (shatter ? 60 : 120) * rootPitch,
    (shatter ? 0.22 : 0.06) * invPitch,
    (shatter ? 0.2 : 0.06) * gainScale,
  );
  kit.shards(
    at + 0.01 * invPitch,
    shatter ? 46 : blow * 4,
    (shatter ? 1.3 : 0.12) * invPitch,
    (shatter ? 0.05 : 0.03) * gainScale,
    2600 * rootPitch,
    9500 * rootPitch,
    invPitch,
  );
}

const MUSIC_GAIN = 0.32;
const BOX_LOWPASS_HZ = 480;
const OPEN_LOWPASS_HZ = 20000;
const SFX_GAIN = 1.6;
const WAVE_BARS = [
  { x: 0.04, height: 0.28, width: 0.07, bin: 13 },
  { x: 0.16, height: 0.6, width: 0.075, bin: 10 },
  { x: 0.28, height: 0.46, width: 0.08, bin: 8 },
  { x: 0.43, height: 0.74, width: 0.17, bin: 5 },
  { x: 0.55, height: 0.92, width: 0.19, bin: 2 },
  { x: 0.68, height: 1, width: 0.19, bin: 0 },
  { x: 0.8, height: 0.86, width: 0.17, bin: 1 },
  { x: 0.915, height: 0.62, width: 0.14, bin: 4 },
];
const TICK_GAIN = 0.0277;
const FILTER_NOTES = [369.99, 440, 493.88, 554.37, 659.25, 739.99];
const CROSS_IN_S = 1;
const CROSS_OUT_S = 0.45;
const STEM_GAINS = [3, 1.8, 1.4, 1.2, 1, 1];
const GLASS_GAIN = 4.7;
const SHATTER_GAIN = 2.5;
const SHATTER_DUCK = 0.6;
const CRACK_DUCK = 0.3;
const CRACK_DUCK_HOLD = 0.1;
const SHATTER_DUCK_HOLD = 0.3;
const COMP_THRESHOLD = -2.5;
const COMP_MAKEUP = 0.849;
const PEEK_START_HZ = 420;
const PEEK_OPEN_HZ = 1900;
const PEEK_FILTER_TAU = 2.2;
const PEEK_GAIN_TAU = 0.25;
const PEEK_LEVEL = 0.4;
const PEEK_DUCK = 0.5;
const GAME_BUS_LEVEL = 0.75;

const NO_HOVER = matchMedia("(hover: none)");
const IS_SAFARI = /^((?!chrome|chromium|crios|fxios|edg|android).)*safari/i.test(navigator.userAgent);
const useDeckFallback = () => NO_HOVER.matches || IS_SAFARI;

export interface ArcadeTrackData {
  stems: Array<{ left: Float32Array; right?: Float32Array }>;
  rate: number;
  groove: number;
  bar: number;
}

export class SoundEngine {
  button: HTMLElement;
  onHeld: (held: boolean) => void = () => {};
  audio = new Audio();
  deck?: BufferDeck;
  ctx?: AudioContext;
  music?: GainNode;
  sfx?: GainNode;
  tickOut?: GainNode;
  chain?: AudioChain;
  plain?: GainNode;
  game?: GainNode;
  arcade = false;
  kit?: SynthKit;
  glassOut?: SynthKit;
  peeking = false;
  peekAsked = false;
  peekMusic?: AudioBuffer;
  peekNow?: () => void;
  peekFrom = -1;
  back?: GainNode;
  hushed = false;
  track?: ArcadeTrackData;
  stemBuffers: AudioBuffer[] = [];
  gameSources: AudioBufferSourceNode[] = [];
  stemGains: GainNode[] = [];
  gameBus?: GainNode;
  gameLevel = 0;
  master?: GainNode;
  muffle?: BiquadFilterNode;
  boxed = false;
  analyser?: AnalyserNode;
  bins = new Uint8Array(32);
  on = !NO_HOVER.matches;
  playing = false;
  available = true;
  world: "normal" | "dark" = "normal";
  rate = 1;
  tape?: { from: number; to: number; t: number; duration: number; done?: () => void };
  lastHover = 0;
  lastTick = 0;
  wave: SVGPathElement;
  levels = WAVE_BARS.map(() => 0);
  waveDrawn = "";
  waveWait = 0;
  recent = WAVE_BARS.map(() => 0);
  off = 0;

  constructor(button: HTMLElement, src: string) {
    this.button = button;
    this.wave = button.querySelector(".wave path")!;
    this.audio.src = src;
    this.audio.loop = true;
    this.audio.preload = "none";

    const warmup = () =>
      setTimeout(() => {
        if (this.audio.preload === "none") this.audio.preload = "auto";
      }, 2500);

    if (!useDeckFallback()) {
      if (document.readyState === "complete") warmup();
      else addEventListener("load", warmup, { once: true });
    }

    this.audio.preservesPitch = false;
    this.audio.addEventListener("error", () => {
      this.available = false;
      this.render();
    });

    button.addEventListener("click", () => this.toggle());

    const unlock = (ev: PointerEvent) => {
      if (!button.contains(ev.target as Node)) {
        removeEventListener("pointerdown", unlock);
        if (this.on) void this.start(false);
      }
    };
    if (!NO_HOVER.matches) addEventListener("pointerdown", unlock);

    addEventListener("pageshow", (ev) => {
      if (ev.persisted && this.playing) {
        void this.ctx?.resume();
        this.player.play().catch(() => {
          this.playing = false;
          this.render();
        });
      }
    });

    this.render();
  }

  get player(): BufferDeck | HTMLAudioElement {
    return this.deck ?? this.audio;
  }

  ensure(): AudioContext {
    if (this.ctx) return this.ctx;
    const ctx = (this.ctx = new AudioContext({ latencyHint: useDeckFallback() ? "playback" : "interactive" }));
    this.music = ctx.createGain();
    this.music.gain.value = 0;
    this.sfx = ctx.createGain();
    this.sfx.gain.value = SFX_GAIN;

    this.chain = new AudioChain(ctx, useDeckFallback());
    setTimeout(() => this.chain!.prepare(), 1500);

    this.master = ctx.createGain();
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 64;
    this.analyser.smoothingTimeConstant = 0.5;
    this.bins = new Uint8Array(this.analyser.frequencyBinCount);

    this.plain = ctx.createGain();
    this.game = ctx.createGain();
    this.game.gain.value = 0;

    if (useDeckFallback()) {
      this.deck = new BufferDeck(ctx, this.audio.src);
      this.deck.out.connect(this.plain).connect(this.music);
    } else {
      ctx.createMediaElementSource(this.audio).connect(this.plain).connect(this.music);
    }

    this.game.connect(this.music);

    this.muffle = ctx.createBiquadFilter();
    this.muffle.type = "lowpass";
    this.muffle.Q.value = 0.7;
    this.muffle.frequency.value = this.boxed ? BOX_LOWPASS_HZ : OPEN_LOWPASS_HZ;

    this.back = ctx.createGain();
    this.music.connect(this.muffle).connect(this.back).connect(this.chain.music);
    this.crossGame(0);

    this.sfx.connect(this.chain.effects);
    this.tickOut = ctx.createGain();
    this.tickOut.gain.value = SFX_GAIN;
    this.tickOut.connect(this.master);

    this.chain.out.connect(this.master);
    void this.glassKit;
    this.master.connect(this.analyser).connect(ctx.destination);
    this.applyWorld(true);
    return ctx;
  }

  tickNow(at: number): void {
    this.note(1479.98, at, 0.07, TICK_GAIN, "sine", 0, this.tickOut);
  }

  setArcade(active: boolean): void {
    if (active === this.arcade) return;
    this.arcade = active;
    if (this.ctx) {
      this.crossGame(active ? CROSS_IN_S : CROSS_OUT_S);
      if (this.world === "dark") this.applyWorld(false);
    }
  }

  setHushed(hushed: boolean): void {
    if (hushed === this.hushed) return;
    this.hushed = hushed;
    if (hushed) this.endPeek();
    if (this.ctx) this.crossGame(CROSS_OUT_S);
  }

  setGameTrack(track: ArcadeTrackData): void {
    this.track = track;
    if (this.ctx) this.crossGame(CROSS_IN_S);
  }

  crossGame(duration: number): void {
    const ctx = this.ctx!;
    const active = this.arcade && !!this.track;
    if (active && !this.gameSources.length) this.startGame();
    const now = ctx.currentTime;
    const plainTarget = active || (this.hushed && !this.arcade) ? 0 : 1;
    const pairs: Array<[AudioParam, number]> = [
      [this.plain!.gain, plainTarget],
      [this.game!.gain, +!!active],
    ];
    for (const [param, target] of pairs) {
      const start = param.value;
      param.cancelScheduledValues(now);
      const curve = Float32Array.from({ length: 32 }, (_, idx) => {
        const theta = (idx / 31) * (Math.PI / 2);
        return target ? start + (1 - start) * Math.sin(theta) : start * Math.cos(theta);
      });
      param.setValueCurveAtTime(curve, now, Math.max(0.01, duration));
    }
    if (!active && this.gameSources.length) {
      this.gameSources.forEach((s) => s.stop(now + duration + 0.05));
      this.gameSources = [];
    }
  }

  startGame(): void {
    const track = this.track!;
    const ctx = this.ctx!;
    if (!this.stemBuffers.length) {
      this.stemBuffers = track.stems.map(({ left, right }) => {
        const buf = new AudioBuffer({
          numberOfChannels: right ? 2 : 1,
          length: left.length,
          sampleRate: track.rate,
        });
        buf.copyToChannel(new Float32Array(left), 0);
        if (right) buf.copyToChannel(new Float32Array(right), 1);
        return buf;
      });
      track.stems = [];
      this.gameBus = ctx.createGain();
      this.gameBus.gain.value = 0.5;
      const shaper = ctx.createWaveShaper();
      shaper.curve = Float32Array.from({ length: 4096 }, (_, i) => {
        const x = Math.abs((i / 4095) * 4 - 2);
        return Math.sign(i - 2047.5) * (x < 0.8 ? x : 0.8 + 0.19 * Math.tanh((x - 0.8) / 0.19));
      });
      const outGain = ctx.createGain();
      outGain.gain.value = GAME_BUS_LEVEL;
      this.gameBus.connect(shaper).connect(outGain).connect(this.game!);
      this.stemGains = this.stemBuffers.map(() => {
        const g = ctx.createGain();
        g.connect(this.gameBus!);
        return g;
      });
    }
    this.levelGame(0);
    const startAt = ctx.currentTime + 0.02;
    this.gameSources = this.stemBuffers.map((buf, idx) => {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.playbackRate.value = Math.max(0.0625, this.rate);
      src.connect(this.stemGains[idx]);
      src.start(startAt, track.groove * track.bar);
      return src;
    });
  }

  setGameLevel(level: number): void {
    this.gameLevel = level;
    if (this.ctx && this.stemGains.length) this.levelGame(0.12);
  }

  levelGame(tau: number): void {
    const now = this.ctx!.currentTime;
    const setGain = (param: AudioParam, val: number) =>
      tau ? param.setTargetAtTime(val, now, tau) : param.setValueAtTime(val, now);
    this.stemGains.forEach((g, idx) =>
      setGain(g.gain, idx === 0 ? STEM_GAINS[this.gameLevel] : +(idx <= this.gameLevel)),
    );
  }

  arcadeSound(kind: string): void {
    if (!this.ready()) return;
    const now = this.ctx!.currentTime;
    const seq = (freqs: number[], step: number, dur: number, gain: number, type: OscillatorType = "square") =>
      freqs.forEach((f, i) => this.note(f, now + i * step, dur, gain, type));

    if (kind === "start") seq([369.99, 554.37, 739.99, 1108.73], 0.07, 0.12, 0.03);
    else if (kind === "coin") seq([987.77, 1318.51], 0.06, 0.12, 0.025);
    else if (kind === "power") seq([554.37, 739.99, 880, 1108.73, 1479.98], 0.045, 0.1, 0.025);
    else if (kind === "life") seq([739.99, 880, 1108.73, 880, 1108.73, 1479.98], 0.06, 0.1, 0.025, "triangle");
    else if (kind === "level") seq([554.37, 554.37, 739.99, 1108.73], 0.11, 0.16, 0.03);
    else if (kind === "over") seq([739.99, 659.25, 554.37, 493.88, 369.99, 277.18], 0.16, 0.22, 0.03, "triangle");
    else if (kind === "select") this.note(1108.73, now, 0.06, 0.02, "square");
    else if (kind === "hit") {
      this.note(440, now, 0.35, 0.04, "square").frequency.exponentialRampToValueAtTime(70, now + 0.3);
      this.noise(now, 0.25, 0.08, 3000, 200);
    }
  }

  async start(withChirp = true): Promise<void> {
    if (!this.available || this.playing) return;
    const ctx = this.ensure();
    this.playing = true;
    if (useDeckFallback()) withChirp = false;
    if (!withChirp) {
      this.rate = this.baseRate();
      this.player.playbackRate = this.rate;
    }

    const fadeIn = () => {
      const now = ctx.currentTime;
      const g = this.music!.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.setTargetAtTime(MUSIC_GAIN, now, withChirp ? 0.12 : 0.5);
      this.master!.gain.cancelScheduledValues(now);
      this.master!.gain.setTargetAtTime(1, now, 0.05);
    };

    try {
      await ctx.resume();
      const playPromise = this.player.play();
      if (this.hushed) fadeIn();
      await playPromise;
    } catch {
      this.playing = false;
      this.render();
      return;
    }

    this.render();
    if (!this.hushed) fadeIn();
    if (withChirp) {
      this.tape = { from: 0.2, to: this.baseRate(), t: 0, duration: 0.9 };
      this.chirp(true);
    }
  }

  stop(): void {
    if (!this.playing || !this.ctx) return;
    this.playing = false;
    this.endPeek();
    this.chirp(false);
    const now = this.ctx.currentTime;
    if (useDeckFallback()) {
      this.music!.gain.setTargetAtTime(0, now, 0.12);
      setTimeout(() => {
        if (!this.playing) this.player.pause();
      }, 700);
    } else {
      this.music!.gain.setTargetAtTime(0, now + 0.45, 0.12);
      this.tape = {
        from: this.rate,
        to: 0.12,
        t: 0,
        duration: 0.85,
        done: () => {
          if (!this.playing) {
            this.player.pause();
            this.rate = this.baseRate();
            this.player.playbackRate = this.rate;
            this.gameSources.forEach((s) => (s.playbackRate.value = this.rate));
          }
        },
      };
    }
  }

  toggle(): void {
    this.on = !this.audible;
    if (this.on) void this.start(true);
    else this.stop();
    this.render();
  }

  get audible(): boolean {
    return this.on && this.available && this.playing;
  }

  get held(): boolean {
    return this.on && this.available && !this.playing;
  }

  render(): void {
    const audible = this.audible;
    this.button.querySelector(".sound-label")!.textContent = audible ? "Sound on" : "Sound off";
    this.button.setAttribute("aria-pressed", String(audible));
    this.button.classList.toggle("is-off", !audible);
    this.onHeld(this.held);
  }

  get zero(): boolean {
    return this.world === "dark" && !this.arcade;
  }

  baseRate(): number {
    return this.zero ? ZERO_G_CHAIN.rate : 1;
  }

  setWorld(world: "normal" | "dark", instant = false): void {
    const changed = world !== this.world;
    this.world = world;
    if (this.ctx) {
      this.applyWorld(false);
      if (changed && this.playing && !instant) this.whoosh(world === "normal");
    }
  }

  applyWorld(instant: boolean): void {
    this.chain!.set(
      this.zero ? ZERO_G_CHAIN : NORMAL_CHAIN,
      instant ? 0.001 : this.zero ? 0.35 : 0.18,
    );
    if (!this.tape?.done && this.playing) {
      if (useDeckFallback()) {
        this.rate = this.baseRate();
        this.player.playbackRate = this.rate;
        this.gameSources.forEach((s) => (s.playbackRate.value = this.rate));
      } else {
        this.tape = {
          from: this.rate,
          to: this.baseRate(),
          t: 0,
          duration: 0.6 + Math.abs(this.baseRate() - this.rate) * 1.6,
        };
      }
    }
  }

  ready(): boolean {
    return this.playing && !!this.ctx && this.ctx.state === "running" && (!this.hushed || this.arcade);
  }

  note(
    freq: number,
    at: number,
    duration: number,
    gainPeak: number,
    type: OscillatorType = "sine",
    pan = 0,
    target: AudioNode | undefined = this.sfx,
  ): OscillatorNode {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const p = ctx.createStereoPanner();
    osc.type = type;
    osc.frequency.value = freq;
    p.pan.value = pan;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(gainPeak, at + 0.006);
    g.gain.exponentialRampToValueAtTime(1e-4, at + duration);
    osc.connect(g).connect(p).connect(target!);
    osc.start(at);
    osc.stop(at + duration + 0.05);
    return osc;
  }

  noise(at: number, duration: number, gainPeak: number, fromFreq: number, toFreq: number): void {
    const ctx = this.ctx!;
    const samples = Math.floor(ctx.sampleRate * duration);
    const buf = ctx.createBuffer(1, samples, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < samples; i++) ch[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(fromFreq, at);
    bp.frequency.exponentialRampToValueAtTime(toFreq, at + duration);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(gainPeak, at + duration * 0.4);
    g.gain.linearRampToValueAtTime(0, at + duration);
    src.connect(bp).connect(g).connect(this.sfx!);
    src.start(at);
  }

  setBoxed(boxed: boolean): void {
    if (boxed === this.boxed) return;
    this.boxed = boxed;
    if (!this.ctx || !this.muffle) return;
    const now = this.ctx.currentTime;
    this.muffle.frequency.cancelScheduledValues(now);
    this.muffle.frequency.setTargetAtTime(boxed ? BOX_LOWPASS_HZ : OPEN_LOWPASS_HZ, now, boxed ? 0.14 : 0.2);
    if (boxed && this.ready()) {
      this.note(92.5, now, 0.6, 0.07);
      this.note(185, now, 0.35, 0.03);
    }
  }

  hoverLink(): void {
    if (!this.ready()) return;
    const now = this.ctx!.currentTime;
    if (now - this.lastHover < 0.04) return;
    this.lastHover = now;
    this.tickNow(now);
  }

  tick(): void {
    if (!this.ready()) return;
    const now = this.ctx!.currentTime;
    if (now - this.lastTick < 0.025) return;
    this.lastTick = now;
    this.tickNow(now);
  }

  click(): void {
    if (!this.ready()) return;
    const now = this.ctx!.currentTime;
    this.note(739.99, now, 0.18, 0.04, "triangle");
    this.note(1108.73, now + 0.03, 0.2, 0.02, "sine");
  }

  open(subtle = false): void {
    if (!this.ready()) return;
    const now = this.ctx!.currentTime;
    [369.99, 554.37, 880].forEach((freq, idx) =>
      this.note(freq, now + idx * 0.035, subtle ? 0.5 : 1.3, subtle ? 0.014 : 0.035, "sine", (idx - 1) * 0.3),
    );
    this.noise(now, 0.4, subtle ? 0.008 : 0.05, 500, 2400);
  }

  close(): void {
    if (!this.ready()) return;
    const now = this.ctx!.currentTime;
    this.note(554.37, now, 0.35, 0.035, "sine").frequency.exponentialRampToValueAtTime(369.99, now + 0.25);
    this.noise(now, 0.25, 0.03, 2400, 500);
  }

  filterChange(index: number): void {
    if (!this.ready()) return;
    const now = this.ctx!.currentTime;
    const freq = FILTER_NOTES[index % FILTER_NOTES.length];
    this.noise(now, 0.28, 0.008, 700, 3200);
    this.note(freq, now, 0.34, 0.032, "triangle");
    this.note(freq * 1.5, now + 0.05, 0.3, 0.014, "sine", 0.2);
  }

  shuffle(): void {
    if (!this.ready()) return;
    const now = this.ctx!.currentTime;
    [739.99, 880, 1108.73, 1479.98].forEach((f, idx) => this.note(f, now + idx * 0.045, 0.25, 0.025, "triangle"));
  }

  whoosh(toNormal: boolean): void {
    const now = this.ctx!.currentTime;
    this.note(toNormal ? 220 : 55, now, 0.7, 0.07, "sine").frequency.exponentialRampToValueAtTime(
      toNormal ? 55 : 220,
      now + 0.5,
    );
    this.noise(now, 0.5, 0.04, toNormal ? 3000 : 300, toNormal ? 300 : 3000);
    if (toNormal) this.note(92.5, now + 0.42, 0.5, 0.06);
  }

  get synth(): SynthKit {
    return (this.kit ??= new SynthKit(this.ctx!, this.sfx!));
  }

  get glassKit(): SynthKit {
    if (!this.glassOut) {
      const ctx = this.ctx!;
      const pre = ctx.createGain();
      pre.gain.value = SFX_GAIN;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = COMP_THRESHOLD;
      comp.knee.value = 0;
      comp.ratio.value = 20;
      comp.attack.value = 0.001;
      comp.release.value = 0.12;
      const makeup = ctx.createGain();
      makeup.gain.value = COMP_MAKEUP;
      pre.connect(comp).connect(makeup).connect(this.chain!.effects);
      this.glassOut = new SynthKit(ctx, pre);
    }
    return this.glassOut;
  }

  glass(blow: number, pace = 1): void {
    if (!this.ready()) return;
    const now = this.ctx!.currentTime;
    const isShatter = blow === 4;
    if (this.zero) {
      playGlassHit(this.synth, blow, now, 1, isShatter ? pace : 1);
      return;
    }
    playGlassHit(this.glassKit, blow, now, isShatter ? SHATTER_GAIN : GLASS_GAIN);
    if (this.peekNow) return;
    const back = this.back!.gain;
    back.cancelScheduledValues(now);
    back.setTargetAtTime(isShatter ? SHATTER_DUCK : CRACK_DUCK, now, 0.008);
    back.setTargetAtTime(1, now + (isShatter ? SHATTER_DUCK_HOLD : CRACK_DUCK_HOLD), 0.22);
  }

  coin(): void {
    if (!this.ready()) return;
    const now = this.ctx!.currentTime;
    [987.77, 1318.51].forEach((freq, idx) => this.synth.tone(now + idx * 0.06, freq, freq, 0.12, 0.04, "square", 0, 0.006));
  }

  preparePeek(): void {
    if (this.peekAsked) return;
    this.peekAsked = true;
    try {
      const worker = new Worker("/assets/peek.worker.js", { type: "module" });
      worker.onmessage = (ev) => {
        const { left, right, rate } = ev.data as { left: Float32Array; right: Float32Array; rate: number };
        const buf = new AudioBuffer({ numberOfChannels: 2, length: left.length, sampleRate: rate });
        buf.copyToChannel(new Float32Array(left), 0);
        buf.copyToChannel(new Float32Array(right), 1);
        this.peekMusic = buf;
        worker.terminate();
        if (this.peeking) this.startPeek();
      };
      worker.onerror = () => worker.terminate();
    } catch {
      // ignore worker failure
    }
  }

  peekGame(active: boolean): void {
    if (active === this.peeking) return;
    this.peeking = active;
    if (!active) {
      this.endPeek();
      return;
    }
    this.preparePeek();
    this.startPeek();
  }

  startPeek(): void {
    const buf = this.peekMusic;
    if (this.peekNow || !this.ready() || !buf) return;
    const ctx = this.ctx!;
    const now = ctx.currentTime;
    if (this.peekFrom < 0) this.peekFrom = now;

    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(PEEK_LEVEL, now, PEEK_GAIN_TAU);
    gain.connect(this.master!);

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.Q.value = 0.7;
    lp.frequency.value = PEEK_START_HZ;
    lp.frequency.setTargetAtTime(PEEK_OPEN_HZ, now, PEEK_FILTER_TAU);
    lp.connect(gain);

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(lp);
    src.start(now, (now - this.peekFrom) % buf.duration);

    this.back!.gain.setTargetAtTime(PEEK_DUCK, now, 0.3);
    this.peekNow = () => {
      const t = ctx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setTargetAtTime(0, t, 0.1);
      src.stop(t + 0.8);
      window.setTimeout(() => gain.disconnect(), 900);
    };
  }

  endPeek(): void {
    if (!this.peekNow) return;
    this.peekNow();
    this.peekNow = undefined;
    const now = this.ctx!.currentTime;
    this.back!.gain.cancelScheduledValues(now);
    this.back!.gain.setTargetAtTime(1, now, 0.2);
  }

  chirp(up: boolean): void {
    const now = this.ctx!.currentTime;
    if (up) {
      [369.99, 554.37, 739.99].forEach((f, i) => this.note(f, now + i * 0.06, 0.3, 0.04, "triangle"));
    } else {
      this.note(739.99, now, 0.6, 0.05, "triangle").frequency.exponentialRampToValueAtTime(92.5, now + 0.55);
    }
  }

  update(dt: number): void {
    if (this.tape) {
      const tape = this.tape;
      tape.t = Math.min(1, tape.t + dt / tape.duration);
      const ease = tape.from < tape.to ? 1 - (1 - tape.t) ** 3 : tape.t * tape.t;
      this.rate = tape.from + (tape.to - tape.from) * ease;
      const clampedRate = Math.max(0.0625, this.rate);
      this.player.playbackRate = clampedRate;
      this.gameSources.forEach((s) => (s.playbackRate.value = clampedRate));
      if (tape.t >= 1) {
        this.tape = undefined;
        tape.done?.();
      }
    }

    const hasAnalyser = this.playing && !!this.analyser;
    if (hasAnalyser) this.analyser!.getByteFrequencyData(this.bins);

    const audible = this.audible;
    const time = performance.now() / 1000;
    this.off += (+!audible - this.off) * Math.min(1, dt * 8);

    WAVE_BARS.forEach((bar, idx) => {
      const idleWave = Math.sin(time * 3 - idx * 0.8) * 0.6 + Math.sin(time * 1.7 - idx * 0.45) * 0.4;
      let target = audible ? 0.8 + idleWave * 0.16 : 0.06;
      if (hasAnalyser) {
        const bin = this.bins[bar.bin] / 255;
        this.recent[idx] += (bin - this.recent[idx]) * Math.min(1, dt * 1.5);
        target = 0.3 + idleWave * 0.1 + bin * 0.35 + Math.max(0, bin - this.recent[idx]) * 4;
      }
      this.levels[idx] += (target - this.levels[idx]) * Math.min(1, dt * (target > this.levels[idx] ? 30 : 9));
    });

    this.waveWait -= dt;
    if (this.waveWait > 0) return;
    this.waveWait = 1 / 30;
    const d = this.spectrumPath();
    if (d !== this.waveDrawn) {
      this.waveDrawn = d;
      this.wave.setAttribute("d", d);
    }
  }

  spectrumPath(): string {
    const barHalf = 0.5 * this.off;
    const segs = WAVE_BARS.map((bar, idx) => {
      const rx = bar.width * 9;
      const ry = Math.max(Math.min(bar.height * this.levels[idx], 1) * 11, 0.8) * (1 - this.off) + 0.5 * this.off;
      const cx = 1 + bar.x * 18;
      const arc = `A${rx.toFixed(2)} ${ry.toFixed(2)} 0 1 0`;
      return `M${(cx - rx).toFixed(2)} 12${arc} ${(cx + rx).toFixed(2)} 12${arc} ${(cx - rx).toFixed(2)} 12Z`;
    }).join("");

    if (barHalf < 0.02) return segs;
    const first = WAVE_BARS[0];
    const last = WAVE_BARS[WAVE_BARS.length - 1];
    const xMin = 1 + first.x * 18 - first.width * 9;
    const xMax = 1 + last.x * 18 + last.width * 9;
    return `${segs}M${xMax.toFixed(2)} ${(12 - barHalf).toFixed(2)}H${xMin.toFixed(2)}V${(12 + barHalf).toFixed(2)}H${xMax.toFixed(2)}Z`;
  }
}
