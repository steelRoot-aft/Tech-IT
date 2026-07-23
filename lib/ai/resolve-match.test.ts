import { describe, it, expect } from "vitest";
import { resolveMatch } from "./resolve-match";

describe("resolveMatch", () => {
  it("should return true when isAiMatch and accuracy is greater than or equal to threshold", () => {
    const result = resolveMatch(true, 80, 75);
    expect(result).toBe(true);
  });
  it("should return false when isAiMatch is false", () => {
    const result = resolveMatch(false, 80, 75);
    expect(result).toBe(false);
  });
  it("should return false when accuracy is just below threshold", () => {
    const result = resolveMatch(true, 74, 75);
    expect(result).toBe(false);
  });

  it("should return true when accuracy equals threshold exactly", () => {
    const result = resolveMatch(true, 75, 75);
    expect(result).toBe(true);
  });
});
