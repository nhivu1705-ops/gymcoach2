import { describe, expect, it } from "vitest";
import { buildBackup, BACKUP_KEYS, restoreBackup, validateBackup } from "@/lib/backup/backup";
import type { StorageLike } from "@/lib/storage";

function memory(initial: Record<string, string> = {}): StorageLike & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

describe("sao lưu các dữ liệu mới của Đợt B", () => {
  it("khoá vùng đau, cân nặng và nước đều nằm trong file xuất", () => {
    const store = memory({
      [BACKUP_KEYS.injuries]: JSON.stringify(["knee"]),
      [BACKUP_KEYS.body]: JSON.stringify([{ date: "2026-12-02", weightKg: 70 }]),
      [BACKUP_KEYS.water]: JSON.stringify({ date: "2026-12-02", ml: 750 }),
    });
    const file = buildBackup(store, new Date("2026-12-02T00:00:00Z"));
    expect(Object.keys(file.data).sort()).toEqual(["body", "injuries", "water"]);
  });

  it("nhập lại đúng dữ liệu đã xuất", () => {
    const source = memory({
      [BACKUP_KEYS.injuries]: JSON.stringify(["wrist", "shoulder"]),
      [BACKUP_KEYS.body]: JSON.stringify([{ date: "2026-12-02", weightKg: 70, waistCm: 80 }]),
      [BACKUP_KEYS.water]: JSON.stringify({ date: "2026-12-02", ml: 500 }),
    });
    const file = buildBackup(source, new Date("2026-12-02T00:00:00Z"));
    const check = validateBackup(JSON.parse(JSON.stringify(file)));
    expect(check.ok).toBe(true);
    if (!check.ok) return;
    const target = memory();
    restoreBackup(check.data, target);
    expect(target.data.get(BACKUP_KEYS.injuries)).toBe(JSON.stringify(["wrist", "shoulder"]));
    expect(target.data.get(BACKUP_KEYS.water)).toBe(JSON.stringify({ date: "2026-12-02", ml: 500 }));
  });

  it("từ chối dữ liệu mới bị hỏng", () => {
    const bad = (data: Record<string, unknown>) => validateBackup({ app: "gymcoach", version: 1, exportedAt: "x", data });
    expect(bad({ injuries: ["ankle"] }).ok).toBe(false);
    expect(bad({ body: [{ date: "2026-12-02", weightKg: -3 }] }).ok).toBe(false);
    expect(bad({ water: { date: "2026-12-02", ml: -10 } }).ok).toBe(false);
  });
});
