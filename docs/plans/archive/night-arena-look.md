Status: done 2026-12-22

# Night arena look

**Goal:** Restyle the page as a dark arena: one color per lane everywhere, styled controls, mode tabs, live lane stats, a results podium and a phone layout.

## Decisions

- Lane color goes by lane index, not algorithm id: same as `PANS` in audio, and one list serves both modes.
- Lane colors avoid the highlight colors: compare is white, write/swap and route are yellow, goal is red.
- Finished lanes light up in their own color instead of all turning green.
- `RaceController` computes `ticks` and `place`, so renderers stay free of race logic and it is testable in Node.
- `PathFrame.visitOrder` replaces `visited`: shading by order needs it, and 0 still means unvisited.
- Mode tabs are native radios named `mode`, which gives arrow keys for free. Link format is unchanged (`src/race/race-link.ts:55-63` picks fields by name).
- System font stacks only: no web font request, no dependency.

## Assumptions

- ⚠ Look and scope are the recommended defaults: night arena, ideas 1–5 and 7. Confetti/finish sweep is out.
- Dark theme only, as today.
- Phone layout starts at a 32rem viewport, which is a 480px canvas after padding.

## Touches

- `src/race/`: `race-controller.ts`, `path-playback.ts`, and their tests (modify)
- `src/modes/`: `mode.ts`, `sort-mode.ts`, `path-mode.ts` (modify), `modes.test.ts` (new)
- `src/render/`: `theme.ts`, `lane-frame.ts`, `path-lanes.test.ts` (new), `sort-lanes.ts`, `path-lanes.ts` (modify)
- `index.html`, `src/style.css`, `src/main.ts` (modify)

## Risks

- `shadowBlur` is slow on large areas: use it only for active bars/cells, at most two per lane, and reset it after.
- `frame()` rewrites button text every frame (`src/main.ts:154`), so icons inside `#pause` must come from CSS, not child elements.
- Canvas and CSS visuals have no automated tests. The manual check in task 8 is the only cover.
