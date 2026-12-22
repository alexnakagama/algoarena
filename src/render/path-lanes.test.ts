import { describe, expect, it } from "vitest";
import { pathColumns } from "./path-lanes";

describe("pathColumns", () => {
  it("uses one column below 480px", () => {
    expect(pathColumns(343)).toBe(1);
    expect(pathColumns(479)).toBe(1);
  });

  it("uses two columns from 480px", () => {
    expect(pathColumns(480)).toBe(2);
    expect(pathColumns(1200)).toBe(2);
  });
});
