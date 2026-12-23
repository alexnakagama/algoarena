import { describe, expect, it } from "vitest";
import { DEFAULT_LINEUP } from "./lineup";
import { formatRaceLink, parseRaceLink, type RaceMode } from "./race-link";

function form(values: Record<string, string>, algos: readonly string[] = []): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(values)) data.set(name, value);
  for (const id of algos) data.append("algos", id);
  return data;
}

const sort = { seed: "7", size: "64", shape: "reversed" };
const path = { seed: "7", gridSize: "large", layout: "maze" };

const modes: [RaceMode, Record<string, string>, string[]][] = [
  ["sort", sort, ["quick", "heap"]],
  ["path", path, ["bfs", "astar", "greedy"]],
  ["path", { ...path, layout: "mud" }, ["dijkstra", "astar"]],
];

describe("formatRaceLink", () => {
  it("writes only the mode's keys", () => {
    const data = form({ ...sort, ...path }, ["quick", "heap"]);
    expect(formatRaceLink("sort", data)).toBe(
      "mode=sort&seed=7&size=64&shape=reversed&algos=quick.heap",
    );
    expect(formatRaceLink("path", data)).toBe(
      "mode=path&seed=7&gridSize=large&layout=maze&algos=quick.heap",
    );
  });

  it("normalises numbers", () => {
    const data = form({ ...sort, seed: "1e3", size: "064" }, ["quick", "heap"]);
    expect(formatRaceLink("sort", data)).toBe(
      "mode=sort&seed=1000&size=64&shape=reversed&algos=quick.heap",
    );
  });
});

describe("parseRaceLink", () => {
  it.each(modes)("reads back a %s link", (mode, fields, algos) => {
    const query = formatRaceLink(mode, form(fields, algos));
    expect(parseRaceLink(query)).toEqual({ mode, fields, algos });
    expect(parseRaceLink(`?${query}`)).toEqual({ mode, fields, algos });
  });

  it.each(modes)("gives a %s link without algos the default lineup", (mode, fields) => {
    const query = new URLSearchParams({ mode, ...fields }).toString();
    expect(parseRaceLink(query)?.algos).toEqual(DEFAULT_LINEUP[mode]);
  });

  it.each(["", "quick", "quick.quick", "quick.bogo", "quick.bfs", "quick.heap."])(
    "rejects algos=%j",
    (algos) => {
      const query = `mode=sort&seed=7&size=64&shape=reversed&algos=${algos}`;
      expect(parseRaceLink(query)).toBeUndefined();
    },
  );

  it.each(["0", "4294967295"])("accepts seed %s", (seed) => {
    const query = formatRaceLink("sort", form({ ...sort, seed }, ["quick", "heap"]));
    expect(parseRaceLink(query)?.fields.seed).toBe(seed);
  });

  it("ignores unknown keys", () => {
    const query = "mode=sort&seed=7&size=64&shape=reversed&speed=4&gridSize=large";
    const algos = DEFAULT_LINEUP.sort;
    expect(parseRaceLink(query)).toEqual({ mode: "sort", fields: sort, algos });
  });

  it.each(modes)("rejects a %s link with a setting missing or empty", (mode, fields, algos) => {
    for (const name of ["mode", ...Object.keys(fields)]) {
      const query = new URLSearchParams(formatRaceLink(mode, form(fields, algos)));
      query.set(name, "");
      expect(parseRaceLink(query.toString()), `empty ${name}`).toBeUndefined();
      query.delete(name);
      expect(parseRaceLink(query.toString()), `no ${name}`).toBeUndefined();
    }
  });

  it.each([
    "",
    "mode=chess&seed=7&size=64&shape=reversed",
    "mode=toString&seed=7",
    "mode=sort&seed=-1&size=64&shape=reversed",
    "mode=sort&seed=1.5&size=64&shape=reversed",
    "mode=sort&seed=1e3&size=64&shape=reversed",
    "mode=sort&seed=4294967296&size=64&shape=reversed",
    "mode=sort&seed=7&size=15&shape=reversed",
    "mode=sort&seed=7&size=129&shape=reversed",
    "mode=sort&seed=7&size=64&shape=toString",
    "mode=path&seed=7&gridSize=huge&layout=maze",
    "mode=path&seed=7&gridSize=large&layout=toString",
    "%",
  ])("rejects %j", (query) => {
    expect(parseRaceLink(query)).toBeUndefined();
  });
});
