# Tasks: pathfinding race
Status: not started

- [ ] 1. Add the grid type and seeded generator
  - edit: `src/core/grid.ts` (new), `src/race/grid-input.ts` (new), `src/race/grid-input.test.ts` (new) | read: `src/race/input.ts:1-51`, `src/core/rng.ts:1-14`
  - contract: `Grid { width; height; walls: boolean[]; start; goal }`, `neighbours(grid, cell): number[]`, `manhattan(grid, a, b): number`
  - contract: `createGridInput({ seed, size: "small" | "medium" | "large", layout: "scatter" | "maze" }): Grid`. Scatter has about 28% walls and clears an L-shaped corridor if the goal is cut off.
  - done: `npx vitest run src/race/grid-input.test.ts` (same seed gives same grid; 200 seeds per layout are solvable)
- [ ] 2. Add the four pathfinders
  - edit: `src/algorithms/pathfinding/pathfinders.ts` (new), `src/algorithms/pathfinding/pathfinders.test.ts` (new) | read: `src/core/events.ts:7-15`, `src/algorithms/sorting/sorts.ts:122-129`
  - contract: `PathfinderId = "bfs" | "dijkstra" | "astar" | "greedy"`; `PATHFINDERS: readonly { id; name; run: Algorithm<Grid, PathEvent> }[]`
  - contract: `path` events run from start to goal, both included; none if there is no route
  - done: `npx vitest run src/algorithms/pathfinding` (shortest routes for BFS, Dijkstra and A*; valid route for greedy; unsolvable grid; no cell visited twice)
- [ ] 3. Make ranking and the controller generic, with no change to sorting
  - edit: `src/race/ranking.ts` (new), `src/race/race-controller.ts`, `src/race/sort-race.ts`; callers: `src/race/race-controller.test.ts`, `src/main.ts:51`, `src/render/sort-lanes.ts:29,72`
  - contract: `rankByCost(lanes): Placing<Id>[]`; `Playback<F> { seek(tick): F }`; `LaneView<F> = F & { id: string; name: string }`
  - contract: `new RaceController<F>({ lanes: { id, name, cost, playback }[], duration, ticksPerSecond })`; `createSortController(race): RaceController<SortFrame>`, with `SORT_TICKS_PER_SECOND = 150`, in `sort-race.ts`
  - done: `npx vitest run src/race && npm run typecheck`
- [ ] 4. Add the path race and its playback
  - edit: `src/race/path-race.ts` (new), `src/race/path-playback.ts` (new), `src/race/path-race.test.ts` (new) | read: `src/race/sort-race.ts:27-40`, `src/race/sort-playback.ts:14-59`
  - contract: `createPathRace(options): PathRace`, where each lane also has `steps: number | undefined` and its own copy of the grid; `createPathController(race): RaceController<PathFrame>`
  - contract: `PathFrame { grid; visited: readonly boolean[]; path: readonly number[]; active: number | undefined; newEvents; finished }`. Seeking backwards resets it.
  - done: `npx vitest run src/race/path-race.test.ts` (BFS and Dijkstra share a place; replay and backwards seek work)

--- session cut: race -> render, audio, UI ---

- [ ] 5. Draw the grid lanes
  - edit: `src/render/path-lanes.ts` (new) | read: `src/render/sort-lanes.ts:1-60`
  - contract: `drawPathLanes(ctx, size, lanes: readonly LaneView<PathFrame>[]): void`: 2×2, square cells, distinct walls, visited, active, route, start and goal
  - done: `npm run typecheck`
- [ ] 6. Let the audio play either kind of race
  - edit: `src/audio/sort-audio.ts` → `src/audio/race-audio.ts`, `src/audio/race-audio.test.ts` (new), `src/main.ts:1,38,95`
  - contract: `createRaceAudio(): RaceAudio` with `play(laneIndex, pitches: readonly number[])`, pitches from 0 to 1; pure helpers `sortPitches(events, values)` and `pathPitches(events, grid)`, higher when nearer the goal
  - done: `npx vitest run src/audio && npm run typecheck`
- [ ] 7. Put each mode behind one interface
  - edit: `src/modes/mode.ts` (new), `src/modes/sort-mode.ts` (new), `src/modes/path-mode.ts` (new) | read: `src/main.ts:44-108`
  - contract: `Mode { label: string; load(data: FormData): LoadedRace }`; `LoadedRace { controller; frame(elapsedMs, ctx, size, audio?): void; results: { place: number; text: string }[] }`
  - done: `npm run typecheck`
- [ ] 8. Add the switch and wire it up
  - edit: `index.html:16-29,50`, `src/main.ts`, `src/style.css`
  - contract: a `mode` select plus one fieldset per mode. The inactive one is `hidden` and `disabled`, so its fields stay out of `FormData`. Switching loads a new paused race, keeps the seed, and updates the canvas label.
  - done: `npm run verify`, then race, replay, skip, mute and switch both modes in the browser

## Fresh session

- [ ] 9. Update `docs/architecture.md`, `docs/conventions.md:17` and the status line in `CLAUDE.md`
  - done: `grep -rn "sort-audio\|Pathfinding is not built" docs CLAUDE.md --exclude-dir=archive` finds nothing
