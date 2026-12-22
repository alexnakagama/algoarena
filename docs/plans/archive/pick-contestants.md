Status: done 2026-12-22

# Pick contestants

**Goal:** Choose which 2 to 4 of a mode's algorithms race. The choice travels in the race link. **ADR:** `docs/decisions/0003-race-links.md` (amend)

## Decisions

- One form field and link key, `algos`, for both modes: the inactive mode's fieldset is disabled, so `FormData` only holds the active mode's.
- Link format `algos=quick.heap`: `URLSearchParams` would escape a comma as `%2C`, but leaves `.` alone.
- Links always include `algos`. One without it means the original four, listed explicitly in `DEFAULT_LINEUP`, so shared links survive a bigger roster. An invalid `algos` still rejects the whole link.
- Lanes follow roster order, not click or link order, so the same set is always the same race.
- Colors stay per lane position: a race never repeats one, though an algorithm's color can vary between races.
- Chips are built from `SORTS` / `PATHFINDERS` in `main.ts`, so a new algorithm gets one without HTML edits.
- Outside 2 to 4, a custom validity message blocks submit. Disabling checked chips would drop them from `FormData`.
- `label` moves from `Mode` to `LoadedRace`, since "Four sorting algorithms" is no longer always true.
## Assumptions

- Changing chips waits for "Race", like the other fields.
- New algorithms are a separate, later change.
## Touches

- `src/race/lineup.ts`, `src/race/lineup.test.ts` (new)
- `src/race/{sort-race,path-race,race-link}.ts` and their tests (modify)
- `src/modes/{mode,sort-mode,path-mode}.ts`, `src/modes/modes.test.ts` (modify)
- `src/main.ts`, `index.html`, `src/style.css` (modify)
- `docs/architecture.md`, `docs/conventions.md`, `docs/decisions/0003-race-links.md`, `README.md` (modify)
## Risks

- `main.ts` and the CSS have no automated tests, so tasks 5 and 6 need a browser check.
- On phones the path canvas is a fixed `56rem` for four stacked lanes. Two lanes would stretch, so its height must follow the lane count.
