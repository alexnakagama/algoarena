import { describe, expect, it } from "vitest";
import { type Grid, MUD_COST, neighbours } from "../core/grid";
import { createGridInput, type GridLayout, type GridSize } from "./grid-input";

const layouts: GridLayout[] = ["scatter", "maze", "mud"];
const sizes: GridSize[] = ["small", "medium", "large"];

function solvable(grid: Grid): boolean {
  const seen = new Set([grid.start]);
  for (const cell of seen) {
    for (const next of neighbours(grid, cell)) seen.add(next);
  }
  return seen.has(grid.goal);
}

describe.each(layouts)("createGridInput (%s)", (layout) => {
  it("gives the same grid for the same seed", () => {
    const options = { seed: 7, size: "medium", layout } as const;
    expect(createGridInput(options)).toEqual(createGridInput(options));
    expect(createGridInput({ ...options, seed: 8 }).walls).not.toEqual(
      createGridInput(options).walls,
    );
  });

  it("costs 1 to enter every cell, or 5 for mud", () => {
    for (let seed = 0; seed < 25; seed++) {
      const { costs, start, goal } = createGridInput({ seed, size: "medium", layout });
      expect(new Set(costs)).toEqual(new Set(layout === "mud" ? [1, MUD_COST] : [1]));
      expect([costs[start], costs[goal]]).toEqual([1, 1]);
    }
  });

  it.each(sizes)("is always solvable at %s size", (size) => {
    for (let seed = 0; seed < 200; seed++) {
      const grid = createGridInput({ seed, size, layout });
      expect(grid.walls).toHaveLength(grid.width * grid.height);
      expect(grid.walls[grid.start] || grid.walls[grid.goal]).toBe(false);
      expect(solvable(grid), `seed ${seed}`).toBe(true);
    }
  });
});
