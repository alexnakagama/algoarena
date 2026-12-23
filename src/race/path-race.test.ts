import { describe, expect, it } from "vitest";
import { createPathController, createPathRace } from "./path-race";

const race = createPathRace({ seed: 3, size: "medium", layout: "scatter" });
const finalFrames = () => {
  const controller = createPathController(race);
  controller.skipToEnd();
  return { controller, frames: controller.advance(0) };
};

describe("createPathRace", () => {
  it("gives every lane its own copy of the same grid", () => {
    for (const lane of race.lanes) {
      expect(lane.grid).toEqual(race.grid);
      expect(lane.grid.walls).not.toBe(race.grid.walls);
      expect(lane.grid.costs).not.toBe(race.grid.costs);
    }
    expect(new Set(race.lanes.map((lane) => lane.grid.walls)).size).toBe(race.lanes.length);
  });

  it("runs only the chosen pathfinders, each as in the full race", () => {
    const options = { seed: 3, size: "medium", layout: "scatter" } as const;
    const { lanes, ranking } = createPathRace(options, ["astar", "bfs"]);
    expect(lanes).toEqual(race.lanes.filter(({ id }) => id === "bfs" || id === "astar"));
    expect(ranking).toHaveLength(2);
  });

  it("places BFS and Dijkstra together", () => {
    const place = (id: string) => race.ranking.find((placing) => placing.id === id)?.place;
    expect(place("bfs")).toBe(place("dijkstra"));
  });

  it("counts visits as the cost and the route's steps", () => {
    for (const { trace, steps } of race.lanes) {
      expect(trace.cost).toBe(trace.events.filter((event) => event.type === "visit").length);
      expect(steps).toBe(trace.events.length - trace.cost - 1);
    }
  });
});

describe("mud races", () => {
  it("gives Dijkstra and A* the cheapest route", () => {
    let bfsDearer = 0;
    for (let seed = 0; seed < 25; seed++) {
      const { lanes } = createPathRace({ seed, size: "medium", layout: "mud" });
      const [bfs, dijkstra, astar, greedy] = lanes.map((lane) => lane.routeCost as number);
      expect(astar, `seed ${seed}`).toBe(dijkstra);
      expect(dijkstra, `seed ${seed}`).toBeLessThanOrEqual(bfs as number);
      expect(dijkstra, `seed ${seed}`).toBeLessThanOrEqual(greedy as number);
      if ((bfs as number) > (dijkstra as number)) bfsDearer++;
    }
    expect(bfsDearer).toBeGreaterThan(0);
  });
});

describe("path playback", () => {
  it("shows every visit and the route once finished", () => {
    finalFrames().frames.forEach((frame, i) => {
      expect(frame.finished).toBe(true);
      expect(frame.active).toBeUndefined();
      const cost = race.lanes[i]?.trace.cost ?? 0;
      const orders = frame.visitOrder.filter(Boolean).sort((a, b) => a - b);
      expect(orders).toEqual(Array.from({ length: cost }, (_, visit) => visit + 1));
      expect(frame.path).toHaveLength((race.lanes[i]?.steps ?? 0) + 1);
    });
  });

  it("resets on a backwards seek and replays", () => {
    const { controller } = finalFrames();
    controller.restart();
    for (const frame of controller.advance(0)) {
      expect(frame.visitOrder.some(Boolean)).toBe(false);
      expect(frame.path).toEqual([]);
      expect(frame.finished).toBe(false);
    }
    for (const frame of controller.advance(100)) {
      expect(frame.visitOrder.filter(Boolean)).toHaveLength(frame.newEvents.length);
      expect(Math.max(...frame.visitOrder)).toBe(frame.newEvents.length);
      expect(frame.active).toBeDefined();
    }
    controller.skipToEnd();
    controller.instantReplay();
    expect(controller.playing).toBe(true);
    expect(controller.advance(0).some((frame) => !frame.finished)).toBe(true);
  });
});

describe("existing race links", () => {
  it("still show the same scatter and maze races", () => {
    const races = (["scatter", "maze"] as const).flatMap((layout) =>
      [1, 7].map((seed) => {
        const { grid, lanes } = createPathRace({ seed, size: "small", layout });
        return {
          layout,
          seed,
          walls: grid.walls.map(Number).join(""),
          lanes: lanes.map(({ id, trace, steps }) => `${id} ${trace.cost} ${steps}`),
        };
      }),
    );
    expect(races).toMatchInlineSnapshot(`
      [
        {
          "lanes": [
            "bfs 164 30",
            "dijkstra 164 30",
            "astar 31 30",
            "greedy 31 30",
          ],
          "layout": "scatter",
          "seed": 1,
          "walls": "000000000000000000000110000100010000101000100111001000000000000100000010010101000000001100010001110001000010001110000110001110000000001001100101100110000000100011001000000010000110101000010101000110010100000100001101100111000000010",
        },
        {
          "lanes": [
            "bfs 188 30",
            "dijkstra 188 30",
            "astar 31 30",
            "greedy 31 30",
          ],
          "layout": "scatter",
          "seed": 7,
          "walls": "000000000000000000000011100010000000011000100000000011001001000000100000000001000000000000011100010000100000100010100000000010001000110011111001100000000000000011000000100000000000000000000100000010000110000010000000000100100000010",
        },
        {
          "lanes": [
            "bfs 80 30",
            "dijkstra 80 30",
            "astar 38 30",
            "greedy 37 34",
          ],
          "layout": "maze",
          "seed": 1,
          "walls": "010000000001000000000011111010111011111110000001010000000000010110101010111111111110010001000100000100000010111111101110101110010000000101010000010010101110101011111010000101010000000001000011101011111010111010000001000000010000000",
        },
        {
          "lanes": [
            "bfs 135 70",
            "dijkstra 135 70",
            "astar 135 70",
            "greedy 88 70",
          ],
          "layout": "maze",
          "seed": 7,
          "walls": "000001000000000100000111101111101010101110000000000100010100000011111010111010101010000001010001010101010111101011101010111010010001000101010000010010111010101011111110010001010101010000000011101010101010111111000000010000010000000",
        },
      ]
    `);
  });
});
