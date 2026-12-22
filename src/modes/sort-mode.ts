import { sortPitches } from "../audio/race-audio";
import type { InputShape } from "../race/input";
import { createSortController, createSortRace } from "../race/sort-race";
import { drawSortLanes } from "../render/sort-lanes";
import type { Mode } from "./mode";

export const sortMode: Mode = {
  label: "Four sorting algorithms racing",
  load(data) {
    const race = createSortRace({
      seed: Number(data.get("seed")),
      size: Number(data.get("size")),
      shape: data.get("shape") as InputShape,
    });
    const controller = createSortController(race);
    return {
      controller,
      frame(elapsedMs, ctx, size, audio) {
        const lanes = controller.advance(elapsedMs);
        drawSortLanes(ctx, size, lanes);
        lanes.forEach((lane, index) => {
          audio?.play(index, sortPitches(lane.newEvents, lane.values));
        });
      },
      results: race.ranking.map(({ id, place }) => {
        const lane = race.lanes.find((candidate) => candidate.id === id);
        return { place, text: `${lane?.name}: ${lane?.trace.cost.toLocaleString()} ticks` };
      }),
    };
  },
};
