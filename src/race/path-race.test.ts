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
