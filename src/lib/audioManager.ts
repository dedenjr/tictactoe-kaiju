import { useAudioStore } from "@/store/audioStore";

/**
 * Original late-1990s retro arcade sound synthesizer built purely with Web Audio API.
 * Respects browser autoplay restrictions and user mute state persisted in localStorage.
 */
class RetroAudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private bgmActive = false;
  private noiseBuffer: AudioBuffer | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = useAudioStore.getState().isMuted ? 0 : 0.42;
      this.masterGain.connect(this.ctx.destination);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.16;
      this.bgmGain.connect(this.masterGain);

      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {
        // Autoplay blocked until next user gesture
      });
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 1.2);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (ctx && !useAudioStore.getState().isMuted && !this.bgmActive) {
      this.startBGM();
    }
  }

  public syncMute(isMuted: boolean): void {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        isMuted ? 0 : 0.42,
        this.ctx.currentTime,
        0.02,
      );
    }
    if (isMuted) {
      this.stopBGM();
    } else if (this.ctx && this.ctx.state === "running") {
      this.startBGM();
    }
  }

  private canPlay(): boolean {
    if (useAudioStore.getState().isMuted) return false;
    const ctx = this.ensureContext();
    return Boolean(ctx && this.masterGain);
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume = 0.25,
    delay = 0,
    target?: AudioNode,
  ): void {
    if (!this.canPlay() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freqStart), now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, freqEnd),
        now + duration,
      );
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(target ?? this.masterGain);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoise(
    duration: number,
    filterFreqStart: number,
    filterFreqEnd: number,
    volume = 0.35,
    delay = 0,
  ): void {
    if (!this.canPlay() || !this.ctx || !this.masterGain || !this.noiseBuffer) {
      return;
    }
    const now = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(filterFreqStart, now);
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(40, filterFreqEnd),
      now + duration,
    );

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    src.start(now);
    src.stop(now + duration + 0.02);
  }

  public playMenuMove(): void {
    this.playTone(540, 720, 0.06, "square", 0.14);
  }

  public playMenuConfirm(): void {
    this.playTone(440, 440, 0.06, "square", 0.18, 0);
    this.playTone(660, 880, 0.11, "square", 0.2, 0.06);
  }

  public playCellHover(): void {
    this.playTone(680, 840, 0.045, "triangle", 0.11);
  }

  public playCellSelect(): void {
    this.playTone(520, 780, 0.08, "square", 0.16);
  }

  public playGoraxRoar(): void {
    this.playTone(135, 58, 0.42, "sawtooth", 0.32, 0);
    this.playTone(105, 42, 0.46, "square", 0.22, 0.03);
    this.playNoise(0.32, 900, 180, 0.24, 0.04);
  }

  public playClawSlash(): void {
    this.playNoise(0.18, 3600, 480, 0.34, 0);
    this.playTone(760, 180, 0.16, "sawtooth", 0.22, 0);
    this.playNoise(0.18, 3400, 420, 0.34, 0.12);
    this.playTone(680, 150, 0.16, "sawtooth", 0.22, 0.12);
  }

  public playMekatronServo(): void {
    this.playTone(220, 380, 0.12, "sawtooth", 0.15, 0);
    this.playTone(340, 260, 0.1, "square", 0.12, 0.1);
  }

  public playEnergyCharge(): void {
    this.playTone(180, 1280, 0.42, "triangle", 0.22, 0);
    this.playTone(260, 1520, 0.42, "sine", 0.18, 0.04);
  }

  public playLaserFire(): void {
    this.playTone(1360, 190, 0.34, "sawtooth", 0.3, 0);
    this.playTone(980, 140, 0.3, "square", 0.2, 0.02);
    this.playNoise(0.24, 4200, 600, 0.26, 0);
  }

  public playDestruction(): void {
    // Punchy sub-bass boom + crumbling concrete debris noise
    this.playTone(120, 28, 0.48, "sine", 0.45, 0);
    this.playTone(90, 32, 0.42, "triangle", 0.3, 0.02);
    this.playNoise(0.55, 1400, 140, 0.42, 0);
    this.playNoise(0.35, 2200, 320, 0.2, 0.16);
  }

  public playRebuild(): void {
    const notes = [262, 330, 392, 523, 659];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 1.04, 0.12, "triangle", 0.16, idx * 0.075);
    });
  }

  public playVictory(): void {
    // Classic 90s arcade victory fanfare
    const melody: Array<[number, number, number]> = [
      [523.25, 0.12, 0.0],
      [659.25, 0.12, 0.11],
      [783.99, 0.12, 0.22],
      [1046.5, 0.24, 0.34],
      [783.99, 0.11, 0.58],
      [1046.5, 0.42, 0.7],
    ];
    for (const [freq, dur, delay] of melody) {
      this.playTone(freq, freq, dur, "square", 0.2, delay);
      this.playTone(freq / 2, freq / 2, dur, "triangle", 0.18, delay);
    }
  }

  public playDraw(): void {
    const notes: Array<[number, number, number]> = [
      [392, 0.18, 0],
      [369.99, 0.18, 0.18],
      [349.23, 0.2, 0.36],
      [311.13, 0.45, 0.56],
    ];
    for (const [freq, dur, delay] of notes) {
      this.playTone(freq, freq * 0.98, dur, "sawtooth", 0.16, delay);
    }
  }

  /**
   * Subtle driving 16-bit kaiju arcade bassline + arpeggio loop.
   */
  public startBGM(): void {
    if (typeof window === "undefined") return;
    if (this.bgmActive || useAudioStore.getState().isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.bgmGain) return;

    this.bgmActive = true;
    const bassPattern = [
      110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83, 98, 98, 110, 130.81,
      87.31, 87.31, 98, 110,
    ];
    const leadPattern = [
      440, 0, 523.25, 0, 659.25, 587.33, 523.25, 0, 392, 0, 440, 0, 523.25,
      440, 392, 329.63,
    ];

    this.bgmTimer = window.setInterval(() => {
      if (useAudioStore.getState().isMuted || !this.ctx || !this.bgmGain) return;
      if (this.ctx.state !== "running") return;

      const idx = this.bgmStep % bassPattern.length;
      const bass = bassPattern[idx] ?? 110;
      const lead = leadPattern[idx] ?? 0;

      this.playTone(bass, bass, 0.15, "sawtooth", 0.22, 0, this.bgmGain);
      if (lead > 0) {
        this.playTone(lead, lead, 0.11, "square", 0.12, 0, this.bgmGain);
      }
      this.bgmStep++;
    }, 190);
  }

  public stopBGM(): void {
    this.bgmActive = false;
    if (this.bgmTimer !== null && typeof window !== "undefined") {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

export const audioManager = new RetroAudioManager();
