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
  /** What the route costs to walk, start cell excluded. Absent if there is none. */
  routeCost: number | undefined;
}

export interface PathRace {
  grid: Grid;
  lanes: PathLane[];
  /** Cost of the slowest lane, in ticks. */
  duration: number;
  /** Cheapest first. */
  ranking: Placing<PathfinderId>[];
}

const copy = (grid: Grid): Grid => ({ ...grid, walls: [...grid.walls], costs: [...grid.costs] });

export function createPathRace(
  options: GridInputOptions,
  ids: readonly PathfinderId[] = DEFAULT_LINEUP.path,
): PathRace {
  const grid = createGridInput(options);
  const lanes = pickLineup(PATHFINDERS, ids).map(({ id, name, run }) => {
    const own = copy(grid);
    const trace = recordTrace(run(own));
    const path = trace.events.filter((event) => event.type === "path");
    const found = path.length > 0;
    const steps = found ? path.length - 1 : undefined;
    const routeCost = found
      ? path.slice(1).reduce((sum, { cell }) => sum + (own.costs[cell] as number), 0)
      : undefined;
    return { id, name, grid: own, trace, steps, routeCost };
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
