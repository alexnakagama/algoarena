import { describe, expect, it } from "vitest";
import { RaceClock } from "./clock";

const createClock = () => new RaceClock({ duration: 100, ticksPerSecond: 10 });

describe("RaceClock", () => {
  it("stays still until played", () => {
    const clock = createClock();
    clock.advance(1000);
    expect(clock.position).toBe(0);
  });

  it("advances by elapsed time", () => {
    const clock = createClock();
    clock.play();
    clock.advance(2000);
    expect(clock.position).toBe(20);
  });

  it("runs slower in slow motion without moving the current position", () => {
    const clock = createClock();
    clock.play();
    clock.advance(1000);
    clock.rate = 0.25;
    expect(clock.position).toBe(10);
    clock.advance(1000);
    expect(clock.position).toBe(12.5);
  });

  it("stops exactly at the end", () => {
    const clock = createClock();
    clock.play();
    clock.advance(60_000);
    expect(clock.position).toBe(100);
    expect(clock.finished).toBe(true);
    expect(clock.playing).toBe(false);
  });

  it("replays from a chosen tick after finishing", () => {
    const clock = createClock();
    clock.seek(100);
    clock.replay(80);
    expect(clock.playing).toBe(true);
    clock.advance(1000);
    expect(clock.position).toBe(90);
  });

  it("clamps seeks to the race", () => {
    const clock = createClock();
    clock.seek(-5);
    expect(clock.position).toBe(0);
    clock.seek(500);
    expect(clock.position).toBe(100);
  });

  it("rejects invalid rates", () => {
    const clock = createClock();
    expect(() => {
      clock.rate = 0;
    }).toThrow(RangeError);
  });
});
