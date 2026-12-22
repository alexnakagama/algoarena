import { describe, expect, it } from "vitest";
import { RaceController, REPLAY_LEAD_TICKS, REPLAY_RATE } from "./race-controller";
import { createSortController, createSortRace, SORT_TICKS_PER_SECOND } from "./sort-race";

const race = createSortRace({ seed: 3, size: 64, shape: "random" });
const winnerCost = Math.min(...race.lanes.map((lane) => lane.trace.cost));
const msFor = (ticks: number, rate = 1) => (ticks / SORT_TICKS_PER_SECOND / rate) * 1000;

const finishedController = () => {
  const controller = createSortController(race);
  controller.skipToEnd();
  return controller;
};

describe("RaceController", () => {
  it("plays, pauses and advances every lane", () => {
    const controller = createSortController(race);
    expect(controller.advance(1000).every((lane) => lane.newEvents.length === 0)).toBe(true);
    controller.play();
    expect(controller.advance(1000).every((lane) => lane.newEvents.length > 0)).toBe(true);
    expect(controller.position).toBe(SORT_TICKS_PER_SECOND);
    controller.pause();
    controller.advance(1000);
    expect(controller.position).toBe(SORT_TICKS_PER_SECOND);
  });

  it("restarts from the beginning and plays", () => {
    const controller = finishedController();
    controller.restart();
    expect(controller.position).toBe(0);
    expect(controller.playing).toBe(true);
    expect(controller.advance(0)[0]?.values).toEqual(race.input);
  });

  it("skips to the end without replaying the skipped sounds", () => {
    const lanes = finishedController().advance(0);
    expect(lanes.every((lane) => lane.finished && lane.newEvents.length === 0)).toBe(true);
  });

  it("starts a replay just before the winner finishes, in slow motion", () => {
    const controller = finishedController();
    controller.instantReplay();
    expect(controller.position).toBe(winnerCost - REPLAY_LEAD_TICKS);
    expect(controller.rate).toBe(REPLAY_RATE);
    expect(controller.playing).toBe(true);
  });

  it("restores the previous speed once the winner is home", () => {
    const controller = finishedController();
    controller.setRate(2);
    controller.instantReplay();
    controller.advance(msFor(REPLAY_LEAD_TICKS - 1, REPLAY_RATE));
    expect(controller.rate).toBe(REPLAY_RATE);
    controller.instantReplay();
    controller.advance(msFor(REPLAY_LEAD_TICKS + 1, REPLAY_RATE));
    expect(controller.rate).toBe(2);
  });

  it("keeps a speed chosen during a replay", () => {
    const controller = finishedController();
    controller.instantReplay();
    controller.setRate(0.5);
    controller.advance(msFor(REPLAY_LEAD_TICKS * 2, 0.5));
    expect(controller.rate).toBe(0.5);
  });

  it("restores the speed when a replay is cut short", () => {
    const controller = finishedController();
    controller.instantReplay();
    controller.restart();
    expect(controller.rate).toBe(1);
  });

  it("doesn't replay a finish that hasn't been shown", () => {
    const controller = createSortController(race);
    controller.instantReplay();
    expect(controller.position).toBe(0);
    expect(controller.canReplay).toBe(false);
    controller.play();
    controller.advance(msFor(winnerCost + 1));
    expect(controller.canReplay).toBe(true);
  });

  it("counts each lane's ticks up to its cost", () => {
    const controller = createSortController(race);
    controller.play();
    const early = controller.advance(msFor(10.5));
    expect(early.map((lane) => lane.ticks)).toEqual([10, 10, 10, 10]);
    expect(early.every((lane) => lane.place === undefined)).toBe(true);
    controller.skipToEnd();
    expect(controller.advance(0).map((lane) => lane.ticks)).toEqual(
      race.lanes.map((lane) => lane.trace.cost),
    );
  });

  it("gives tied lanes the same place", () => {
    const controller = new RaceController({
      lanes: [200, 100, 100, 300].map((cost, i) => ({
        id: `${i}`,
        name: `${i}`,
        cost,
        playback: { seek: () => ({}) },
      })),
      duration: 300,
      ticksPerSecond: SORT_TICKS_PER_SECOND,
    });
    controller.skipToEnd();
    expect(controller.advance(0).map((lane) => lane.place)).toEqual([3, 1, 1, 4]);
  });

  it("clears places that a replay rewinds past", () => {
    const controller = finishedController();
    expect(controller.advance(0).every((lane) => lane.place !== undefined)).toBe(true);
    controller.instantReplay();
    expect(controller.advance(0).every((lane) => lane.place === undefined)).toBe(true);
  });
});
