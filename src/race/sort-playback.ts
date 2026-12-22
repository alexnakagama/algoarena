import type { SortEvent } from "../core/events";
import { eventCountAt, type Trace } from "../core/trace";

export interface SortFrame {
  /** The array at this tick. It is reused between seeks, so read it and don't keep it. */
  values: readonly number[];
  /** The latest completed operation, to highlight. Absent at the start and once finished. */
  active: SortEvent | undefined;
  /** Events completed since the previous seek, to play as sound. */
  newEvents: readonly SortEvent[];
  finished: boolean;
}

/** Rebuilds one lane's array from its trace. */
export class SortPlayback {
  readonly #input: readonly number[];
  readonly #trace: Trace<SortEvent>;
  #values: number[];
  #applied = 0;

  constructor(input: readonly number[], trace: Trace<SortEvent>) {
    this.#input = input;
    this.#trace = trace;
    this.#values = [...input];
  }

  seek(tick: number): SortFrame {
    const count = eventCountAt(this.#trace, tick);
    const backwards = count < this.#applied;
    if (backwards) {
      this.#values = [...this.#input];
      this.#applied = 0;
    }
    const from = this.#applied;
    const events = this.#trace.events.slice(from, count);
    for (const event of events) this.#apply(event);
    this.#applied = count;

    const finished = count === this.#trace.events.length;
    return {
      values: this.#values,
      active: finished ? undefined : this.#trace.events[count - 1],
      newEvents: backwards ? [] : events,
      finished,
    };
  }

  #apply(event: SortEvent): void {
    const values = this.#values;
    if (event.type === "write") {
      values[event.index] = event.value;
    } else if (event.type === "swap") {
      // A trace only holds indices that were in range when it was recorded.
      const held = values[event.a] as number;
      values[event.a] = values[event.b] as number;
      values[event.b] = held;
    }
  }
}
