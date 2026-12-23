# algoarena

Algorithms enter, one wins. A browser app that races sorting and pathfinding algorithms head to head on the same input, with sound, slow motion and instant replays.

## What races

- **Sorting:** quick, merge, heap and bubble sort, on random, nearly sorted, reversed or few-unique input.
- **Pathfinding:** BFS, Dijkstra, A\* and greedy best-first, on scattered walls, a maze, or mud that costs five times as much to cross.

Pick which two to four of them race.

The winner is decided by operation cost, never by elapsed time. A race is fully determined by its settings, so **Copy link** shares the same race with someone else.

Press **Race** to start and **Space** to pause or resume.

## Run it locally

You need Node.js 22.

```sh
npm install
npm run dev
```

| Task                                 | Command          |
| ------------------------------------ | ---------------- |
| Test                                 | `npm test`       |
| Lint, typecheck, test and build      | `npm run verify` |
| Production build, written to `dist/` | `npm run build`  |

## Stack

Vite, TypeScript, Canvas 2D, Web Audio, Vitest and Biome. No UI framework and no backend.

## Docs

- [Architecture](docs/architecture.md)
- [Conventions](docs/conventions.md)
- [Decisions](docs/decisions/)
