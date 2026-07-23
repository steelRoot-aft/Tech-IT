import { describe, it, expect } from "vitest";
import { AiVerdictSchema } from "./server.validation";

describe("AiVerdictSchema", () => {
  it("accepts a valid verdict object", () => {
    const result = AiVerdictSchema.safeParse({
      is_match: true,
      selected_video_id: "abc123",
      accuracy: 90,
      reason: "matches",
    });

    expect(result.success).toBe(true);
  });

  it("rejects accuracy outside the 0-100 range", () => {
    const result = AiVerdictSchema.safeParse({
      is_match: true,
      selected_video_id: "abc123",
      accuracy: 150,
      reason: "matches",
    });

    expect(result.success).toBe(false);
  });

  it("rejects an object missing a required field", () => {
    const result = AiVerdictSchema.safeParse({
      is_match: true,
      selected_video_id: "abc123",
      accuracy: 90,
    });

    expect(result.success).toBe(false);
  });
});