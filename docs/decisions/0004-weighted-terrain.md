# 0004: Mud costs more to cross, but doesn't change scoring

**Status:** accepted, 2026-12-22

## Context

With every cell costing the same to enter, Dijkstra and A\* find routes of the same length as BFS. Weighted cells show what they are for.

## Decision

`Grid.costs` holds the cost to enter each cell: 1, or `MUD_COST` (5) for mud. The start cell is never entered, so a route's cost leaves it out.

- Dijkstra and A\* order their search by cost so far, and greedy by distance to the goal alone. BFS ignores costs.
- The A\* heuristic stays Manhattan distance. The cheapest cell costs 1, so it never overestimates.
- A visit still costs one tick wherever it is, and the fewest ticks still win (ADR 0002). Route cost is shown in the results, only for the mud layout, and is not scored.
- Mud is a third `GridLayout`, not a separate setting, so links need no new key.
- A mud grid has 12% walls, then round patches until 30% of all cells are mud. The 28% walls of `scatter` left too few detours.

## Consequences

- Greedy still usually wins despite a poor route. Scoring route cost would be a new decision.
- Old `scatter` and `maze` links show the same race, because those layouts make the same `rng()` calls in the same order. A snapshot test in `src/race/path-race.test.ts` pins it.
- Mud has to stay readable under the visited tint and the route. On mud both are drawn at 0.75 of their usual strength over opaque mud. The plan lowered only the route, but the tint at full strength hid the mud.

Prototype averages over 300 seeds on the medium grid, from before implementation:

|            | BFS | Dijkstra | A\* | Greedy |
| ---------- | --- | -------- | --- | ------ |
| Visits     | 410 | 389      | 193 | 48     |
| Route cost | 96  | 55       | 55  | 98     |
