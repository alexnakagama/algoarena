import { PATHFINDERS } from "../algorithms/pathfinding/pathfinders";
import { SORTS } from "../algorithms/sorting/sorts";
import type { GridLayout, GridSize } from "./grid-input";
import { type InputShape, MAX_SIZE, MIN_SIZE } from "./input";
import { DEFAULT_LINEUP, isLineup } from "./lineup";

export type RaceMode = "sort" | "path";

export interface RaceLink {
  mode: RaceMode;
  /** Keyed by form field name, without `mode`. */
  fields: Record<string, string>;
  /** Ids of the algorithms that race. */
  algos: string[];
}

const MAX_SEED = 4294967295;

// Records rather than arrays, so a new value in any of these types fails the typecheck here.
const SHAPES: Record<InputShape, true> = {
  random: true,
  "nearly-sorted": true,
  reversed: true,
  "few-unique": true,
};
const GRID_SIZES: Record<GridSize, true> = { small: true, medium: true, large: true };
const LAYOUTS: Record<GridLayout, true> = { scatter: true, maze: true, mud: true };

type Check = (value: string) => boolean;

function integer(min: number, max: number): Check {
  return (value) => /^\d+$/.test(value) && Number(value) >= min && Number(value) <= max;
}

function option(options: Record<string, true>): Check {
  return (value) => Object.hasOwn(options, value);
}

const seed = { check: integer(0, MAX_SEED), numeric: true };

/** Each mode's settings that change a race's result, in the order they appear in a link. */
const FIELDS: Record<RaceMode, Record<string, { check: Check; numeric?: boolean }>> = {
  sort: {
    seed,
    size: { check: integer(MIN_SIZE, MAX_SIZE), numeric: true },
    shape: { check: option(SHAPES) },
  },
  path: {
    seed,
    gridSize: { check: option(GRID_SIZES) },
    layout: { check: option(LAYOUTS) },
  },
};

const ROSTERS: Record<RaceMode, readonly { id: string }[]> = { sort: SORTS, path: PATHFINDERS };

function isMode(value: string | null): value is RaceMode {
  return value !== null && Object.hasOwn(FIELDS, value);
}

/** The query for a race, without a leading `?`. `data` must come from a valid form. */
export function formatRaceLink(mode: RaceMode, data: FormData): string {
  const query = new URLSearchParams({ mode });
  for (const [name, { numeric }] of Object.entries(FIELDS[mode])) {
    const value = String(data.get(name));
    // A number input accepts forms such as `1e3`, which a link doesn't.
    query.set(name, numeric ? String(Number(value)) : value);
  }
  // Joined with `.` because `URLSearchParams` leaves it unescaped.
  query.set("algos", data.getAll("algos").join("."));
  return query.toString();
}

/**
 * All or nothing: any missing or invalid setting rejects the whole link. Only `algos` may be
 * missing, as in links made before it existed.
 */
export function parseRaceLink(query: string): RaceLink | undefined {
  const params = new URLSearchParams(query);
  const mode = params.get("mode");
  if (!isMode(mode)) return undefined;

  const fields: Record<string, string> = {};
  for (const [name, { check }] of Object.entries(FIELDS[mode])) {
    const value = params.get(name);
    if (value === null || !check(value)) return undefined;
    fields[name] = value;
  }
  const algos = params.get("algos")?.split(".") ?? [...DEFAULT_LINEUP[mode]];
  if (!isLineup(ROSTERS[mode], algos)) return undefined;
  return { mode, fields, algos };
}
