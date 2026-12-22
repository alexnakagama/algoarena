import { describe, expect, it } from "vitest";
import { createSortInput, type InputShape } from "./input";
import { createSortRace } from "./sort-race";

const shapes: InputShape[] = ["random", "nearly-sorted", "reversed", "few-unique"];
const options = { seed: 42, size: 64, shape: "random" as const };

describe("createSortInput", () => {
  it.each(shapes)("builds %s input of the requested size", (shape) => {
    const input = createSortInput({ ...options, shape });
    expect(input).toHaveLength(64);
    expect(input.every((v) => Number.isInteger(v) && v >= 1 && v <= 64)).toBe(true);
  });

  it("limits few-unique input to four values", () => {
    const input = createSortInput({ ...options, shape: "few-unique" });
    expect(new Set(input).size).toBeLessThanOrEqual(4);
  });

  it("rejects sizes outside the limits", () => {
    for (const size of [15, 129, 20.5]) {
      expect(() => createSortInput({ ...options, size })).toThrow(RangeError);
    }
  });
});

describe("createSortRace", () => {
  it("gives the same race for the same seed", () => {
    expect(createSortRace(options)).toEqual(createSortRace(options));
    expect(createSortRace({ ...options, seed: 43 }).input).not.toEqual(createSortInput(options));
  });

  it("never mutates the input", () => {
    expect(createSortRace(options).input).toEqual(createSortInput(options));
  });

  it("ranks by cost and lasts as long as the slowest lane", () => {
    const { lanes, ranking, duration } = createSortRace(options);
    const costs = ranking.map(({ id }) => lanes.find((lane) => lane.id === id)?.trace.cost ?? 0);
    expect(costs).toEqual([...costs].sort((a, b) => a - b));
    expect(duration).toBe(costs.at(-1));
  });

  it("runs only the chosen sorts, each as in the full race", () => {
    const full = createSortRace(options);
    const { lanes, ranking } = createSortRace(options, ["heap", "quick"]);
    expect(lanes).toEqual(full.lanes.filter(({ id }) => id === "quick" || id === "heap"));
    expect(ranking).toHaveLength(2);
  });

  it("shares a place between equal costs", () => {
    for (let seed = 0; seed < 200; seed++) {
      const { lanes, ranking } = createSortRace({ ...options, seed, size: 16 });
      for (const a of ranking) {
        for (const b of ranking) {
          const cost = (id: string) => lanes.find((lane) => lane.id === id)?.trace.cost;
          expect(a.place === b.place).toBe(cost(a.id) === cost(b.id));
        }
      }
    }
  });
});
