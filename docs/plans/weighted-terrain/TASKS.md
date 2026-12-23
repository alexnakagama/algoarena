# Tasks: weighted terrain
Status: not started

- [ ] 1. Pin today's scatter and maze races, before changing any source
  - edit: `src/race/path-race.test.ts` | read: `src/race/path-race.test.ts:1-38`
  - contract: inline snapshot of `walls` (as a 0/1 string) and each lane's `[id, trace.cost, steps]`, for seeds 1 and 7 in both layouts; never update it in later tasks
  - done: `npx vitest run src/race/path-race.test.ts`
- [ ] 2. Add costs to the grid
  - edit: `src/core/grid.ts`, `src/race/grid-input.ts`, `src/algorithms/pathfinding/pathfinders.test.ts` | read: `src/race/grid-input.ts:24-38`, `src/algorithms/pathfinding/pathfinders.test.ts:21-28`
  - contract: `Grid.costs: number[]`, filled with 1; add it to the `unsolvable` literal
  - done: `npm run typecheck`
- [ ] 3. Search by cost
  - edit: `src/algorithms/pathfinding/pathfinders.ts`, `src/algorithms/pathfinding/pathfinders.test.ts` | read: `src/algorithms/pathfinding/pathfinders.ts:48-107`
  - contract: `Candidate.steps` → `spent`; entering `next` adds `grid.costs[next]`; `Rank = (spent: number, toGoal: number) => …`
  - test: hand-built grid with mud on the direct route: Dijkstra and A* detour at the cheapest cost, BFS goes straight through
  - done: `npx vitest run src/algorithms/pathfinding src/race/path-race.test.ts`
- [ ] 4. Generate the mud layout
  - edit: `src/race/grid-input.ts`, `src/race/race-link.ts`, `src/race/grid-input.test.ts` | read: `src/race/grid-input.ts:20-58`, `src/race/race-link.ts:26-27`
  - contract: `GridLayout` gains `"mud"`; `LAYOUTS` gains `mud: true`; `scatter(grid, rng, density)`; `spreadMud(grid, rng)` runs after walls, for mud only
  - contract: patch center is random, radius `1 + rng() * 2`; stop at 30% of all cells; start and goal stay 1
  - test: add `mud` to `layouts`; costs are only 1 or 5; other layouts are all 1
  - done: `npx vitest run src/race && npm run typecheck`
- [ ] 5. Record route cost per lane
  - edit: `src/race/path-race.ts`, `src/race/path-race.test.ts` | read: `src/race/path-race.ts:13-51`
  - contract: `PathLane.routeCost: number | undefined`, the sum of `costs` over path cells after the start; `copy` also clones `costs`
  - test: over 25 mud seeds, Dijkstra and A* route costs are equal and never above BFS or greedy, and BFS is dearer in at least one; lanes don't share `costs`
  - done: `npx vitest run src/race/path-race.test.ts`

--- session cut: core/race -> UI ---

- [ ] 6. Offer mud in the form and show route cost
  - edit: `index.html`, `src/modes/path-mode.ts`, `src/modes/modes.test.ts` | read: `src/modes/path-mode.ts:8-34`, `src/modes/modes.test.ts:1-40`
  - contract: `<option value="mud">Mud (5× cost)</option>`, last; detail is `"44 steps, route cost 60"` for mud, `"44 steps"` otherwise, `"no route"` unchanged
  - done: `npx vitest run src/modes`
- [ ] 7. Cover mud links
  - edit: `src/race/race-link.test.ts` | read: `src/race/race-link.test.ts:1-60`
  - contract: a mud race round-trips; existing cases stay untouched
  - done: `npx vitest run src/race/race-link.test.ts`
- [ ] 8. Draw mud
  - edit: `src/render/path-lanes.ts`, `src/render/theme.ts` | read: `src/render/path-lanes.ts:64-107`
  - contract: `THEME.mud` (brown, start from `#5a3f28`); mud cells are painted opaque first, then the visited tint or a route at 0.75 alpha on top; start, goal and active are unchanged
  - done: `npm run typecheck`, then in `npm run dev` check a four-lane mud race mid-race and finished, wide and below 480px
- [ ] 9. Run the full check (after: 1-8)
  - done: `npm run verify`

## Fresh session
- [ ] 10. Write `docs/decisions/0004-weighted-terrain.md` from `git diff` + `PLAN.md`, and update docs
  - edit: `README.md`, `docs/architecture.md`, `docs/conventions.md` | read: `README.md:5-14`, `docs/architecture.md:20-45`
  - contract: conventions say BFS finds the fewest steps, while Dijkstra and A* find the cheapest route
  - done: records shipped behavior and deviations from `PLAN.md`
