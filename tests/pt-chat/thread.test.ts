import { describe, expect, it } from "vitest";
import { checkPtBody, isPtMessage, PT_MSG_MAX, sortByTime, unansweredCount, waitingForPt, type PtMessage } from "@/lib/pt-chat/thread";

const m = (id: string, from: "user" | "pt", at: string): PtMessage => ({ id, from, body: "x", at });

describe("checkPtBody", () => {
  it("trims and accepts a normal message", () => {
    expect(checkPtBody({ body: "  Hôm nay đau lưng  " })).toEqual({ ok: true, value: { body: "Hôm nay đau lưng" } });
  });

  it("rejects empty, too long and non-object input", () => {
    expect(checkPtBody({ body: "   " }).ok).toBe(false);
    expect(checkPtBody({ body: "x".repeat(PT_MSG_MAX + 1) }).ok).toBe(false);
    expect(checkPtBody(null).ok).toBe(false);
    const empty = checkPtBody({ body: "   " });
    if (!empty.ok) expect(empty.key).toBe("pt.v.empty");
    const long = checkPtBody({ body: "x".repeat(PT_MSG_MAX + 1) });
    if (!long.ok) expect(long.vars).toEqual({ max: PT_MSG_MAX });
  });
});

describe("waiting state", () => {
  it("is waiting when the last message is from the user", () => {
    expect(waitingForPt([m("1", "pt", "2026-01-01T00:00:00Z"), m("2", "user", "2026-01-01T00:01:00Z")])).toBe(true);
  });

  it("is not waiting after PT replies", () => {
    expect(waitingForPt([m("1", "user", "2026-01-01T00:00:00Z"), m("2", "pt", "2026-01-01T00:01:00Z")])).toBe(false);
  });

  it("counts user messages since the last PT reply", () => {
    const msgs = [m("1", "user", "2026-01-01T00:00:00Z"), m("2", "pt", "2026-01-01T00:01:00Z"), m("3", "user", "2026-01-01T00:02:00Z"), m("4", "user", "2026-01-01T00:03:00Z")];
    expect(unansweredCount(msgs)).toBe(2);
  });
});

describe("sortByTime", () => {
  it("orders by timestamp without mutating the input", () => {
    const msgs = [m("b", "user", "2026-01-02T00:00:00Z"), m("a", "pt", "2026-01-01T00:00:00Z")];
    expect(sortByTime(msgs).map((x) => x.id)).toEqual(["a", "b"]);
    expect(msgs[0].id).toBe("b");
  });
});

describe("isPtMessage", () => {
  it("accepts a well-formed message and rejects others", () => {
    expect(isPtMessage(m("1", "pt", "t"))).toBe(true);
    expect(isPtMessage({ id: "1", from: "admin", body: "", at: "t" })).toBe(false);
    expect(isPtMessage(null)).toBe(false);
  });
});
