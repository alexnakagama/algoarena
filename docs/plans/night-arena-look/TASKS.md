# Tasks: Night arena look

Status: not started

- [ ] 1. Add live ticks and finishing place to every lane view
  - edit: `src/race/race-controller.ts`, `src/race/race-controller.test.ts` | read: `src/race/race-controller.ts:12-20,100-110`
  - contract: `LaneView<F> = F & { id: string; name: string; ticks: number; place: number | undefined }`; `ticks = Math.floor(Math.min(position, cost))`; `place` = 1 + lanes with lower cost, only once `position >= cost`
  - test: ties share a place; rewinding by replay clears later places
  - done: `npx vitest run src/race/race-controller.test.ts`
- [ ] 2. Replace `visited` with visit order
  - edit: `src/race/path-playback.ts`, `src/race/path-race.test.ts`, `src/render/path-lanes.ts` | read: `src/race/path-race.test.ts:33-55`, `src/render/path-lanes.ts:75-93`
  - contract: `PathFrame.visitOrder: readonly number[]` — 0 is unvisited, first visit is 1; backwards seek resets
  - done: `npx vitest run src/race/path-race.test.ts && npm run typecheck`
- [ ] 3. Give results structured fields
  - edit: `src/modes/mode.ts`, `src/modes/sort-mode.ts`, `src/modes/path-mode.ts`; also `src/modes/modes.test.ts` (new), `src/main.ts:115-123` (keep it compiling with a plain text line)
  - contract: `Result { place: number; lane: number; name: string; ticks: number; gap: number; detail?: string }` — `lane` indexes `race.lanes`, `gap` is ticks behind the winner, `detail` is path's `"N steps"` or `"no route"`
  - done: `npx vitest run src/modes/modes.test.ts && npm run typecheck`

--- session cut: race data -> canvas ---

- [ ] 4. Add the shared theme and lane panel
  - edit: `src/render/theme.ts` (new), `src/render/lane-frame.ts` (new) | read: `src/render/sort-lanes.ts:35-51`
  - contract: `laneColor(index: number): string` — cyan `#4cc9f0`, violet `#a78bfa`, green `#4ade80`, pink `#f472b6`, wraps around
  - contract: `THEME = { panel, label, muted, open, wall, compare, write, route, start, goal }`; `LABEL_HEIGHT`, `PADDING`, `LANE_GAP` move here
  - contract: `drawLaneFrame(ctx, box: { left; top; width; height }, lane: { name; ticks; place }, color: string): void` — rounded panel, colored name, right-aligned `N ticks`, place badge (`1st`…`4th`) once placed
  - done: `npm run typecheck`
- [ ] 5. Restyle the sorting lanes
  - edit: `src/render/sort-lanes.ts` | read: `src/render/lane-frame.ts`, `src/render/theme.ts`
  - contract: `drawSortLanes` signature unchanged; bars in lane color, alpha 0.35–1 by value, full alpha when finished; active bars glow
  - done: `npm run typecheck`
- [ ] 6. Restyle the pathfinding lanes
  - edit: `src/render/path-lanes.ts`, `src/render/path-lanes.test.ts` (new) | read: `src/render/lane-frame.ts`, `src/render/theme.ts`
  - contract: `pathColumns(width: number): 1 | 2` — 1 below 480; replaces `COLUMNS`
  - contract: visited cells in lane color, alpha by `visitOrder / open cell count` (fixed divisor, so shades don't flicker); active cell glows
  - done: `npx vitest run src/render/path-lanes.test.ts && npm run typecheck`

--- session cut: canvas -> page ---

- [ ] 7. Restructure the markup: tabs and playback bar
  - edit: `index.html`, `src/main.ts` | read: `src/main.ts:20-89,151-188`
  - contract: `#mode` becomes `<fieldset id="mode">` with radios `name="mode"` values `sort` (checked) and `path`; `selectedMode()` and `applyLink()` use the checked radio; `change` behavior unchanged
  - contract: order is header, `#setup`, `#track`, `#controls`, `#ranking`; Race gets `class="primary"`; `loadRace()` sets `canvas.dataset.mode` to `sort` or `path`
  - contract: `style.css`'s `fieldset:not([hidden])` rule must not flatten `#mode`
  - done: `npm run typecheck && npm run build`
- [ ] 8. Build the podium and the full stylesheet (after: 3, 7)
  - edit: `src/main.ts`, `src/style.css` | read: `src/main.ts:115-123`, `index.html`
  - contract: `showRanking()` makes each `li` with place, name, `N ticks`, `+gap` (`Winner` for place 1), `detail`, and a bar sized by CSS vars `--lane` and `--share` (ticks / slowest ticks); `li.winner` for every place 1; text via `textContent`
  - contract: CSS variables for colors, condensed system title font, visible `:focus-visible`, disabled states, 44px touch targets on phones; hover/transition effects off under `prefers-reduced-motion`
  - contract: below 32rem controls stack, and `canvas[data-mode="path"]` is tall enough for four stacked grids (about 56rem)
  - manual: `npm run dev`; both modes at 1280px and 375px wide; keyboard-only tabs, Space pause, replay, a shared path link, a tie (BFS and Dijkstra)
  - done: `npx biome check index.html src && npm run build`

## Fresh session

- [ ] 9. Update `docs/architecture.md:42-66`: add `theme.ts` and `lane-frame.ts`, correct the `path-lanes.ts` "2×2" row; add to `docs/conventions.md` step 5 that a fifth lane needs a color in `theme.ts`
  - done: `npm run verify`
