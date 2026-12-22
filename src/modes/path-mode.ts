import { pathPitches } from "../audio/race-audio";
import type { GridInputOptions } from "../race/grid-input";
import { createPathController, createPathRace } from "../race/path-race";
import { drawPathLanes } from "../render/path-lanes";
import { type Mode, toResults } from "./mode";

export const pathMode: Mode = {
  label: "Four pathfinding algorithms racing",
  load(data) {
    const race = createPathRace({
      seed: Number(data.get("seed")),
      size: data.get("gridSize") as GridInputOptions["size"],
      layout: data.get("layout") as GridInputOptions["layout"],
    });
    const controller = createPathController(race);
    return {
      controller,
      frame(elapsedMs, ctx, size, audio) {
        const lanes = controller.advance(elapsedMs);
        drawPathLanes(ctx, size, lanes);
        lanes.forEach((lane, index) => {
          audio?.play(index, pathPitches(lane.newEvents, lane.grid));
        });
      },
      results: toResults(race.lanes, race.ranking, ({ steps }) =>
        steps === undefined ? "no route" : `${steps} steps`,
      ),
    };
  },
};
