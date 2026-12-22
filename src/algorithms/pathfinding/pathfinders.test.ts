import { describe, expect, it } from "vitest";
import { type Grid, neighbours } from "../../core/grid";
import { createGridInput } from "../../race/grid-input";
import { PATHFINDERS } from "./pathfinders";

const grids = (["scatter", "maze"] as const).flatMap((layout) =>
  Array.from({ length: 25 }, (_, seed) => createGridInput({ seed, size: "medium", layout })),
);

/** Steps on the shortest route, found independently of the pathfinders. */
function shortest(grid: Grid): number {
  const distance = new Map([[grid.start, 0]]);
  for (const [cell, steps] of distance) {
    for (const next of neighbours(grid, cell)) {
      if (!distance.has(next)) distance.set(next, steps + 1);
    }
  }
  return distance.get(grid.goal) ?? Number.NaN;
}

/** The goal is walled off in its corner. */
const unsolvable: Grid = {
  width: 3,
  height: 3,
  walls: [false, false, false, false, false, true, false, true, false],
  start: 0,
  goal: 8,
};

describe.each(PATHFINDERS)("$name", ({ id, run }) => {
  const search = (grid: Grid) => {
    const events = [...run(grid)];
    const cells = (type: "visit" | "path") =>
      events.filter((event) => event.type === type).map((event) => event.cell);
    return { visits: cells("visit"), path: cells("path") };
  };

  it("finds a valid route and visits no cell twice", () => {
    for (const grid of grids) {
      const { visits, path } = search(grid);
      expect(new Set(visits).size).toBe(visits.length);
      expect(visits.at(-1)).toBe(grid.goal);
      expect(path[0]).toBe(grid.start);
      expect(path.at(-1)).toBe(grid.goal);
      path.slice(1).forEach((cell, i) => {
        expect(neighbours(grid, path[i] as number)).toContain(cell);
      });
      if (id !== "greedy") expect(path.length - 1).toBe(shortest(grid));
    }
  });

  it("gives no route when there is none", () => {
    const { visits, path } = search(unsolvable);
    expect(path).toEqual([]);
    expect(visits.toSorted()).toEqual([0, 1, 2, 3, 4, 6]);
  });
});
