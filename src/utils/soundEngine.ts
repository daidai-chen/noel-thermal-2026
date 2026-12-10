/**
 * NOEL-26 Audio Engine:
 * - Mechanical SFX synthesized via pure Web Audio API (button click, stepper motor, pull tick, paper tear)
 * - Background music played via a globally reused HTML5 Audio element (external MP3 / ./bgm.mp3)
 *   with smooth 0.8s fade-in, graceful error handling, and iPhone Safari / WeChat synchronous unlock.
 */

/**
 * Optional external direct audio URL (e.g., Cloudflare R2 / Aliyun OSS MP3 link).
 * When left empty, defaults to same-origin './bgm.mp3' (place file in public/bgm.mp3).
 */
export const CUSTOM_BGM_URL = '';

const DEFAULT_BGM_URL = './bgm.mp3';
const BGM_TARGET_VOLUME = 0.45;
const BGM_FADE_IN_MS = 800;

/**
 * Fallback silent 0.2s WAV data URI used ONLY if ./bgm.mp3 fails to load,
 * ensuring Web Audio mechanical SFX still bypass the iPhone side mute switch.
 */
function buildSilentWavDataUri(): string {
  const sampleRate = 8000;
  const numSamples = 1600;
  const totalSize = 44 + numSamples;
  const bytes = new Uint8Array(totalSize);
  const view = new DataView(bytes.buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      bytes[offset + i] = str.charCodeAt(i);
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples, true);
  bytes.fill(128, 44);

  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

class MechanicalSoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private bgmAudio: HTMLAudioElement | null = null;
  private bgmLoadFailed = false;
  private bgmFadeRafId: number | null = null;
  private fallbackSilentAudio: HTMLAudioElement | null = null;
  private muted = false;
  private lifecycleBound = false;

  private getBgmSourceUrl(): string {
    const custom = CUSTOM_BGM_URL.trim();
    return custom.length > 0 ? custom : DEFAULT_BGM_URL;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Ignore rejections outside user gesture
      });
    }
    return this.ctx;
  }

  private ensureBgmAudio(): HTMLAudioElement | null {
    if (typeof document === 'undefined') return null;
    if (!this.bgmAudio) {
      const audio = document.createElement('audio') as HTMLAudioElement & {
        playsInline?: boolean;
      };
      audio.src = this.getBgmSourceUrl();
      audio.loop = true;
      audio.preload = 'auto';
      audio.playsInline = true;
      audio.setAttribute('playsinline', 'true');
      audio.setAttribute('webkit-playsinline', 'true');
      audio.setAttribute('aria-hidden', 'true');
      audio.style.display = 'none';

      // Graceful fault tolerance if ./bgm.mp3 is missing or fails to load
      audio.addEventListener('error', () => {
        this.bgmLoadFailed = true;
        this.cancelBgmFade();
        if (!this.muted) {
          this.playFallbackSilentCarrier();
        }
      });

      document.body.appendChild(audio);
      this.bgmAudio = audio;
    }
    return this.bgmAudio;
  }

  private playFallbackSilentCarrier(): void {
    if (typeof document === 'undefined') return;
    if (!this.fallbackSilentAudio) {
      const audio = document.createElement('audio') as HTMLAudioElement & {
        playsInline?: boolean;
      };
      audio.src = buildSilentWavDataUri();
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.01;
      audio.playsInline = true;
      audio.setAttribute('playsinline', 'true');
      audio.setAttribute('webkit-playsinline', 'true');
      audio.setAttribute('aria-hidden', 'true');
      audio.style.display = 'none';
      document.body.appendChild(audio);
      this.fallbackSilentAudio = audio;
    }
    if (this.fallbackSilentAudio.paused) {
      void this.fallbackSilentAudio.play().catch(() => {});
    }
  }

  private cancelBgmFade(): void {
    if (this.bgmFadeRafId !== null) {
      window.cancelAnimationFrame(this.bgmFadeRafId);
      this.bgmFadeRafId = null;
    }
  }

  private setAudioVolumeSafe(audio: HTMLAudioElement, value: number): void {
    try {
      audio.volume = Math.max(0, Math.min(1, value));
    } catch {
      // iOS Safari treats HTMLAudioElement.volume as read-only
    }
  }

  private startBgmFadeIn(audio: HTMLAudioElement): void {
    this.cancelBgmFade();
    this.setAudioVolumeSafe(audio, 0.01);
    const startTime = performance.now();

    const step = (now: number) => {
      if (this.muted || audio.paused) {
        this.bgmFadeRafId = null;
        return;
      }
      const progress = Math.min(1, (now - startTime) / BGM_FADE_IN_MS);
      // Smooth ease-out curve to target 0.45 volume
      const eased = 1 - Math.pow(1 - progress, 2);
      this.setAudioVolumeSafe(audio, 0.01 + (BGM_TARGET_VOLUME - 0.01) * eased);

      if (progress < 1) {
        this.bgmFadeRafId = window.requestAnimationFrame(step);
      } else {
        this.bgmFadeRafId = null;
      }
    };

    this.bgmFadeRafId = window.requestAnimationFrame(step);
  }

  /**
   * Synchronously calls bgmAudio.play() inside a user gesture callback.
   */
  private playBgmSynchronously(): void {
    const audio = this.ensureBgmAudio();
    if (!audio || this.bgmLoadFailed) {
      this.playFallbackSilentCarrier();
      return;
    }

    if (audio.paused) {
      this.setAudioVolumeSafe(audio, 0.01);
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        void playPromise
          .then(() => {
            if (!this.muted) {
              this.startBgmFadeIn(audio);
            }
          })
          .catch(() => {
            // Browser blocked autoplay before user gesture; will start cleanly on first touch
            this.cancelBgmFade();
          });
      } else {
        this.startBgmFadeIn(audio);
      }
    }
  }

  /**
   * Attempts immediate background music playback on initial mount when default audio is enabled.
   * Falls back cleanly to starting on the very first touch/click if browser blocks autoplay.
   */
  public tryAutoStart(): void {
    this.bindLifecycleHooks();
    if (this.muted) return;
    this.playBgmSynchronously();
  }

  private bindLifecycleHooks(): void {
    if (this.lifecycleBound || typeof document === 'undefined') return;
    this.lifecycleBound = true;

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.cancelBgmFade();
        if (this.bgmAudio && !this.bgmAudio.paused) {
          this.bgmAudio.pause();
        }
        if (this.fallbackSilentAudio && !this.fallbackSilentAudio.paused) {
          this.fallbackSilentAudio.pause();
        }
      } else if (!this.muted) {
        this.unlockFromGesture();
      }
    });

    // WeChat WebView audio bridge hook
    document.addEventListener(
      'WeixinJSBridgeReady',
      () => {
        if (!this.muted) {
          this.unlockFromGesture();
        }
      },
      false
    );
  }

  /**
   * Call synchronously inside click / pointerdown / touchstart handlers:
   * - Resumes Web Audio AudioContext for mechanical SFX
   * - When unmuted, immediately starts HTML5 bgmAudio.play() inside the gesture
   */
  public unlockFromGesture(): void {
    this.bindLifecycleHooks();
    const ctx = this.ensureContext();
    if (ctx) {
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      try {
        const buffer = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.connect(ctx.destination);
        src.start(0);
      } catch {
        // Ignore
      }
    }

    if (!this.muted) {
      this.playBgmSynchronously();
    }
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.6);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  /**
   * Synchronously toggles audio inside the top-right volume button click handler.
   */
  public setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;
    this.bindLifecycleHooks();

    if (!nextMuted) {
      const ctx = this.ensureContext();
      if (ctx) {
        if (ctx.state === 'suspended') {
          void ctx.resume().catch(() => {});
        }
        try {
          const buffer = ctx.createBuffer(1, 1, 22050);
          const src = ctx.createBufferSource();
          src.buffer = buffer;
          src.connect(ctx.destination);
          src.start(0);
        } catch {
          // Ignore
        }
      }
      // Synchronously start external BGM inside the click gesture with 0.8s fade-in
      this.playBgmSynchronously();
    } else {
      this.cancelBgmFade();
      if (this.bgmAudio && !this.bgmAudio.paused) {
        this.bgmAudio.pause();
      }
      if (this.fallbackSilentAudio && !this.fallbackSilentAudio.paused) {
        this.fallbackSilentAudio.pause();
      }
    }
  }

  // --- Mechanical Printer Sound Effects (Web Audio API, Preserved Unchanged) ---

  /**
   * 1. Tactile micro-switch click (press down / spring release).
   */
  public playButtonClick(isRelease = false): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    const startFreq = isRelease ? 1950 : 2550;
    const endFreq = isRelease ? 480 : 320;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.018);

    oscGain.gain.setValueAtTime(0.001, now);
    oscGain.gain.linearRampToValueAtTime(isRelease ? 0.14 : 0.24, now + 0.002);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.026);

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isRelease ? 2800 : 1850, now);
    filter.Q.setValueAtTime(2.2, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(isRelease ? 0.12 : 0.22, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.015);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.02);
  }

  /**
   * 2. Stepper motor low-frequency gear chatter burst for one print step.
   */
  public playStepperStep(stepIndex = 0): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const subPulses = [0, 0.036, 0.072];

    subPulses.forEach((offset, idx) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const baseFreq = 128 + ((stepIndex * 11 + idx * 17) % 34);
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.72, t + 0.028);

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(680, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.095, t + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);

      osc.connect(lowpass);
      lowpass.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.034);

      const click = ctx.createBufferSource();
      click.buffer = this.getNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450 + idx * 240, t);
      bp.Q.setValueAtTime(3.0, t);

      const cGain = ctx.createGain();
      cGain.gain.setValueAtTime(0.07, t);
      cGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.016);

      click.connect(bp);
      bp.connect(cGain);
      cGain.connect(ctx.destination);
      click.start(t);
      click.stop(t + 0.02);
    });
  }

  /**
   * Subtle single gear tick when pulling paper stub or dragging tear slider.
   */
  public playPullTick(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600, now);
    bp.Q.setValueAtTime(3.2, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.015);

    noise.connect(bp);
    bp.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.018);
  }

  /**
   * 3. Filtered white-noise paper tear sound (~290ms).
   */
  public playPaperTear(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.29;

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(1150, now);
    bandpass.frequency.exponentialRampToValueAtTime(3900, now + duration * 0.78);
    bandpass.frequency.exponentialRampToValueAtTime(2200, now + duration);
    bandpass.Q.setValueAtTime(1.15, now);

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(650, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.025);
    gain.gain.linearRampToValueAtTime(0.17, now + 0.07);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.13);
    gain.gain.linearRampToValueAtTime(0.21, now + 0.19);
    gain.gain.linearRampToValueAtTime(0.26, now + 0.23);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(bandpass);
    bandpass.connect(highpass);
    highpass.connect(gain);
    gain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + duration + 0.02);
  }
}

export const soundEngine = new MechanicalSoundEngine();
