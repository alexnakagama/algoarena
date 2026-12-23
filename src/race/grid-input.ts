import { type Grid, MUD_COST, neighbours } from "../core/grid";
import { createRng, type Rng } from "../core/rng";

export type GridSize = "small" | "medium" | "large";
export type GridLayout = "scatter" | "maze" | "mud";

export interface GridInputOptions {
  seed: number;
  size: GridSize;
  layout: GridLayout;
}

/** Odd in both directions, so a maze has a room in every corner. */
const DIMENSIONS: Readonly<Record<GridSize, { width: number; height: number }>> = {
  small: { width: 21, height: 11 },
  medium: { width: 31, height: 15 },
  large: { width: 41, height: 21 },
};

const SCATTER_DENSITY = 0.28;
/** Fewer walls than scatter, to leave room for detours round the mud. */
const MUD_WALL_DENSITY = 0.12;
const MUD_SHARE = 0.3;
/** The share of a maze's inner walls knocked through, so there is more than one route. */
const EXTRA_OPENINGS = 0.1;

/** A grid from the top-left to the bottom-right corner, always with a route between them. */
export function createGridInput({ seed, size, layout }: GridInputOptions): Grid {
  const rng = createRng(seed);
  const { width, height } = DIMENSIONS[size];
  const grid: Grid = {
    width,
    height,
    walls: new Array<boolean>(width * height).fill(layout === "maze"),
    costs: new Array<number>(width * height).fill(1),
    start: 0,
    goal: width * height - 1,
  };
  if (layout === "maze") carveMaze(grid, rng);
  else if (layout === "scatter") scatter(grid, rng, SCATTER_DENSITY);
  else {
    scatter(grid, rng, MUD_WALL_DENSITY);
    spreadMud(grid, rng);
  }
  return grid;
}

function scatter(grid: Grid, rng: Rng, density: number): void {
  const { width, height, walls, start, goal } = grid;
  for (let cell = 0; cell < walls.length; cell++) walls[cell] = rng() < density;
  walls[start] = false;
  walls[goal] = false;
  if (reaches(grid)) return;
  // Along the top, then down the right-hand side.
  walls.fill(false, 0, width);
  for (let y = 1; y < height; y++) walls[y * width + width - 1] = false;
}

/** Round patches of mud on the open cells, never on the start or goal. */
function spreadMud({ width, walls, costs, start, goal }: Grid, rng: Rng): void {
  let remaining = Math.round(costs.length * MUD_SHARE);
  while (remaining > 0) {
    const centre = Math.floor(rng() * costs.length);
    const radius = 1 + rng() * 2;
    for (let cell = 0; cell < costs.length; cell++) {
      const dx = (cell % width) - (centre % width);
      const dy = Math.floor(cell / width) - Math.floor(centre / width);
      if (Math.hypot(dx, dy) > radius) continue;
      if (walls[cell] || costs[cell] === MUD_COST || cell === start || cell === goal) continue;
      costs[cell] = MUD_COST;
      remaining--;
    }
  }
}

function reaches(grid: Grid): boolean {
  const seen = new Set([grid.start]);
  // A set's iterator also visits what is added while it runs.
  for (const cell of seen) {
    for (const next of neighbours(grid, cell)) seen.add(next);
  }
  return seen.has(grid.goal);
}

/** Depth-first carving between rooms, which sit at even x and y. Starts with every cell a wall. */
function carveMaze({ width, height, walls, start }: Grid, rng: Rng): void {
  walls[start] = false;
  const stack = [start];
  while (stack.length > 0) {
    const room = stack[stack.length - 1] as number;
    const x = room % width;
    const y = Math.floor(room / width);
    const closed: number[] = [];
    if (y > 1) closed.push(room - 2 * width);
    if (x < width - 2) closed.push(room + 2);
    if (y < height - 2) closed.push(room + 2 * width);
    if (x > 1) closed.push(room - 2);
    const unvisited = closed.filter((other) => walls[other]);
    const next = unvisited[Math.floor(rng() * unvisited.length)];
    if (next === undefined) {
      stack.pop();
      continue;
    }
    walls[(room + next) / 2] = false;
    walls[next] = false;
    stack.push(next);
  }

  for (let cell = 0; cell < walls.length; cell++) {
    // Exactly one odd coordinate: a wall between two rooms.
    const between = ((cell % width) + Math.floor(cell / width)) % 2 === 1;
    if (between && walls[cell] && rng() < EXTRA_OPENINGS) walls[cell] = false;
  }
}
