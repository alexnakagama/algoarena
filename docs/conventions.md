# Conventions

## Code

- Files are `kebab-case.ts`, types `PascalCase`, functions `camelCase`, constants `UPPER_SNAKE_CASE`.
- Use named exports.
- Biome owns formatting and import order.
- Indexed access may be `undefined` (`noUncheckedIndexedAccess`). Handle it, and avoid `!`.
- Throw `RangeError` for invalid arguments in core code. Don't clamp silently unless documented, as `RaceClock.seek` is.

## Adding an algorithm

1. Write a generator matching `Algorithm<Input, Event>` from `src/core/events.ts`. Sorts live in `src/algorithms/sorting/sorts.ts` and may mutate the array they are given.
2. Yield one event for each operation actually performed. Skipping one is cheating, because events decide the winner.
3. Add no events for show. Visual flourishes belong in the renderer.
4. A new event type needs an entry in `EVENT_COST`.
5. Add a sort's id to `SortId` and its entry to `SORTS`, in `src/algorithms/sorting/sorts.ts`.
6. Add a pathfinder's id to `PathfinderId` and its entry to `PATHFINDERS`, in `src/algorithms/pathfinding/pathfinders.ts`.

The roster gives the algorithm its chip, and lanes and ranking follow from the chosen ones. It starts unchecked: leave `DEFAULT_LINEUP` in `src/race/lineup.ts` alone, because links without `algos` depend on it. Don't put a `.` in an id, since links join ids with it.

`PANS` in `src/audio/race-audio.ts` and the colors in `src/render/theme.ts` belong to lane positions, not algorithms, so a new algorithm needs neither. Raising `MAX_LANES` needs one more of each, or the new lane is silent and repeats the first lane's color.

## Tests

- Tests sit next to the code as `*.test.ts` and run in Node, without a DOM.
- Pass elapsed time in explicitly. Don't use real timers.
- Test sorts by applying their events to a copy of the input and checking the result is sorted, including empty, single-item, duplicate and already sorted input.
- Test pathfinders on solvable and unsolvable grids. Check that BFS finds the fewest steps, and that Dijkstra and A\* find the cheapest route.
