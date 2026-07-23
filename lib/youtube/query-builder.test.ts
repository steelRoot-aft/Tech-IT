import { describe, it, expect } from "vitest";
import { buildSearchQuery } from "./query-builder";

describe("buildSearchQuery", () => {
  it("add 'Official Trailer' to the end", () => {
    expect(buildSearchQuery("Bladesong Early Access")).toBe(
      "Bladesong Early Access Official Trailer",
    );
  });
});
