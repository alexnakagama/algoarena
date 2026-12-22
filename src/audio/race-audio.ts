import type { PathEvent, SortEvent } from "../core/events";
import { type Grid, manhattan } from "../core/grid";

export interface RaceAudio {
  resume(): void;
  /** Plays one lane's notes from this frame, given as pitches from 0 (low) to 1 (high). */
  play(laneIndex: number, pitches: readonly number[]): void;
  setMuted(muted: boolean): void;
}

/** One pitch per event, higher for a larger value. `values` is the lane's array. */
export function sortPitches(events: readonly SortEvent[], values: readonly number[]): number[] {
  // Values run from 1 to the length of the array.
  return events.map((event) => {
    const value = event.type === "write" ? event.value : (values[event.a] ?? 0);
    return value / values.length;
  });
}

/** One pitch per event, higher when its cell is nearer the goal. */
export function pathPitches(events: readonly PathEvent[], grid: Grid): number[] {
  // The longest distance between two cells of this grid.
  const farthest = grid.width + grid.height - 2;
  return events.map((event) => 1 - manhattan(grid, event.cell, grid.goal) / farthest);
}

/** Per lane per frame. Full speed yields a few events a frame, and a slow frame many more. */
const MAX_NOTES = 2;
const NOTE_SECONDS = 0.05;
const LOW_HZ = 180;
const HIGH_HZ = 1400;
/** Left to right, one position per lane. */
const PANS = [-0.75, -0.25, 0.25, 0.75];

/** Call from a click or key press, because browsers block sound until then. */
export function createRaceAudio(): RaceAudio {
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

  function note(output: AudioNode, pitch: number): void {
    const start = context.currentTime;
    const end = start + NOTE_SECONDS;
    // Exponential, so equal steps in value sound like equal steps in pitch.
    const frequency = LOW_HZ * (HIGH_HZ / LOW_HZ) ** pitch;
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
    play(laneIndex, pitches) {
      const output = lanes[laneIndex];
      // A suspended context would queue the notes and play them all at once later.
      if (muted || !output || context.state !== "running") return;
      // Spread the notes across the frame's events, so a burst isn't just its start.
      const step = Math.max(1, Math.ceil(pitches.length / MAX_NOTES));
      for (let i = 0; i < pitches.length; i += step) {
        const pitch = pitches[i];
        if (pitch !== undefined) note(output, pitch);
      }
    },
    setMuted(value) {
      muted = value;
    },
  };
}
