import type { RaceEvent } from "../core/events";
import type { Trace } from "../core/trace";

export interface Placing<Id extends string> {
  id: Id;
  /** 1 is the winner. Equal costs share a place, and the next place is skipped. */
  place: number;
}

/** Cheapest first. */
export function rankByCost<Id extends string>(
  lanes: readonly { id: Id; trace: Trace<RaceEvent> }[],
): Placing<Id>[] {
  const byCost = [...lanes].sort((a, b) => a.trace.cost - b.trace.cost);
  return byCost.map(({ id, trace }) => ({
    id,
    place: 1 + byCost.filter((other) => other.trace.cost < trace.cost).length,
  }));
}
