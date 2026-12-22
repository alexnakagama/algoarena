import type { RaceAudio } from "../audio/race-audio";
import type { RaceController } from "../race/race-controller";
import type { CanvasSize } from "../render/sort-lanes";

export interface Result {
  place: number;
  /** Index of the lane in the race, which is also its position on the canvas. */
  lane: number;
  name: string;
  ticks: number;
  /** Ticks behind the winner. */
  gap: number;
  /** Extra information particular to the mode. */
  detail?: string;
}

export interface LoadedRace {
  controller: RaceController<object>;
  /** Moves the race on by `elapsedMs`, then draws it and plays its sound. */
  frame(
    elapsedMs: number,
    ctx: CanvasRenderingContext2D,
    size: CanvasSize,
    audio?: RaceAudio,
  ): void;
  /** Names the contestants, to describe the canvas. */
  label: string;
  /** Cheapest first. */
  results: Result[];
}

export interface Mode {
  /** Records a new, paused race from the setup form's fields. */
  load(data: FormData): LoadedRace;
}

export function raceLabel(lanes: readonly { name: string }[]): string {
  return `${lanes.map((lane) => lane.name).join(", ")} racing`;
}

/** Turns a race's ranking, cheapest first, into its results. */
export function toResults<L extends { id: string; name: string; trace: { cost: number } }>(
  lanes: readonly L[],
  ranking: readonly { id: string; place: number }[],
  detail?: (lane: L) => string,
): Result[] {
  const winnerCost = Math.min(...lanes.map((lane) => lane.trace.cost));
  return ranking.map(({ id, place }) => {
    const index = lanes.findIndex((lane) => lane.id === id);
    const lane = lanes[index];
    if (!lane) throw new Error(`No lane for ${id}`);
    return {
      place,
      lane: index,
      name: lane.name,
      ticks: lane.trace.cost,
      gap: lane.trace.cost - winnerCost,
      ...(detail && { detail: detail(lane) }),
    };
  });
}
