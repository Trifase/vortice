/**
 * Procedural Web Audio synthesizer for Vortice ceiling fan:
 * - Warm electric motor hum scaled to angular speed
 * - Bandpass-filtered air whoosh with rhythmic blade-pass modulation
 * - Crisp mechanical pull-chain switch clicks
 * - Gentle tactile UI pop sounds
 */
class FanAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private motorOsc: OscillatorNode | null = null;
  private motorHarmonicOsc: OscillatorNode | null = null;
  private motorGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windBaseGain: GainNode | null = null;
  private chopLfo: OscillatorNode | null = null;
  private chopDepthGain: GainNode | null = null;
  private enabled = true;
  private initialized = false;

  public unlock() {
    if (typeof window === 'undefined') return;
    if (!this.initialized) {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;

        const ctx = new AudioCtx();
        this.ctx = ctx;

        const master = ctx.createGain();
        master.gain.value = this.enabled ? 0.55 : 0;
        master.connect(ctx.destination);
        this.masterGain = master;

        // 1. Motor Hum (warm fundamental + subtle harmonic)
        const motorGain = ctx.createGain();
        motorGain.gain.value = 0;

        const motorFilter = ctx.createBiquadFilter();
        motorFilter.type = 'lowpass';
        motorFilter.frequency.value = 220;

        const osc1 = ctx.createOscillator();
        osc1.type = 'sine';
        osc1.frequency.value = 58;

        const osc2 = ctx.createOscillator();
        osc2.type = 'triangle';
        osc2.frequency.value = 116;
        const osc2Gain = ctx.createGain();
        osc2Gain.gain.value = 0.22;

        osc1.connect(motorFilter);
        osc2.connect(osc2Gain);
        osc2Gain.connect(motorFilter);
        motorFilter.connect(motorGain);
        motorGain.connect(master);

        osc1.start();
        osc2.start();

        this.motorOsc = osc1;
        this.motorHarmonicOsc = osc2;
        this.motorGain = motorGain;

        // 2. Air Whoosh + Blade-Pass Chop (Pink-ish filtered noise)
        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.997 * b0 + white * 0.029;
          b1 = 0.985 * b1 + white * 0.032;
          b2 = 0.95 * b2 + white * 0.048;
          data[i] = (b0 + b1 + b2 + white * 0.015) * 1.4;
        }

        const noiseSource = ctx.createBufferSource();
        noiseSource.buffer = noiseBuffer;
        noiseSource.loop = true;

        const windFilter = ctx.createBiquadFilter();
        windFilter.type = 'bandpass';
        windFilter.frequency.value = 260;
        windFilter.Q.value = 0.7;

        const windBaseGain = ctx.createGain();
        windBaseGain.gain.value = 0;

        // LFO modulates wind gain at blade-pass frequency for authentic "whup-whup"
        const chopLfo = ctx.createOscillator();
        chopLfo.type = 'sine';
        chopLfo.frequency.value = 3;

        const chopDepthGain = ctx.createGain();
        chopDepthGain.gain.value = 0;

        chopLfo.connect(chopDepthGain);
        chopDepthGain.connect(windBaseGain.gain);
        chopLfo.start();

        noiseSource.connect(windFilter);
        windFilter.connect(windBaseGain);
        windBaseGain.connect(master);
        noiseSource.start();

        this.windFilter = windFilter;
        this.windBaseGain = windBaseGain;
        this.chopLfo = chopLfo;
        this.chopDepthGain = chopDepthGain;

        this.initialized = true;
      } catch {
        // Ignore Web Audio errors on restricted devices
      }
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(enabled ? 0.55 : 0, this.ctx.currentTime, 0.05);
    }
  }

  public updateFan(angularSpeedRadPerSec: number, bladeCount: number) {
    if (!this.initialized || !this.ctx || !this.enabled) return;
    if (this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    const absVel = Math.abs(angularSpeedRadPerSec);
    const speedNorm = Math.min(absVel / 21, 1);

    if (this.motorOsc && this.motorHarmonicOsc && this.motorGain) {
      const baseFreq = 52 + speedNorm * 68;
      this.motorOsc.frequency.setTargetAtTime(baseFreq, now, 0.08);
      this.motorHarmonicOsc.frequency.setTargetAtTime(baseFreq * 2, now, 0.08);
      const humVol = speedNorm > 0.015 ? 0.03 + speedNorm * 0.14 : 0;
      this.motorGain.gain.setTargetAtTime(humVol, now, 0.08);
    }

    if (this.windFilter && this.windBaseGain && this.chopLfo && this.chopDepthGain) {
      const filterFreq = 180 + speedNorm * 580;
      this.windFilter.frequency.setTargetAtTime(filterFreq, now, 0.08);

      const windVol = speedNorm > 0.02 ? Math.pow(speedNorm, 1.35) * 0.42 : 0;
      this.windBaseGain.gain.setTargetAtTime(windVol, now, 0.08);

      // Blade pass frequency = revolutions/sec * bladeCount
      const rps = absVel / (Math.PI * 2);
      const bladePassHz = Math.max(0.5, Math.min(28, rps * bladeCount));
      this.chopLfo.frequency.setTargetAtTime(bladePassHz, now, 0.08);
      this.chopDepthGain.gain.setTargetAtTime(windVol * 0.28, now, 0.08);
    }
  }

  public playChainClick() {
    this.unlock();
    if (!this.enabled || !this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    // Two-stage crisp mechanical click ("clik-clack")
    [0, 0.045].forEach((offset, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(i === 0 ? 1350 : 980, now + offset);
      osc.frequency.exponentialRampToValueAtTime(240, now + offset + 0.028);

      gain.gain.setValueAtTime(0.28, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.032);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.038);
    });
  }

  public playSoftPop(pitch = 520) {
    this.unlock();
    if (!this.enabled || !this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.25, now + 0.06);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }
}

export const fanAudio = new FanAudioEngine();
