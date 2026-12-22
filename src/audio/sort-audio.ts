import type { SortEvent } from "../core/events";

export interface SortAudio {
  resume(): void;
  /** Plays one lane's events from this frame. `values` is that lane's array. */
  play(laneIndex: number, events: readonly SortEvent[], values: readonly number[]): void;
  setMuted(muted: boolean): void;
}

/** Per lane per frame. Full speed yields a few events a frame, and a slow frame many more. */
const MAX_NOTES = 2;
const NOTE_SECONDS = 0.05;
const LOW_HZ = 180;
const HIGH_HZ = 1400;
/** Left to right, one position per lane. */
const PANS = [-0.75, -0.25, 0.25, 0.75];

/** Call from a click or key press, because browsers block sound until then. */
export function createSortAudio(): SortAudio {
  const context = new AudioContext();
  const master = context.createGain();
  master.gain.value = 0.5;
  master.connect(context.destination);
  const lanes = PANS.map((pan) => {
    const panner = new StereoPannerNode(context, { pan });
    panner.connect(master);
    return panner;
  });
  let muted = false;

  function note(output: AudioNode, value: number, size: number): void {
    const start = context.currentTime;
    const end = start + NOTE_SECONDS;
    // Exponential, so equal steps in height sound like equal steps in pitch.
    const frequency = LOW_HZ * (HIGH_HZ / LOW_HZ) ** (value / size);
    const oscillator = new OscillatorNode(context, { type: "triangle", frequency });
    const envelope = new GainNode(context, { gain: 0 });
    // Ramps at both ends avoid clicks.
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(0.12, start + 0.005);
    envelope.gain.linearRampToValueAtTime(0, end);
    oscillator.connect(envelope).connect(output);
    oscillator.start(start);
    oscillator.stop(end);
  }

  return {
    resume() {
      void context.resume();
    },
    play(laneIndex, events, values) {
      const output = lanes[laneIndex];
      // A suspended context would queue the notes and play them all at once later.
      if (muted || !output || context.state !== "running") return;
      // Spread the notes across the frame's events, so a burst isn't just its start.
      const step = Math.max(1, Math.ceil(events.length / MAX_NOTES));
      for (let i = 0; i < events.length; i += step) {
        const event = events[i];
        if (!event) continue;
        const value = event.type === "write" ? event.value : values[event.a];
        if (value !== undefined) note(output, value, values.length);
      }
    },
    setMuted(value) {
      muted = value;
    },
  };
}
