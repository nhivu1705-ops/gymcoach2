import { describe, expect, it } from "vitest";
import { tutorialUrl, youtubeSearchUrl } from "@/lib/library/youtube";

describe("tutorialUrl", () => {
  it("uses a verified video id when one is set", () => {
    expect(tutorialUrl({ nameEn: "Squat", youtubeId: "dQw4w9WgXcQ" })).toBe("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
  });

  it("falls back to a search for the English name when there is no id", () => {
    const url = tutorialUrl({ nameEn: "Push-up" });
    expect(url.startsWith("https://www.youtube.com/results?search_query=")).toBe(true);
    expect(new URL(url).searchParams.get("search_query")).toBe("Push-up exercise proper form tutorial");
  });

  it("ignores a malformed id instead of building a broken link", () => {
    expect(tutorialUrl({ nameEn: "Plank", youtubeId: "bad id" })).toContain("results?search_query=");
  });
});

describe("youtubeSearchUrl", () => {
  it("encodes the query safely", () => {
    expect(youtubeSearchUrl("a&b")).toBe("https://www.youtube.com/results?search_query=a%26b");
  });
});
