import { describe, expect, it } from "vitest";
import { SortPlayback } from "./sort-playback";
import { createSortRace } from "./sort-race";

const { input, lanes } = createSortRace({ seed: 7, size: 32, shape: "random" });
const sorted = [...input].sort((a, b) => a - b);

describe.each(lanes)("SortPlayback of $name", ({ trace }) => {
  it("starts at the input and ends sorted", () => {
    const playback = new SortPlayback(input, trace);
    const start = playback.seek(0);
    expect(start.values).toEqual(input);
    expect(start.active).toBeUndefined();
    expect(start.finished).toBe(false);

    const end = playback.seek(trace.cost);
    expect(end.values).toEqual(sorted);
    expect(end.newEvents).toEqual(trace.events);
    expect(end.active).toBeUndefined();
    expect(end.finished).toBe(true);
  });

  it("matches a fresh seek after going forward then back", () => {
    const playback = new SortPlayback(input, trace);
    playback.seek(trace.cost);
    const back = playback.seek(trace.cost / 3);
    const fresh = new SortPlayback(input, trace).seek(trace.cost / 3);
    expect(back.values).toEqual(fresh.values);
    expect(back.active).toEqual(fresh.active);
    expect(back.newEvents).toEqual([]);
  });

  it("reports each event once when stepping forward", () => {
    const playback = new SortPlayback(input, trace);
    const heard = [];
    for (let tick = 0; tick <= trace.cost + 7; tick += 7) {
      heard.push(...playback.seek(tick).newEvents);
    }
    expect(heard).toEqual(trace.events);
  });
});
