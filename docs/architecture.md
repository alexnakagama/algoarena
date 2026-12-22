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

| File                 | Role                                                          |
| -------------------- | ------------------------------------------------------------- |
| `src/main.ts`        | Entry point, loaded by `index.html`. Shows a placeholder page |
| `src/core/events.ts` | Event types, the `Algorithm` type and `EVENT_COST`            |
| `src/core/rng.ts`    | `createRng(seed)`                                             |
| `src/core/clock.ts`  | `RaceClock`: play, pause, rate, seek, replay                  |

`RaceClock` never reads real time. The caller passes elapsed milliseconds to `advance()`, normally from `requestAnimationFrame`.

## Planned, not built

Names are provisional.

- `src/core/trace.ts`: record a generator and total its cost
- `src/algorithms/sorting/`: quick, merge, heap, bubble
- `src/algorithms/pathfinding/`: BFS, Dijkstra, A*, greedy best-first
- `src/render/`: canvas lanes
- `src/audio/`: events to sound

Open question: seeking backwards in a sort needs the array as it was at that tick. Replaying from the start is simplest. Add snapshots only if that proves slow.
