import { SORTS, type SortId } from "../algorithms/sorting/sorts";
import type { SortEvent } from "../core/events";
import { recordTrace, type Trace } from "../core/trace";
import { createSortInput, type SortInputOptions } from "./input";

export interface SortLane {
  id: SortId;
  name: string;
  trace: Trace<SortEvent>;
}

export interface Placing {
  id: SortId;
  /** 1 is the winner. Equal costs share a place, and the next place is skipped. */
  place: number;
}

export interface SortRace {
  input: number[];
  lanes: SortLane[];
  /** Cost of the slowest lane, in ticks. */
  duration: number;
  /** Cheapest first. */
  ranking: Placing[];
}

export function createSortRace(options: SortInputOptions): SortRace {
  const input = createSortInput(options);
  const lanes = SORTS.map(({ id, name, run }) => ({
    id,
    name,
    trace: recordTrace(run([...input])),
  }));
  const byCost = [...lanes].sort((a, b) => a.trace.cost - b.trace.cost);
  const ranking = byCost.map(({ id, trace }) => ({
    id,
    place: 1 + byCost.filter((other) => other.trace.cost < trace.cost).length,
  }));
  return { input, lanes, duration: Math.max(...lanes.map((lane) => lane.trace.cost)), ranking };
}
