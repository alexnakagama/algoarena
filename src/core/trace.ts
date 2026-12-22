import { EVENT_COST, type RaceEvent } from "./events";

/** One algorithm's whole run, recorded before playback. */
export interface Trace<E extends RaceEvent> {
  events: E[];
  /** `endTicks[i]` is the tick at which `events[i]` has completed. */
  endTicks: number[];
  /** Total cost in ticks. */
  cost: number;
}

/** Runs `events` to the end. Throws past `maxEvents`, so a runaway algorithm can't hang the page. */
export function recordTrace<E extends RaceEvent>(
  events: Iterable<E>,
  maxEvents = 1_000_000,
): Trace<E> {
  const trace: Trace<E> = { events: [], endTicks: [], cost: 0 };
  for (const event of events) {
    if (trace.events.length >= maxEvents) {
      throw new RangeError(`trace exceeded ${maxEvents} events`);
    }
    trace.cost += EVENT_COST[event.type];
    trace.events.push(event);
    trace.endTicks.push(trace.cost);
  }
  return trace;
}

/** How many events have completed by `tick`. Free events count as soon as they are reached. */
export function eventCountAt(trace: Trace<RaceEvent>, tick: number): number {
  let low = 0;
  let high = trace.endTicks.length;
  while (low < high) {
    const mid = (low + high) >>> 1;
    if ((trace.endTicks[mid] ?? Number.POSITIVE_INFINITY) <= tick) low = mid + 1;
    else high = mid;
  }
  return low;
}
