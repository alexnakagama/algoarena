# 0003: Race links store inputs, not results

**Status:** accepted, 2026-12-22. Amended 2026-12-22 to add `algos`.

## Context

A race is fully determined by its settings, so a link only has to carry those for someone else to see the same race. There is no backend to store results in.

## Decision

The query holds the mode and the settings that change a result, keyed by form field name:

| Mode | Query                                                                |
| ---- | -------------------------------------------------------------------- |
| Sort | `mode=sort&seed=7&size=64&shape=reversed&algos=quick.heap`           |
| Path | `mode=path&seed=7&gridSize=large&layout=maze&algos=bfs.astar.greedy` |

`seed` is a plain-digit integer from 0 to 4294967295, and `size` one from `MIN_SIZE` to `MAX_SIZE`. Speed and mute are the viewer's choice and stay out.

Parsing is all or nothing: a missing or invalid value rejects the whole link, because a half-applied link would show a different race without saying so. A rejected link shows no error, and the form loads as it would without one. Unknown keys are ignored.

`algos` names the 2 to 4 algorithms that race, as ids joined with `.`, which `URLSearchParams` leaves unescaped. Lanes follow roster order, not the link's, so the same set is always the same race. New links always include it. It is the one key that may be missing: a link without it was made before it existed, and means `DEFAULT_LINEUP` in `src/race/lineup.ts`, the original four of its mode. An `algos` that is present but invalid rejects the whole link like any other value.

A linked race loads paused. The link describes the loaded race, not unsubmitted form edits. The address bar is updated with `history.replaceState`, so Back needs no handling, when the user races, switches mode or clicks "Copy link". A first visit keeps a clean URL until then.

The codec is `src/race/race-link.ts`. It is pure; `location`, `history` and the clipboard stay in `main.ts`.

## Consequences

- An old link shows a different result if `createRng`, an input generator, an algorithm it races, `EVENT_COST` or `DEFAULT_LINEUP` changes. Adding an algorithm to a roster changes nothing, and reordering a roster can reorder lanes.
- An old link is rejected if a query key, mode, option value or algorithm id is renamed or removed, the size range no longer includes its size, or a mode gains a required setting.
- A new result-affecting setting must be added to `FIELDS` in the codec. Nothing checks this. A new value of `InputShape`, `GridSize` or `GridLayout` does fail the typecheck until the codec lists it.
- Links carry no version number, so an old link can't be told apart from a current one.
- "Copy link" needs HTTPS or localhost. Elsewhere the button says to copy from the address bar.
