import type { RaceAudio } from "../audio/race-audio";
import type { RaceController } from "../race/race-controller";
import type { CanvasSize } from "../render/sort-lanes";

export interface Result {
  place: number;
  text: string;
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
  /** Cheapest first. */
  results: Result[];
}

export interface Mode {
  /** Describes the canvas. */
  label: string;
  /** Records a new, paused race from the setup form's fields. */
  load(data: FormData): LoadedRace;
}
