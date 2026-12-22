# Architecture

```
seed → input → algorithm (generator) → recorded trace ┐
                                                      ├→ renderer (canvas)
                              race clock (ticks) ─────┴→ audio (Web Audio)
```

1. A seed produces one input: an array or a grid.
2. Each chosen algorithm, 2 to 4 of the mode's, gets its own copy and yields an event per operation.
3. The whole run is recorded as a trace before playback starts.
4. One clock, measured in ticks, drives every lane.
5. Renderer and audio show the events up to the clock's position.

Slow motion changes the clock's rate. A replay seeks backwards and plays again.

## What exists

| File                                        | Role                                                                                        |
| ------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `src/main.ts`                               | Entry point. Wires the controls, builds the algorithm chips and runs the frame loop         |
| `src/modes/`                                | `Mode` and `LoadedRace`, with one implementation each for sorting and pathfinding           |
| `src/core/events.ts`                        | Event types, the `Algorithm` type and `EVENT_COST`                                          |
| `src/core/rng.ts`                           | `createRng(seed)`                                                                           |
| `src/core/clock.ts`                         | `RaceClock`: play, pause, rate, seek, replay                                                |
| `src/core/trace.ts`                         | Records a generator, totals its cost and maps ticks to events                               |
| `src/core/grid.ts`                          | The `Grid` type, `neighbours` and `manhattan`                                               |
| `src/algorithms/sorting/sorts.ts`           | Quick, merge, heap and bubble sort, listed in `SORTS`                                       |
| `src/algorithms/pathfinding/pathfinders.ts` | BFS, Dijkstra, A\* and greedy best-first, listed in `PATHFINDERS`                           |
| `src/race/input.ts`                         | Seeded input in four shapes                                                                 |
| `src/race/grid-input.ts`                    | Seeded solvable grids: scattered walls or a maze, in three sizes                            |
| `src/race/lineup.ts`                        | Which algorithms may race together, and the default lineup                                  |
| `src/race/sort-race.ts`                     | Records the chosen sorting lanes and creates their controller                               |
| `src/race/path-race.ts`                     | Records the chosen pathfinding lanes and creates their controller                           |
| `src/race/race-link.ts`                     | Turns a race's settings into a URL query and back                                           |
| `src/race/ranking.ts`                       | Ranks lanes by cost                                                                         |
| `src/race/sort-playback.ts`                 | Rebuilds one lane's array at any tick                                                       |
| `src/race/path-playback.ts`                 | Rebuilds one lane's search at any tick                                                      |
| `src/race/race-controller.ts`               | Drives either mode's lanes from one clock, including instant replay                         |
| `src/render/theme.ts`                       | Canvas colors, one per lane position, and the spacing both renderers share                  |
| `src/render/lane-frame.ts`                  | Draws a lane's panel and header: name, place badge and ticks                                |
| `src/render/sort-lanes.ts`                  | Draws the sorting lanes on a canvas                                                         |
| `src/render/path-lanes.ts`                  | Draws the grid lanes on a canvas, two to a row, or one below 480px wide                     |
| `src/audio/race-audio.ts`                   | Turns events into notes, one pan per lane. Pitch follows bar height or nearness to the goal |

`RaceClock` never reads real time. The caller passes elapsed milliseconds to `advance()`, from `requestAnimationFrame` in `main.ts`, which caps a frame at 100 ms so a hidden tab doesn't jump the race.

Seeking backwards resets a lane to the input and reapplies its events. A race is only a few thousand events, so there are no snapshots.
