import type { PathfinderId } from "../algorithms/pathfinding/pathfinders";
import type { SortId } from "../algorithms/sorting/sorts";

export const MIN_LANES = 2;
export const MAX_LANES = 4;

/** Who races when nobody has chosen. Written out so a bigger roster doesn't change old links. */
export const DEFAULT_LINEUP: {
  sort: readonly SortId[];
  path: readonly PathfinderId[];
} = {
  sort: ["quick", "merge", "heap", "bubble"],
  path: ["bfs", "dijkstra", "astar", "greedy"],
};

/** Whether `ids` names 2 to 4 different entries of the roster. */
export function isLineup(roster: readonly { id: string }[], ids: readonly string[]): boolean {
  return (
    ids.length >= MIN_LANES &&
    ids.length <= MAX_LANES &&
    new Set(ids).size === ids.length &&
    ids.every((id) => roster.some((entry) => entry.id === id))
  );
}

/** The chosen entries in roster order, so the same set is always the same race. */
export function pickLineup<E extends { id: string }>(
  roster: readonly E[],
  ids: readonly E["id"][],
): E[] {
  if (!isLineup(roster, ids)) throw new RangeError(`Invalid lineup: ${ids.join(", ")}`);
  return roster.filter((entry) => ids.includes(entry.id));
}
