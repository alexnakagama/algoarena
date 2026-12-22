# 0002: Lowest operation cost wins

**Status:** accepted, 2026-12-22

## Context

Elapsed time varies with the machine, the JIT and background load, and small inputs finish too quickly to measure fairly.

## Decision

A swap costs two ticks because it changes two slots. A compare, write or visit costs one. The lowest total wins. `path` events are free because they only announce the route after the search has ended. Costs live in `EVENT_COST` in `src/core/events.ts`.

Pathfinding results also show path length, so a quick search that returns a poor route is visible.

## Consequences

- The same seed always gives the same result.
- Results don't claim real-world speed. Cache behaviour and allocation are ignored.
- A swap counts the same as two writes. At one tick, quicksort won about 90% of random 64-item races. At two, merge sort wins about 80% of them.
- Only operations on the raced array are events, so merge sort's copies into its buffer are free. Revisit this if results look unfair.
