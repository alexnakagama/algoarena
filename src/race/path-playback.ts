import type { PathEvent } from "../core/events";
import type { Grid } from "../core/grid";
import { eventCountAt, type Trace } from "../core/trace";

export interface PathFrame {
  grid: Grid;
  /** By cell. Like `path`, it is reused between seeks, so read it and don't keep it. */
  visited: readonly boolean[];
  /** The route's cells, start first. Empty until the search ends. */
  path: readonly number[];
  /** The latest visited cell, to highlight. Absent at the start and once finished. */
  active: number | undefined;
  /** Events completed since the previous seek, to play as sound. */
  newEvents: readonly PathEvent[];
  finished: boolean;
}

/** Rebuilds one lane's search from its trace. */
export class PathPlayback {
  readonly #grid: Grid;
  readonly #trace: Trace<PathEvent>;
  #visited: boolean[];
  #path: number[] = [];
  #applied = 0;

  constructor(grid: Grid, trace: Trace<PathEvent>) {
    this.#grid = grid;
    this.#trace = trace;
    this.#visited = new Array<boolean>(grid.walls.length).fill(false);
  }

  seek(tick: number): PathFrame {
    const count = eventCountAt(this.#trace, tick);
    const backwards = count < this.#applied;
    if (backwards) {
      this.#visited.fill(false);
      this.#path = [];
      this.#applied = 0;
    }
    const events = this.#trace.events.slice(this.#applied, count);
    for (const event of events) {
      if (event.type === "visit") this.#visited[event.cell] = true;
      else this.#path.push(event.cell);
    }
    this.#applied = count;

    const finished = count === this.#trace.events.length;
    return {
      grid: this.#grid,
      visited: this.#visited,
      path: this.#path,
      // The route's events are free, so an unfinished lane's latest event is always a visit.
      active: finished ? undefined : this.#trace.events[count - 1]?.cell,
      newEvents: backwards ? [] : events,
      finished,
    };
  }
}
