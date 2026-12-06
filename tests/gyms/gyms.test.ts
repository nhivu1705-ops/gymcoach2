import { describe, expect, it } from "vitest";
import { gymSearchUrl, GYM_AREA_MAX } from "@/lib/gyms/maps";
import { EXPERT_TOPICS, expertTopic } from "@/data/expert-topics";

describe("gymSearchUrl", () => {
  it("builds a Maps search for gyms in the area, encoding Vietnamese text", () => {
    const url = gymSearchUrl("Cầu Giấy, Hà Nội");
    expect(url).toBe(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("phòng gym Cầu Giấy, Hà Nội")}`);
  });

  it("trims spaces and rejects empty or over-long input", () => {
    expect(gymSearchUrl("   ")).toBeNull();
    expect(gymSearchUrl("")).toBeNull();
    expect(gymSearchUrl("a".repeat(GYM_AREA_MAX + 1))).toBeNull();
    expect(gymSearchUrl("  Quận 1  ")).toContain(encodeURIComponent("phòng gym Quận 1"));
  });
});

describe("expert topics", () => {
  it("has unique ids and non-empty answers", () => {
    const ids = EXPERT_TOPICS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of EXPERT_TOPICS) expect(t.answer.length).toBeGreaterThan(20);
  });

  it("finds a topic by id and returns null for unknown ids", () => {
    expect(expertTopic("muscle")?.label).toBe("Tăng cơ");
    expect(expertTopic("nope")).toBeNull();
  });
});
