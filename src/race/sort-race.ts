import { SORTS, type SortId } from "../algorithms/sorting/sorts";
import type { SortEvent } from "../core/events";
import { recordTrace, type Trace } from "../core/trace";
import { createSortInput, type SortInputOptions } from "./input";
import { DEFAULT_LINEUP, pickLineup } from "./lineup";
import { RaceController } from "./race-controller";
import { type Placing, rankByCost } from "./ranking";
import { type SortFrame, SortPlayback } from "./sort-playback";

export const SORT_TICKS_PER_SECOND = 150;

export interface SortLane {
  id: SortId;
  name: string;
  trace: Trace<SortEvent>;
}

export interface SortRace {
  input: number[];
  lanes: SortLane[];
  /** Cost of the slowest lane, in ticks. */
  duration: number;
  /** Cheapest first. */
  ranking: Placing<SortId>[];
}

export function createSortRace(
  options: SortInputOptions,
  ids: readonly SortId[] = DEFAULT_LINEUP.sort,
): SortRace {
  const input = createSortInput(options);
  const lanes = pickLineup(SORTS, ids).map(({ id, name, run }) => ({
    id,
    name,
    trace: recordTrace(run([...input])),
  }));
  return {
    input,
    lanes,
    duration: Math.max(...lanes.map((lane) => lane.trace.cost)),
    ranking: rankByCost(lanes),
  };
}

export function createSortController({
  input,
  lanes,
  duration,
}: SortRace): RaceController<SortFrame> {
  return new RaceController({
    lanes: lanes.map(({ id, name, trace }) => ({
      id,
      name,
      cost: trace.cost,
      playback: new SortPlayback(input, trace),
    })),
    duration,
    ticksPerSecond: SORT_TICKS_PER_SECOND,
  });
}
