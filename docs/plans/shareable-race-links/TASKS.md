# Tasks: shareable race links

Status: not started

- [ ] 1. Add the link codec with tests
  - edit: `src/race/race-link.ts` (new), `src/race/race-link.test.ts` (new) | read: `src/race/input.ts:3-12`, `src/race/grid-input.ts:4-11`, `src/race/grid-input.test.ts:1-33`
  - contract: `type RaceMode = "sort" | "path"`
  - contract: `interface RaceLink { mode: RaceMode; fields: Record<string, string> }` — `fields` keyed by form field name, without `mode`
  - contract: `formatRaceLink(mode: RaceMode, data: FormData): string` — no leading `?`; numbers normalised (`1e3` → `1000`); only that mode's keys
  - contract: `parseRaceLink(query: string): RaceLink | undefined` — accepts leading `?`; ignores unknown keys; never throws
  - contract: seed is a plain-digit integer 0..4294967295; size is one within `MIN_SIZE`..`MAX_SIZE`; option lists must fail typecheck if `InputShape`, `GridSize` or `GridLayout` gains a value
  - test: round trip for both modes; seed 0 and max; missing, empty, `-1`, `1.5`, out-of-range, `shape=toString`, unknown mode → `undefined`
  - done: `npx vitest run src/race/race-link.test.ts`

--- session cut: race -> UI ---

- [ ] 2. Load a race from the URL and keep the URL current
  - edit: `src/main.ts` | read: `src/main.ts:46-68`, `src/main.ts:128-139`, `src/main.ts:175-178`, `index.html:16-55`
  - contract: `let raceQuery: string`, set in `loadRace()` from the same `FormData` passed to `mode.load`
  - contract: `applyLink(): void` runs before the startup `showModeFields()`; sets `modeSelect` and named fields from `parseRaceLink(location.search)`; no-op if `undefined`
  - contract: `showLink(): void` calls `history.replaceState` with `` `${location.pathname}?${raceQuery}` ``; called after `loadRace()` in the submit and mode-change handlers, not at startup
  - done: `npm run typecheck`, then in `npm run dev`: `?mode=path&seed=7&gridSize=large&layout=maze` loads that maze paused; Race updates the URL; reload keeps form and race matching; `?mode=path&seed=x` loads the defaults
- [ ] 3. Add the "Copy link" button
  - edit: `index.html`, `src/main.ts` | read: `index.html:57-74`, `src/main.ts:145-157`
  - contract: `<button type="button" id="copy-link">Copy link</button>` after `#mute`
  - contract: click calls `showLink()`, then writes `location.href` to the clipboard; label becomes "Link copied" or, if the API is missing or rejects, "Copy from address bar", and resets after 2 s
  - contract: don't use `#status` for feedback — `frame()` overwrites it every frame
  - done: `npm run verify`, then in the browser: edit the seed without racing, copy, open the link in a new tab; it shows the loaded race, not the edit

## Fresh session

- [ ] 4. Document the feature from `git diff` + `PLAN.md`
  - edit: `docs/decisions/0003-race-links.md` (new), `docs/architecture.md`, `CLAUDE.md` | read: `docs/decisions/0002-winner-by-operation-cost.md`, `docs/architecture.md:25-42`
  - contract: ADR records the query format, all-or-nothing parsing and what breaks old links; add a `race-link.ts` row to the architecture table; update the status line in `CLAUDE.md`
  - done: `npm run lint`; docs match shipped behaviour, including deviations from `PLAN.md`
