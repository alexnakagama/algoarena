Status: done 2026-12-22

# Weighted terrain

**Goal:** a `mud` grid layout where some cells cost 5 to enter, so Dijkstra and A\* take cheaper routes than BFS and greedy. Results show route cost.
**ADR:** builds on `docs/decisions/0002-winner-by-operation-cost.md` and `0003-race-links.md`

## Decisions

- `Grid.costs: number[]`, the cost to enter each cell, 1 or `MUD_COST = 5`. The start cell is never entered, so it isn't counted.
- Every visit still costs 1 tick and the fewest ticks still win (ADR 0002). Route cost is shown, not scored.
- Mud is a third `GridLayout`, not a separate setting, so links need no new key and old links parse as before.
- `scatter` and `maze` must make the same `rng()` calls in the same order as now. This keeps old links showing the same race.
- `bestFirst` tracks cost so far instead of steps. With every cost at 1 it behaves exactly as today. BFS ignores costs.
- Mud layout: 12% walls, then round patches until 30% of cells are mud. Existing scatter walls (28%) leave too few detours.
- Manhattan distance stays the A\* heuristic. The cheapest cell costs 1, so it never overestimates.

## Measured

Prototype averages over 300 seeds, medium grid, with the settings above:

|            | BFS | Dijkstra | A\* | Greedy |
| ---------- | --- | -------- | --- | ------ |
| Visits     | 410 | 389      | 193 | 48     |
| Route cost | 96  | 55       | 55  | 98     |

BFS and Dijkstra tie on visits in 19 of 300 seeds, and on route cost in 5. Test over many seeds, not one.

## Assumptions

- ⚠ Greedy still usually wins on ticks despite its poor route. That follows ADR 0002; scoring route cost would be a separate decision.
- Scatter and maze results keep showing only steps, since cost equals steps there.

## Touches

- `src/core/grid.ts`, `src/race/{grid-input,path-race,race-link}.ts`, `src/algorithms/pathfinding/pathfinders.ts`, `src/modes/path-mode.ts`, `src/render/{path-lanes,theme}.ts`, `index.html` (modify), plus their tests

## Risks

- Mud must stay readable under a lane's visited tint and the yellow route, in all four lane colors. Check by eye.
