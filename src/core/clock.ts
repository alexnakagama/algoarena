export interface RaceClockOptions {
  /** Race length in ticks: the cost of the slowest contestant. */
  duration: number;
  /** Playback speed at rate 1. */
  ticksPerSecond: number;
}

/**
 * The shared playback position of a race, in ticks. It never reads real time:
 * the caller passes elapsed milliseconds to `advance`, which keeps it testable.
 */
export class RaceClock {
  readonly duration: number;
  readonly ticksPerSecond: number;
  #position = 0;
  #rate = 1;
  #playing = false;

  constructor({ duration, ticksPerSecond }: RaceClockOptions) {
    if (!Number.isFinite(duration) || duration < 0) {
      throw new RangeError(`duration must be finite and >= 0, got ${duration}`);
    }
    if (!Number.isFinite(ticksPerSecond) || ticksPerSecond <= 0) {
      throw new RangeError(`ticksPerSecond must be finite and > 0, got ${ticksPerSecond}`);
    }
    this.duration = duration;
    this.ticksPerSecond = ticksPerSecond;
  }

  get position(): number {
    return this.#position;
  }

  get playing(): boolean {
    return this.#playing;
  }

  get finished(): boolean {
    return this.#position >= this.duration;
  }

  /** Speed multiplier. Below 1 is slow motion. */
  get rate(): number {
    return this.#rate;
  }

  set rate(value: number) {
    if (!Number.isFinite(value) || value <= 0) {
      throw new RangeError(`rate must be finite and > 0, got ${value}`);
    }
    this.#rate = value;
  }

  play(): void {
    this.#playing = !this.finished;
  }

  pause(): void {
    this.#playing = false;
  }

  /** Jumps to a tick, clamped to the race. */
  seek(tick: number): void {
    if (Number.isNaN(tick)) throw new RangeError("tick must be a number");
    this.#position = Math.min(Math.max(tick, 0), this.duration);
    if (this.finished) this.#playing = false;
  }

  /** Instant replay: rewinds to `fromTick` and plays. */
  replay(fromTick = 0): void {
    this.seek(fromTick);
    this.play();
  }

  /** Moves playback forward by `elapsedMs` of real time. Does nothing while paused. */
  advance(elapsedMs: number): void {
    if (!this.#playing) return;
    this.seek(this.#position + (elapsedMs / 1000) * this.ticksPerSecond * this.#rate);
  }
}
