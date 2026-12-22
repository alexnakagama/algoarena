import { describe, expect, it } from "vitest";
import type { SortEvent } from "../../core/events";
import { createRng } from "../../core/rng";
import { recordTrace } from "../../core/trace";
import { SORTS } from "./sorts";

function apply(input: number[], events: SortEvent[]): number[] {
  const values = [...input];
  for (const event of events) {
    if (event.type === "write") values[event.index] = event.value;
    if (event.type === "swap") {
      const held = values[event.a] as number;
      values[event.a] = values[event.b] as number;
      values[event.b] = held;
    }
  }
  return values;
}

const rng = createRng(1);
const random = Array.from({ length: 64 }, () => Math.floor(rng() * 100));

const inputs: Record<string, number[]> = {
  empty: [],
  single: [7],
  duplicate: [3, 1, 3, 2, 1, 3],
  equal: [5, 5, 5, 5, 5],
  sorted: Array.from({ length: 32 }, (_, i) => i),
  reversed: Array.from({ length: 32 }, (_, i) => 32 - i),
  random,
};

describe.each(SORTS)("$name", ({ run }) => {
  it.each(Object.entries(inputs))("sorts %s input through its events", (_, input) => {
    const working = [...input];
    const { events } = recordTrace(run(working));
    const expected = [...input].sort((a, b) => a - b);
    expect(working).toEqual(expected);
    expect(apply(input, events)).toEqual(expected);
  });
});
