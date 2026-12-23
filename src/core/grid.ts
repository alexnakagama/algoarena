export const MUD_COST = 5;

/** A walled grid. Cells are flat indices: `y * width + x`. */
export interface Grid {
  width: number;
  height: number;
  walls: boolean[];
  /** The cost to enter each cell. */
  costs: number[];
  start: number;
  goal: number;
}

/** The open cells one step from `cell`, always in the order up, right, down, left. */
export function neighbours({ width, height, walls }: Grid, cell: number): number[] {
  const x = cell % width;
  const y = Math.floor(cell / width);
  const found: number[] = [];
  if (y > 0) found.push(cell - width);
  if (x < width - 1) found.push(cell + 1);
  if (y < height - 1) found.push(cell + width);
  if (x > 0) found.push(cell - 1);
  return found.filter((next) => !walls[next]);
}

/** Steps between two cells if there were no walls. */
export function manhattan({ width }: Grid, a: number, b: number): number {
  return (
    Math.abs((a % width) - (b % width)) + Math.abs(Math.floor(a / width) - Math.floor(b / width))
  );
}
