import { describe, expect, it } from "vitest";
import { buildBackup, BACKUP_KEYS, restoreBackup, validateBackup } from "@/lib/backup/backup";
import { DAILY_KEY } from "@/lib/daily/entries";
import { MOVES_KEY } from "@/lib/daily/schedule";

function memory(init: Record<string, string> = {}) {
  const m = new Map(Object.entries(init));
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    raw: m,
  };
}

describe("backup covers daily entries and moved sessions", () => {
  it("exports and restores gymcoach.daily.v1 and gymcoach.moves.v1", () => {
    expect(BACKUP_KEYS.daily).toBe(DAILY_KEY);
    expect(BACKUP_KEYS.moves).toBe(MOVES_KEY);

    const daily = [{ date: "2026-12-07", energy: "ok", restDay: false, durationMin: 20 }];
    const moves = { "w0d1": "2026-12-09" };
    const source = memory({ [DAILY_KEY]: JSON.stringify(daily), [MOVES_KEY]: JSON.stringify(moves) });
    const file = buildBackup(source, new Date("2026-12-06T10:00:00Z"));
    const checked = validateBackup(JSON.parse(JSON.stringify(file)));
    expect(checked.ok).toBe(true);

    const target = memory();
    if (checked.ok) restoreBackup(checked.data, target);
    expect(JSON.parse(target.raw.get(DAILY_KEY)!)).toEqual(daily);
    expect(JSON.parse(target.raw.get(MOVES_KEY)!)).toEqual(moves);
  });

  it("rejects a malformed moves map", () => {
    const file = { app: "gymcoach", version: 1, exportedAt: "2026-12-06T10:00:00Z", data: { moves: { "bad-id": "2026-12-09" } } };
    expect(validateBackup(file).ok).toBe(false);
  });
});
