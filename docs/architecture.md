# Architecture

```
seed → input → algorithm (generator) → recorded trace ┐
                                                      ├→ renderer (canvas)
                              race clock (ticks) ─────┴→ audio (Web Audio)
```

1. A seed produces one input: an array or a grid.
2. Each algorithm gets its own copy and yields an event per operation.
3. The whole run is recorded as a trace before playback starts.
4. One clock, measured in ticks, drives every lane.
5. Renderer and audio show the events up to the clock's position.

Slow motion changes the clock's rate. A replay seeks backwards and plays again.

## What exists

| File                              | Role                                                             |
| --------------------------------- | ---------------------------------------------------------------- |
| `src/main.ts`                     | Entry point. Wires the controls and runs the frame loop          |
| `src/core/events.ts`              | Event types, the `Algorithm` type and `EVENT_COST`               |
| `src/core/rng.ts`                 | `createRng(seed)`                                                |
| `src/core/clock.ts`               | `RaceClock`: play, pause, rate, seek, replay                     |
| `src/core/trace.ts`               | Records a generator, totals its cost and maps ticks to events    |
| `src/algorithms/sorting/sorts.ts` | Quick, merge, heap and bubble sort, listed in `SORTS`            |
| `src/race/input.ts`               | Seeded input in four shapes                                      |
| `src/race/sort-race.ts`           | Records every lane and ranks them by cost                        |
| `src/race/sort-playback.ts`       | Rebuilds one lane's array at any tick                            |
| `src/race/race-controller.ts`     | Drives the lanes from one clock, including instant replay        |
| `src/render/sort-lanes.ts`        | Draws the lanes on a canvas                                      |
| `src/audio/sort-audio.ts`         | Turns events into notes: pitch from bar height, one pan per lane |

`RaceClock` never reads real time. The caller passes elapsed milliseconds to `advance()`, from `requestAnimationFrame` in `main.ts`, which caps a frame at 100 ms so a hidden tab doesn't jump the race.

Seeking backwards resets a lane to the input and reapplies its events. A race is only a few thousand events, so there are no snapshots.

## Planned, not built

- `src/algorithms/pathfinding/`: BFS, Dijkstra, A*, greedy best-first
