import { PATHFINDERS, type PathfinderId } from "../algorithms/pathfinding/pathfinders";
import type { PathEvent } from "../core/events";
import type { Grid } from "../core/grid";
import { recordTrace, type Trace } from "../core/trace";
import { createGridInput, type GridInputOptions } from "./grid-input";
import { DEFAULT_LINEUP, pickLineup } from "./lineup";
import { type PathFrame, PathPlayback } from "./path-playback";
import { RaceController } from "./race-controller";
import { type Placing, rankByCost } from "./ranking";

export const PATH_TICKS_PER_SECOND = 60;

export interface PathLane {
  id: PathfinderId;
  name: string;
  /** This lane's own copy. */
  grid: Grid;
  trace: Trace<PathEvent>;
  /** Length of the route found. Absent if there is none. */
  steps: number | undefined;
}

export interface PathRace {
  grid: Grid;
  lanes: PathLane[];
  /** Cost of the slowest lane, in ticks. */
  duration: number;
  /** Cheapest first. */
  ranking: Placing<PathfinderId>[];
}

const copy = (grid: Grid): Grid => ({ ...grid, walls: [...grid.walls] });

export function createPathRace(
  options: GridInputOptions,
  ids: readonly PathfinderId[] = DEFAULT_LINEUP.path,
): PathRace {
  const grid = createGridInput(options);
  const lanes = pickLineup(PATHFINDERS, ids).map(({ id, name, run }) => {
    const own = copy(grid);
    const trace = recordTrace(run(own));
    const cells = trace.events.filter((event) => event.type === "path").length;
    return { id, name, grid: own, trace, steps: cells === 0 ? undefined : cells - 1 };
  });
  return {
    grid,
    lanes,
    duration: Math.max(...lanes.map((lane) => lane.trace.cost)),
    ranking: rankByCost(lanes),
  };
}

export function createPathController({ lanes, duration }: PathRace): RaceController<PathFrame> {
  return new RaceController({
    lanes: lanes.map(({ id, name, grid, trace }) => ({
      id,
      name,
      cost: trace.cost,
      playback: new PathPlayback(grid, trace),
    })),
    duration,
    ticksPerSecond: PATH_TICKS_PER_SECOND,
  });
}
