import { describe, expect, it } from "vitest";
import { ACE_EXERCISE_LIBRARY_URL } from "@/data/guide-links";

describe("external guide link", () => {
  it("uses an https URL", () => {
    expect(new URL(ACE_EXERCISE_LIBRARY_URL).protocol).toBe("https:");
  });
});
