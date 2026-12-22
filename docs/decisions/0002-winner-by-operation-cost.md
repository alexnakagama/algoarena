# 0002: Lowest operation cost wins

**Status:** accepted, 2026-12-22

## Context

Elapsed time varies with the machine, the JIT and background load, and small inputs finish too quickly to measure fairly.

## Decision

Each operation costs one tick, and the lowest total wins. `path` events are free because they only announce the route after the search has ended. Costs live in `EVENT_COST` in `src/core/events.ts`.

Pathfinding results also show path length, so a quick search that returns a poor route is visible.

## Consequences

- The same seed always gives the same result.
- Results don't claim real-world speed. Cache behaviour and allocation are ignored.
- A swap costs the same as a single write, which favours swap-based sorts over merge sort. Revisit this if results look unfair.
