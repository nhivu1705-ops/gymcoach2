import { describe, expect, it } from "vitest";
import { clientAddress, isOverLimit, rateKey } from "@/lib/rate-limit/limit";

describe("isOverLimit", () => {
  it("allows up to the limit and blocks after it", () => {
    expect(isOverLimit(1, 30)).toBe(false);
    expect(isOverLimit(30, 30)).toBe(false);
    expect(isOverLimit(31, 30)).toBe(true);
  });
});

describe("rateKey", () => {
  it("separates scope, person and day", () => {
    expect(rateKey("chat", "ip:1.2.3.4", "2026-12-07")).toBe("gc:rl:chat:2026-12-07:ip:1.2.3.4");
    expect(rateKey("chat", "a@x.com", "2026-12-07")).not.toBe(rateKey("chat", "a@x.com", "2026-12-08"));
  });
});

describe("clientAddress", () => {
  it("uses the first forwarded address", () => {
    expect(clientAddress("203.0.113.5, 10.0.0.1", null)).toBe("203.0.113.5");
  });
  it("falls back to x-real-ip, then unknown", () => {
    expect(clientAddress(null, "198.51.100.2")).toBe("198.51.100.2");
    expect(clientAddress(null, null)).toBe("unknown");
  });
  it("caps an oversized header", () => {
    expect(clientAddress("x".repeat(500), null).length).toBe(64);
  });
});
