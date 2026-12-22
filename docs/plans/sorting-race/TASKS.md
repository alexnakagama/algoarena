# Tasks: sorting race
Status: not started

- [ ] 1. Record traces
  - edit: `src/core/trace.ts`, `src/core/trace.test.ts` (new) | read: `src/core/events.ts`
  - contract: `recordTrace<E extends RaceEvent>(events: Iterable<E>, maxEvents?: number): Trace<E>`, which throws past the limit
  - contract: `Trace<E> = { events: E[]; endTicks: number[]; cost: number }`, `eventCountAt(trace, tick): number`
  - done: `npx vitest run src/core/trace.test.ts`
- [ ] 2. Write the four sorts
  - edit: `src/algorithms/sorting/sorts.ts`, `src/algorithms/sorting/sorts.test.ts` (new) | read: `docs/conventions.md`
  - contract: `SORTS: readonly { id: SortId; name: string; run: Algorithm<number[], SortEvent> }[]`, one event per real operation
  - done: `npx vitest run src/algorithms/sorting` (empty, single, duplicate, sorted and reversed input)
- [ ] 3. Generate input and build a race
  - edit: `src/race/input.ts`, `src/race/sort-race.ts`, `src/race/sort-race.test.ts` (new) | read: `src/core/rng.ts`
  - contract: `createSortInput({ seed, size, shape }): number[]`
  - contract: `createSortRace({ seed, size, shape }): { input; lanes; duration; ranking }`, where ties share a place
  - done: `npx vitest run src/race/sort-race.test.ts` (same seed gives same race, input never mutated)
- [ ] 4. Rebuild a lane at any tick
  - edit: `src/race/sort-playback.ts`, `src/race/sort-playback.test.ts` (new)
  - contract: `SortPlayback.seek(tick): { values; active; newEvents; finished }`, with `newEvents` empty when seeking backwards
  - done: `npx vitest run src/race/sort-playback.test.ts` (forward then back matches a fresh seek)
- [ ] 5. Control playback and instant replay
  - edit: `src/race/race-controller.ts`, `src/race/race-controller.test.ts` (new) | read: `src/core/clock.ts`
  - contract: `RaceController` with `play`, `pause`, `restart`, `setRate`, `instantReplay`, `skipToEnd`, `advance(ms)`
  - done: `npx vitest run src/race/race-controller.test.ts` (replay starts at the right tick, speed is restored)

--- session cut: logic -> browser ---

- [ ] 6. Draw the lanes
  - edit: `src/render/sort-lanes.ts` (new)
  - contract: `drawSortLanes(ctx, size, lanes): void`, sharp on high-DPI screens, with compares and writes in distinct colors
  - done: `npm run typecheck`
- [ ] 7. Add sound
  - edit: `src/audio/sort-audio.ts` (new)
  - contract: `createSortAudio(): { resume; play(laneIndex, events, values); setMuted }`, created on the first click because browsers block it earlier
  - done: `npm run typecheck`
- [ ] 8. Wire up the page
  - edit: `src/main.ts`, `src/style.css` (new), `index.html`
  - contract: controls for race, pause, speed (0.1x to 4x), replay, skip, mute, seed, size and shape; space toggles pause
  - done: `npm run verify`, then a full race in a real browser: slow motion, replay, mute, narrow window
- [ ] 9. Update `docs/architecture.md`, `docs/conventions.md` and the status line in `CLAUDE.md` to match what was built
  - done: no `TODO(verify)` left in `docs/conventions.md`
