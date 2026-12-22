# Tasks: pick contestants
Status: not started

- [ ] 1. Add the lineup rules
  - edit: `src/race/lineup.ts` (new), `src/race/lineup.test.ts` (new) | read: `src/algorithms/sorting/sorts.ts:124-129`, `src/algorithms/pathfinding/pathfinders.ts:97-102`
  - contract: `MIN_LANES = 2`, `MAX_LANES = 4`; `DEFAULT_LINEUP: { sort: readonly SortId[]; path: readonly PathfinderId[] }`, ids written out
  - contract: `isLineup(roster: readonly { id: string }[], ids: readonly string[]): boolean` — false for unknown, duplicate, or bad count
  - contract: `pickLineup<E extends { id: string }>(roster: readonly E[], ids: readonly E["id"][]): E[]` — roster order; `RangeError` unless `isLineup`
  - done: `npx vitest run src/race/lineup.test.ts`
- [ ] 2. Race only the chosen algorithms
  - edit: `src/race/sort-race.ts`, `src/race/path-race.ts`, `src/race/sort-race.test.ts` | read: `src/race/path-race.ts:33-47`
  - contract: `createSortRace(options: SortInputOptions, ids: readonly SortId[] = DEFAULT_LINEUP.sort): SortRace`
  - contract: `createPathRace(options: GridInputOptions, ids: readonly PathfinderId[] = DEFAULT_LINEUP.path): PathRace`
  - test: a chosen algorithm's trace equals its trace in the full race
  - done: `npx vitest run src/race/sort-race.test.ts src/race/path-race.test.ts`
- [ ] 3. Carry the lineup in links
  - edit: `src/race/race-link.ts`, `src/race/race-link.test.ts` | read: `src/race/race-link.ts:36-78`
  - contract: `RaceLink` gains `algos: string[]`; `formatRaceLink` appends `algos` last, from `data.getAll("algos")` joined with `.`
  - contract: `parseRaceLink` — no key gives `DEFAULT_LINEUP[mode]`; empty or `!isLineup` gives `undefined`
  - test: round trip, legacy link, and rejection of empty, unknown, duplicate, single and other-mode ids
  - done: `npx vitest run src/race/race-link.test.ts`

--- session cut: race -> modes and page ---

- [ ] 4. Pass the lineup through the modes (after: 2)
  - edit: `src/modes/mode.ts`, `src/modes/sort-mode.ts`, `src/modes/path-mode.ts`, plus `src/modes/modes.test.ts` and the label line `src/main.ts:77` so it typechecks
  - contract: `load` passes `data.getAll("algos")` as ids; `Mode.label` is removed; `LoadedRace.label: string` is `"Quicksort, Heapsort racing"`
  - test: existing cases append `algos`; add a two-lane race with results for lanes 0 and 1
  - done: `npx vitest run src/modes/modes.test.ts && npm run typecheck`
- [ ] 5. Add the chips and apply links to them (after: 3, 4)
  - edit: `index.html`, `src/main.ts` | read: `index.html:30-68`, `src/main.ts:59-93`, `src/main.ts:199-214`, `src/main.ts:252-256`
  - contract: `<div class="lineup" role="group" aria-label="Algorithms">` ends each mode's fieldset; filled before `applyLink()` with `<label><input type="checkbox" name="algos" value="{id}"> {name}</label>`, checked if in `DEFAULT_LINEUP`
  - contract: `applyLink` sets `checked` only within the linked mode's fieldset
  - contract: on change and after `applyLink`, each group's first checkbox gets `setCustomValidity("Pick 2 to 4 algorithms")`, or `""` when valid
  - contract: canvas `aria-label` in the HTML becomes `Algorithms racing`; `loadRace` sets `--lanes` on the canvas from `race.results.length`
  - done: `npm run typecheck && npm run build`
- [ ] 6. Style the chips and size the phone canvas (after: 5)
  - edit: `src/style.css` | read: `src/style.css:120-156`, `src/style.css:236-290`
  - contract: `.lineup label` follows the `#mode label` pattern: input stays focusable at opacity 0, clear checked and focus states, wraps, 2.75rem tall on phones
  - contract: phone path canvas height is `calc(14rem * var(--lanes, 4))`
  - done: `npm run build`, then in a browser: 2, 3 and 4 lanes in both modes at desktop and phone width; 1 chip blocks Race; a copied link and an old link without `algos` both load

## Fresh session
- [ ] 7. Update the docs from `git diff` and `PLAN.md`
  - edit: `docs/decisions/0003-race-links.md`, `docs/architecture.md`, `docs/conventions.md`, `README.md`
  - contract: 0003 records `algos` and its missing-key exception; conventions say new algorithms start unchecked and `PANS` / colors are per lane, not per algorithm
  - done: `npm run verify`
