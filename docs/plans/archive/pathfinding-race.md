Status: done 2026-12-22

# Pathfinding race

**Goal:** race BFS, Dijkstra, A* and greedy best-first on the same seeded grid, with the existing sound, speed, replay and ranking, behind a Sorting / Pathfinding switch.
**ADRs:** `docs/decisions/0001-record-then-replay.md`, `docs/decisions/0002-winner-by-operation-cost.md` (both settled)

## Decisions

- A `visit` is a cell taken off the frontier, goal included. The search stops when the goal is taken. All four follow this rule, so costs are comparable.
- Four-way movement, walls only, every step costs 1. Neighbour order is fixed: up, right, down, left.
- Dijkstra, A* and greedy share one best-first generator and differ only in priority. A* breaks ties by the lower distance to the goal; anything still tied goes in insertion order.
- Frontier work is free, like merge sort's buffer in ADR 0002. A linear scan is enough for 861 cells, so there is no heap.
- Generated grids always have a route. Only tests use unsolvable ones.
- `RaceController` becomes generic, so both modes share clock, replay and skip logic.
- Results read "A*: 84 ticks, 60 steps". Route and length stay hidden until that lane finishes.

## Assumptions (accepted)

- ⚠ With no weights, BFS and Dijkstra visit the same cells in the same order, so they **always tie exactly** and their lanes look identical. The plan keeps both; weighted terrain is the real fix.
- ⚠ Greedy or A* will usually win. Greedy's longer routes show only in the step count.
- Two layouts: Scattered walls and Maze with some extra openings. Sizes: 21×11, 31×15 (default), 41×21.
- Start is the top-left corner and goal the bottom-right. Lanes are drawn 2×2, because four full-width rows would be too short for a grid.
- Pathfinding runs at 60 ticks per second, not 150, or a direct search would end in under half a second.

## Touches

- New: `src/core/grid.ts`, `src/algorithms/pathfinding/`, `src/race/{grid-input,ranking,path-race,path-playback}.ts`, `src/render/path-lanes.ts`, `src/modes/`
- Modify: `src/race/{race-controller,sort-race}.ts`, `src/render/sort-lanes.ts`, `src/main.ts`, `index.html`, `src/style.css`
- Rename: `src/audio/sort-audio.ts` to `src/audio/race-audio.ts`

## Risks

- Tasks 3 and 6 to 8 change working sorting code, and rendering and `main.ts` have no tests. Check sorting in the browser too.
