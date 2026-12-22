import { describe, expect, it } from "vitest";
import { PATHFINDERS } from "../algorithms/pathfinding/pathfinders";
import { SORTS } from "../algorithms/sorting/sorts";
import { DEFAULT_LINEUP, isLineup, pickLineup } from "./lineup";

const roster = ["a", "b", "c", "d", "e"].map((id) => ({ id }));

describe("isLineup", () => {
  it.each([[["a", "b"]], [["d", "c", "b", "a"]]])("accepts %j", (ids) => {
    expect(isLineup(roster, ids)).toBe(true);
  });

  it.each([[[]], [["a"]], [["a", "b", "c", "d", "e"]], [["a", "a"]], [["a", "z"]]])(
    "rejects %j",
    (ids) => {
      expect(isLineup(roster, ids)).toBe(false);
    },
  );
});

describe("pickLineup", () => {
  it("returns entries in roster order", () => {
    expect(pickLineup(roster, ["c", "a"])).toEqual([{ id: "a" }, { id: "c" }]);
  });

  it("throws on an invalid lineup", () => {
    expect(() => pickLineup(roster, ["a"])).toThrow(RangeError);
  });
});

describe("DEFAULT_LINEUP", () => {
  it("is valid in both modes", () => {
    expect(isLineup(SORTS, DEFAULT_LINEUP.sort)).toBe(true);
    expect(isLineup(PATHFINDERS, DEFAULT_LINEUP.path)).toBe(true);
  });
});
