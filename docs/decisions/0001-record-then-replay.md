# 0001: Record races, then replay them

**Status:** accepted, 2026-12-22

## Context

Races need slow motion, instant replays and sound that matches the picture.

## Decision

Run every algorithm to completion first and record its events. Playback reads the recording through a shared clock.

## Consequences

- Slow motion and replays are clock changes, with no special handling in algorithms.
- The winner is known before playback starts, so the UI must not reveal it early.
- Traces use memory. Quadratic sorts on large inputs produce millions of events, so input size needs a limit.
