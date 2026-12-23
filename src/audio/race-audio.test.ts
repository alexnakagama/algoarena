import { describe, expect, it } from "vitest";
import type { Grid } from "../core/grid";
import { pathPitches, sortPitches } from "./race-audio";

describe("sortPitches", () => {
  it("uses the written value, or the value at the first index", () => {
    const pitches = sortPitches(
      [
        { type: "write", index: 0, value: 4 },
        { type: "compare", a: 1, b: 2 },
        { type: "swap", a: 2, b: 3 },
      ],
      [4, 1, 3, 2],
    );
    expect(pitches).toEqual([1, 0.25, 0.75]);
  });
});

describe("pathPitches", () => {
  const grid: Grid = {
    width: 3,
    height: 3,
    walls: new Array<boolean>(9).fill(false),
    costs: new Array<number>(9).fill(1),
    start: 0,
    goal: 8,
  };

  it("rises from 0 in the far corner to 1 at the goal", () => {
    const pitches = pathPitches(
      [
        { type: "visit", cell: 0 },
        { type: "visit", cell: 4 },
        { type: "path", cell: 8 },
      ],
      grid,
    );
    expect(pitches).toEqual([0, 0.5, 1]);
  });
});
