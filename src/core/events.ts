/** Everything a sorting algorithm can do to the array. Fields are array indices unless noted. */
export type SortEvent =
  | { type: "compare"; a: number; b: number }
  | { type: "swap"; a: number; b: number }
  | { type: "write"; index: number; value: number };

/** Everything a pathfinder can do to the grid. `cell` is a flat index: `y * width + x`. */
export type PathEvent = { type: "visit"; cell: number } | { type: "path"; cell: number };

export type RaceEvent = SortEvent | PathEvent;

/** An algorithm yields each operation as it performs it. */
export type Algorithm<Input, Event extends RaceEvent> = (input: Input) => Generator<Event, void>;

/**
 * Cost of each operation in ticks. The lowest total wins the race.
 * `path` only announces the route after the search has ended, so it is free.
 */
export const EVENT_COST: Readonly<Record<RaceEvent["type"], number>> = {
  compare: 1,
  swap: 2,
  write: 1,
  visit: 1,
  path: 0,
};
