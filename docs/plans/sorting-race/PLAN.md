# Sorting race

**Goal:** quick, merge, heap and bubble sort race in four lanes on the same seeded input, with sound, slow motion and instant replay.
**Settled:** `docs/decisions/0001-record-then-replay.md`, `docs/decisions/0002-winner-by-operation-cost.md`

## Decisions

- Going backwards resets the lane to the input and reapplies events. At this size that is a few thousand events, so no snapshots.
- Instant replay starts 60 ticks before the winner finishes and runs at 0.2x, then restores the previous speed once the winner is home.
- Sound pitch follows bar height, and each lane has its own stereo position. Notes are capped per frame so full speed doesn't turn to noise.
- Lanes show "finished" as they finish. The full ranking appears only at the end, so the UI never spoils the winner.

## Assumptions

- 64 bars by default, adjustable from 16 to 128. Input shapes: random, nearly sorted, reversed, few unique values.
- 150 ticks per second. Bubble sort needs about 3,000 ticks, so a full race lasts about 20 seconds. A "skip to results" button covers the wait.
- ⚠ A swap still costs 1 tick, the same as a write. Task 2 prints the four totals so we can judge fairness before building the UI.
- Quicksort uses a middle pivot, so sorted and reversed inputs don't wreck it.
- The seed is shown and editable, so any race can be repeated. Sharing by URL is out of scope, as is pathfinding.

## Touches
- `src/core/trace.ts`, `src/algorithms/sorting/`, `src/race/`, `src/render/`, `src/audio/`, `src/style.css` (new)
- `src/main.ts`, `index.html`, `CLAUDE.md`, `docs/architecture.md`, `docs/conventions.md` (modify)

## Risks
- Sound is the least predictable part. Tests can't judge it, so expect to tune it by ear.
- If task 2 shows the swap cost decides the winner, stop and settle it before task 3. Changing it means updating decision 0002.
