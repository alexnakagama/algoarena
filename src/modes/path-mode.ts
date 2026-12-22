import type { PathfinderId } from "../algorithms/pathfinding/pathfinders";
import { pathPitches } from "../audio/race-audio";
import type { GridInputOptions } from "../race/grid-input";
import { createPathController, createPathRace } from "../race/path-race";
import { drawPathLanes } from "../render/path-lanes";
import { type Mode, raceLabel, toResults } from "./mode";

export const pathMode: Mode = {
  load(data) {
    const race = createPathRace(
      {
        seed: Number(data.get("seed")),
        size: data.get("gridSize") as GridInputOptions["size"],
        layout: data.get("layout") as GridInputOptions["layout"],
      },
      data.getAll("algos") as PathfinderId[],
    );
    const controller = createPathController(race);
    return {
      controller,
      label: raceLabel(race.lanes),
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
