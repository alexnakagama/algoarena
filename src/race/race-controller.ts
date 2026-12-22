import type { SortId } from "../algorithms/sorting/sorts";
import { RaceClock } from "../core/clock";
import { type SortFrame, SortPlayback } from "./sort-playback";
import type { SortRace } from "./sort-race";

export const TICKS_PER_SECOND = 150;
/** An instant replay starts this many ticks before the winner finishes. */
export const REPLAY_LEAD_TICKS = 60;
export const REPLAY_RATE = 0.2;

export interface LaneView extends SortFrame {
  id: SortId;
  name: string;
}

/** Drives every lane of one race from a shared clock. */
export class RaceController {
  readonly #clock: RaceClock;
  readonly #lanes: { id: SortId; name: string; playback: SortPlayback }[];
  readonly #winnerCost: number;
  /** The speed to restore when a replay ends. Set only while one is running. */
  #rateBeforeReplay: number | undefined;
  /** The furthest tick shown, so a replay can't reveal a finish nobody has seen. */
  #furthest = 0;

  constructor(race: SortRace) {
    this.#clock = new RaceClock({ duration: race.duration, ticksPerSecond: TICKS_PER_SECOND });
    this.#lanes = race.lanes.map(({ id, name, trace }) => ({
      id,
      name,
      playback: new SortPlayback(race.input, trace),
    }));
    this.#winnerCost = Math.min(...race.lanes.map((lane) => lane.trace.cost));
  }

  get position(): number {
    return this.#clock.position;
  }

  get playing(): boolean {
    return this.#clock.playing;
  }

  get finished(): boolean {
    return this.#clock.finished;
  }

  get rate(): number {
    return this.#clock.rate;
  }

  get canReplay(): boolean {
    return this.#furthest >= this.#winnerCost;
  }

  play(): void {
    this.#clock.play();
  }

  pause(): void {
    this.#clock.pause();
  }

  /** Sets the speed. During a replay this also replaces the speed it would have restored. */
  setRate(rate: number): void {
    this.#clock.rate = rate;
    this.#rateBeforeReplay = undefined;
  }

  restart(): void {
    this.#endReplay();
    this.#clock.replay();
    this.#sync();
  }

  /** Replays the winner's finish in slow motion. Does nothing until the winner has finished. */
  instantReplay(): void {
    if (!this.canReplay) return;
    this.#rateBeforeReplay ??= this.#clock.rate;
    this.#clock.rate = REPLAY_RATE;
    this.#clock.replay(this.#winnerCost - REPLAY_LEAD_TICKS);
    this.#sync();
  }

  skipToEnd(): void {
    this.#endReplay();
    this.#clock.seek(this.#clock.duration);
    this.#furthest = this.#clock.position;
    this.#sync();
  }

  /** Moves the race on by `elapsedMs` and returns what to draw and play. */
  advance(elapsedMs: number): LaneView[] {
    this.#clock.advance(elapsedMs);
    this.#furthest = Math.max(this.#furthest, this.#clock.position);
    if (this.#clock.position >= this.#winnerCost) this.#endReplay();
    return this.#lanes.map(({ id, name, playback }) => ({
      id,
      name,
      ...playback.seek(this.#clock.position),
    }));
  }

  #endReplay(): void {
    if (this.#rateBeforeReplay === undefined) return;
    this.#clock.rate = this.#rateBeforeReplay;
    this.#rateBeforeReplay = undefined;
  }

  /** Moves the lanes after a jump, so the skipped events aren't played as sound. */
  #sync(): void {
    for (const { playback } of this.#lanes) playback.seek(this.#clock.position);
  }
}
