# algoarena

Algorithms enter, one wins. A browser app that races sorting and pathfinding algorithms head to head on the same input, with sound, slow motion and instant replays.

**Status:** both races work: four sorts, and four pathfinders on a seeded grid, with canvas lanes, sound, speed control and instant replay. A race can be shared as a link.

## Stack

Vite, TypeScript (strict), Canvas 2D, Web Audio, Vitest, Biome. npm is the package manager. No UI framework, no backend.

## Commands

| Task       | Command                                                        |
| ---------- | -------------------------------------------------------------- |
| Install    | `npm install`                                                  |
| Dev server | `npm run dev`                                                  |
| Test       | `npm test` (one file: `npx vitest run src/core/clock.test.ts`) |
| Lint / fix | `npm run lint` / `npm run format`                              |
| Typecheck  | `npm run typecheck`                                            |
| Build      | `npm run build`                                                |
| Everything | `npm run verify`                                               |

## Hard rules

- `src/core/` and algorithms never touch the DOM, canvas, audio or real time.
- Use `createRng(seed)` for all race randomness, never `Math.random()`.
- Every contestant in a race gets its own copy of the same input.
- Renderer and audio read recorded events. They never run an algorithm.
- The winner is decided by operation cost, never by elapsed time.
- Ask before adding a runtime dependency.

## Workflow

- Plan before large changes, and keep diffs small.
- Write tests with the code. Run `npm run verify` before calling work done.
- Don't commit unless asked.
- A hook in `.claude/settings.json` formats files after Edit/Write. It does not lint.

## Docs

- [Architecture](docs/architecture.md): data flow and module boundaries
- [Conventions](docs/conventions.md): naming, adding an algorithm, tests
- [Decisions](docs/decisions/): why races are recorded, and how winners are picked
