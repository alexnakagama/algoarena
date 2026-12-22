import type { Algorithm, PathEvent } from "../../core/events";
import { type Grid, manhattan, neighbours } from "../../core/grid";

export type PathfinderId = "bfs" | "dijkstra" | "astar" | "greedy";

/**
 * A `visit` is a cell taken off the frontier, the goal included, and the search stops there.
 * Then `path` events run from start to goal. There are none if there is no route.
 * Frontier work is free.
 */
type Pathfinder = Algorithm<Grid, PathEvent>;

function* route(parents: ReadonlyMap<number, number>, grid: Grid): Generator<PathEvent, void> {
  const cells = [grid.goal];
  let cell = parents.get(grid.goal);
  while (cell !== undefined) {
    cells.push(cell);
    cell = parents.get(cell);
  }
  for (const step of cells.reverse()) yield { type: "path", cell: step };
}

const breadthFirst: Pathfinder = function* (grid) {
  const parents = new Map<number, number>();
  const queue = [grid.start];
  const found = new Set(queue);
  // An array's iterator also visits what is pushed while it runs.
  for (const cell of queue) {
    yield { type: "visit", cell };
    if (cell === grid.goal) {
      yield* route(parents, grid);
      return;
    }
    for (const next of neighbours(grid, cell)) {
      if (found.has(next)) continue;
      found.add(next);
      parents.set(next, cell);
      queue.push(next);
    }
  }
};

interface Candidate {
  cell: number;
  /** Steps from the start. */
  steps: number;
  /** Lowest goes first, then lowest `tie`, then whichever was added first. */
  priority: number;
  tie: number;
}

type Rank = (steps: number, toGoal: number) => Pick<Candidate, "priority" | "tie">;

function bestFirst(rank: Rank): Pathfinder {
  return function* (grid) {
    const candidate = (cell: number, steps: number): Candidate => ({
      cell,
      steps,
      ...rank(steps, manhattan(grid, cell, grid.goal)),
    });
    const parents = new Map<number, number>();
    const visited = new Set<number>();
    // In insertion order.
    const frontier = [candidate(grid.start, 0)];

    while (frontier.length > 0) {
      const best = frontier.reduce((a, b) =>
        b.priority < a.priority || (b.priority === a.priority && b.tie < a.tie) ? b : a,
      );
      frontier.splice(frontier.indexOf(best), 1);
      const { cell, steps } = best;
      visited.add(cell);
      yield { type: "visit", cell };
      if (cell === grid.goal) {
        yield* route(parents, grid);
        return;
      }
      for (const next of neighbours(grid, cell)) {
        if (visited.has(next)) continue;
        const waiting = frontier.findIndex((other) => other.cell === next);
        const known = frontier[waiting];
        if (known) {
          if (known.steps <= steps + 1) continue;
          frontier.splice(waiting, 1);
        }
        parents.set(next, cell);
        frontier.push(candidate(next, steps + 1));
      }
    }
  };
}

const dijkstra = bestFirst((steps) => ({ priority: steps, tie: 0 }));
const aStar = bestFirst((steps, toGoal) => ({ priority: steps + toGoal, tie: toGoal }));
const greedy = bestFirst((_steps, toGoal) => ({ priority: toGoal, tie: 0 }));

export const PATHFINDERS: readonly { id: PathfinderId; name: string; run: Pathfinder }[] = [
  { id: "bfs", name: "Breadth-first", run: breadthFirst },
  { id: "dijkstra", name: "Dijkstra", run: dijkstra },
  { id: "astar", name: "A*", run: aStar },
  { id: "greedy", name: "Greedy best-first", run: greedy },
];
