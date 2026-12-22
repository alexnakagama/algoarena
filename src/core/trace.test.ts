import { describe, expect, it } from "vitest";
import type { RaceEvent } from "./events";
import { eventCountAt, recordTrace } from "./trace";

const events: RaceEvent[] = [
  { type: "visit", cell: 0 },
  { type: "visit", cell: 1 },
  { type: "path", cell: 0 },
  { type: "path", cell: 1 },
];

describe("recordTrace", () => {
  it("keeps every event and totals the cost", () => {
    const trace = recordTrace(events);
    expect(trace.events).toEqual(events);
    expect(trace.endTicks).toEqual([1, 2, 2, 2]);
    expect(trace.cost).toBe(2);
  });

  it("records an empty run", () => {
    expect(recordTrace([])).toEqual({ events: [], endTicks: [], cost: 0 });
  });

  it("throws only past the limit", () => {
    expect(recordTrace(events, 4).events).toHaveLength(4);
    expect(() => recordTrace(events, 3)).toThrow(RangeError);
  });
});

describe("eventCountAt", () => {
  const trace = recordTrace(events);

  it("counts completed events, including free ones", () => {
    expect(eventCountAt(trace, 0)).toBe(0);
    expect(eventCountAt(trace, 0.9)).toBe(0);
    expect(eventCountAt(trace, 1)).toBe(1);
    expect(eventCountAt(trace, 2)).toBe(4);
    expect(eventCountAt(trace, 100)).toBe(4);
  });
});
