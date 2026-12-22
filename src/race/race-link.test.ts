import { describe, expect, it } from "vitest";
import { formatRaceLink, parseRaceLink, type RaceMode } from "./race-link";

function form(values: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(values)) data.set(name, value);
  return data;
}

const sort = { seed: "7", size: "64", shape: "reversed" };
const path = { seed: "7", gridSize: "large", layout: "maze" };

const modes: [RaceMode, Record<string, string>][] = [
  ["sort", sort],
  ["path", path],
];

describe("formatRaceLink", () => {
  it("writes only the mode's keys", () => {
    const data = form({ ...sort, ...path });
    expect(formatRaceLink("sort", data)).toBe("mode=sort&seed=7&size=64&shape=reversed");
    expect(formatRaceLink("path", data)).toBe("mode=path&seed=7&gridSize=large&layout=maze");
  });

  it("normalises numbers", () => {
    const query = formatRaceLink("sort", form({ ...sort, seed: "1e3", size: "064" }));
    expect(query).toBe("mode=sort&seed=1000&size=64&shape=reversed");
  });
});

describe("parseRaceLink", () => {
  it.each(modes)("reads back a %s link", (mode, fields) => {
    const query = formatRaceLink(mode, form(fields));
    expect(parseRaceLink(query)).toEqual({ mode, fields });
    expect(parseRaceLink(`?${query}`)).toEqual({ mode, fields });
  });

  it.each(["0", "4294967295"])("accepts seed %s", (seed) => {
    const query = formatRaceLink("sort", form({ ...sort, seed }));
    expect(parseRaceLink(query)?.fields.seed).toBe(seed);
  });

  it("ignores unknown keys", () => {
    const query = "mode=sort&seed=7&size=64&shape=reversed&speed=4&gridSize=large";
    expect(parseRaceLink(query)).toEqual({ mode: "sort", fields: sort });
  });

  it.each(modes)("rejects a %s link with a setting missing or empty", (mode, fields) => {
    for (const name of ["mode", ...Object.keys(fields)]) {
      const query = new URLSearchParams(formatRaceLink(mode, form(fields)));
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
