import { describe, expect, it } from "vitest";
import { DEFAULT_LINEUP } from "../race/lineup";
import type { Result } from "./mode";
import { pathMode } from "./path-mode";
import { sortMode } from "./sort-mode";

function formData(fields: Record<string, string>, algos: readonly string[]): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  for (const id of algos) data.append("algos", id);
  return data;
}

const sort = sortMode.load(
  formData({ seed: "3", size: "64", shape: "random" }, DEFAULT_LINEUP.sort),
);
const path = pathMode.load(
  formData({ seed: "3", gridSize: "medium", layout: "scatter" }, DEFAULT_LINEUP.path),
);

const expectConsistent = (results: readonly Result[]) => {
  expect(results.map((result) => result.lane).sort()).toEqual([0, 1, 2, 3]);
  const [winner] = results;
  expect(winner).toMatchObject({ place: 1, gap: 0 });
  for (const result of results) expect(result.gap).toBe(result.ticks - (winner?.ticks ?? 0));
};

describe("results", () => {
  it("point at the lane they describe", () => {
    for (const { controller, results } of [sort, path]) {
      controller.skipToEnd();
      const lanes = controller.advance(0) as { name: string; ticks: number; place?: number }[];
      for (const { lane, name, ticks, place } of results) {
        expect(lanes[lane]).toMatchObject({ name, ticks, place });
      }
    }
  });

  it("are ordered cheapest first, with the gap to the winner", () => {
    expectConsistent(sort.results);
    expectConsistent(path.results);
  });

  it("describe the route only when pathfinding", () => {
    expect(sort.results.every((result) => result.detail === undefined)).toBe(true);
    for (const { detail } of path.results) expect(detail).toMatch(/^(\d+ steps|no route)$/);
  });

  it("add the route cost on mud", () => {
    const mud = pathMode.load(
      formData({ seed: "3", gridSize: "medium", layout: "mud" }, DEFAULT_LINEUP.path),
    );
    for (const { detail } of mud.results) {
      expect(detail).toMatch(/^(\d+ steps, route cost \d+|no route)$/);
    }
  });
});

describe("lineup", () => {
  it("races only the chosen algorithms", () => {
    const { label, results } = sortMode.load(
      formData({ seed: "3", size: "64", shape: "random" }, ["heap", "quick"]),
    );
    expect(label).toBe("Quicksort, Heapsort racing");
    expect(results.map((result) => result.lane).sort()).toEqual([0, 1]);
  });
});
