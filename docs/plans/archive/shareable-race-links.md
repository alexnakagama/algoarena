Status: done 2026-12-22

# Shareable race links

**Goal:** Opening a link such as `?mode=sort&seed=7&size=64&shape=reversed` loads that exact race. A "Copy link" button and the address bar both provide it.

## Decisions

- Only result-affecting settings go in the link: mode, seed, and `size`/`shape` or `gridSize`/`layout`. Speed and mute are the viewer's choice.
- Query keys are the form's field names, so `Mode.load(FormData)` and both mode files stay unchanged.
- The codec is pure and lives in `src/race/`; all `location`, `history` and clipboard use stays in `main.ts`, because Vitest runs in Node without a DOM.
- Parsing is all or nothing: a missing or invalid value rejects the link and the form loads as it does today. A half-applied link would show a different race without saying so.
- The link describes the loaded race, not unsubmitted form edits, so `loadRace()` captures the query.
- Use `history.replaceState`, not `pushState`: no Back-button handling needed.

## Assumptions

- ⚠ A linked race loads paused, like today's first load. Sound needs a click anyway.
- ⚠ A rejected link shows no error message.
- A first visit without a query keeps a clean URL until the user races, switches mode or copies.

## Touches

- `src/race/race-link.ts`, `src/race/race-link.test.ts` (new)
- `src/main.ts`, `index.html` (modify)
- `docs/architecture.md`, `CLAUDE.md` (modify), `docs/decisions/0003-race-links.md` (new)

## Risks

- Links store inputs, not results. Changing `createRng`, an input generator, an algorithm or its costs changes what old links show.
- `navigator.clipboard` is undefined outside HTTPS/localhost, such as a dev server opened over LAN. The address bar is the fallback.
- Browser form restoration on reload may run after the startup script and overwrite linked field values. Check it in task 2.
