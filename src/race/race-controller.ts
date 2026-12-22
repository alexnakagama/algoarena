import { RaceClock } from "../core/clock";

/** An instant replay starts this many ticks before the winner finishes. */
export const REPLAY_LEAD_TICKS = 60;
export const REPLAY_RATE = 0.2;

/** Rebuilds one lane's state at any tick. */
export interface Playback<F> {
  seek(tick: number): F;
}

export type LaneView<F> = F & {
  id: string;
  name: string;
  /** Ticks spent so far, which stops growing at the lane's cost. */
  ticks: number;
  /** Set once the lane has finished. Lanes with equal cost share a place. */
  place: number | undefined;
};

export interface ControllerLane<F> {
  id: string;
  name: string;
  /** Total cost in ticks. */
  cost: number;
  playback: Playback<F>;
}

export interface RaceControllerOptions<F> {
  lanes: readonly ControllerLane<F>[];
  duration: number;
  ticksPerSecond: number;
}

/** Drives every lane of one race from a shared clock. */
export class RaceController<F extends object> {
  readonly #clock: RaceClock;
  readonly #lanes: readonly ControllerLane<F>[];
  readonly #winnerCost: number;
  /** The speed to restore when a replay ends. Set only while one is running. */
  #rateBeforeReplay: number | undefined;
  /** The furthest tick shown, so a replay can't reveal a finish nobody has seen. */
  #furthest = 0;

  constructor({ lanes, duration, ticksPerSecond }: RaceControllerOptions<F>) {
    this.#clock = new RaceClock({ duration, ticksPerSecond });
    this.#lanes = lanes;
    this.#winnerCost = Math.min(...lanes.map((lane) => lane.cost));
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
  advance(elapsedMs: number): LaneView<F>[] {
    this.#clock.advance(elapsedMs);
    this.#furthest = Math.max(this.#furthest, this.#clock.position);
    if (this.#clock.position >= this.#winnerCost) this.#endReplay();
    const { position } = this.#clock;
    return this.#lanes.map(({ id, name, cost, playback }) => ({
      id,
      name,
      ticks: Math.floor(Math.min(position, cost)),
      place: position >= cost ? this.#placeOf(cost) : undefined,
      ...playback.seek(position),
    }));
  }

  #placeOf(cost: number): number {
    return 1 + this.#lanes.filter((lane) => lane.cost < cost).length;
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
