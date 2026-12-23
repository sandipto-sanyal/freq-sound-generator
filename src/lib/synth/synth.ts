// Minimal polyphonic synthesizer built on the Web Audio API.
// Each held key gets its own oscillator with a short attack and release envelope.

export type Waveform = OscillatorType;

const ATTACK_SECONDS = 0.01;
const RELEASE_SECONDS = 0.15;
const PEAK_GAIN = 0.25;

type Voice = {
  osc: OscillatorNode;
  gain: GainNode;
};

export class Synth {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private voices = new Map<string, Voice>();
  private waveform: Waveform = "triangle";

  setWaveform(waveform: Waveform) {
    this.waveform = waveform;
  }

  // Creates the AudioContext lazily; browsers only allow audio after a user gesture,
  // so this must be first called from a key press handler.
  private ensureContext(): AudioContext {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = 1;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  noteOn(id: string, frequency: number) {
    if (this.voices.has(id)) return;

    const ctx = this.ensureContext();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = this.waveform;
    osc.frequency.setValueAtTime(frequency, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(PEAK_GAIN, now + ATTACK_SECONDS);

    osc.connect(gain);
    gain.connect(this.master!);
    osc.start(now);

    this.voices.set(id, { osc, gain });
  }

  noteOff(id: string) {
    const voice = this.voices.get(id);
    if (!voice || !this.ctx) return;
    this.voices.delete(id);

    const now = this.ctx.currentTime;
    voice.gain.gain.cancelScheduledValues(now);
    voice.gain.gain.setValueAtTime(voice.gain.gain.value, now);
    voice.gain.gain.linearRampToValueAtTime(0, now + RELEASE_SECONDS);
    voice.osc.stop(now + RELEASE_SECONDS + 0.05);
  }

  stopAll() {
    for (const id of [...this.voices.keys()]) {
      this.noteOff(id);
    }
  }

  dispose() {
    this.stopAll();
    void this.ctx?.close();
    this.ctx = null;
    this.master = null;
  }
}
