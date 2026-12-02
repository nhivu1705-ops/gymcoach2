import { describe, expect, it } from "vitest";
import { buildBackup, BACKUP_KEYS, restoreBackup, validateBackup } from "@/lib/backup/backup";
import type { StorageLike } from "@/lib/storage";

function memory(initial: Record<string, string> = {}): StorageLike & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

const session = {
  id: "s1",
  startedAt: "2026-12-01T09:00:00.000Z",
  endedAt: "2026-12-01T09:20:00.000Z",
  goal: "base",
  sets: [{ exercise: "squat", setNumber: 1, targetReps: 8, validReps: 8, totalAttempts: 9, feeling: "moderate", faultCounts: {} }],
};
const profile = { sex: "male", age: 30, heightCm: 175, weightKg: 70, frequency: "3-4", goal: "maintain" };

describe("xuất dữ liệu", () => {
  it("đóng gói đủ các mục đang có và bỏ qua mục không có", () => {
    const store = memory({
      [BACKUP_KEYS.history]: JSON.stringify([session]),
      [BACKUP_KEYS.profile]: JSON.stringify(profile),
    });
    const file = buildBackup(store, new Date("2026-12-02T00:00:00Z"));
    expect(file.app).toBe("gymcoach");
    expect(file.version).toBe(1);
    expect(Object.keys(file.data).sort()).toEqual(["history", "profile"]);
  });
  it("mục hỏng trong bộ nhớ bị bỏ qua, không làm hỏng cả file", () => {
    const store = memory({ [BACKUP_KEYS.history]: "{hỏng", [BACKUP_KEYS.goal]: JSON.stringify("muscle") });
    const file = buildBackup(store, new Date());
    expect(file.data).toEqual({ goal: "muscle" });
  });
});

describe("kiểm tra file trước khi nhập", () => {
  const good = () => JSON.parse(JSON.stringify({ app: "gymcoach", version: 1, exportedAt: "x", data: { history: [session], profile } }));

  it("file hợp lệ được nhận và có tóm tắt", () => {
    const r = validateBackup(good());
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.summary).toMatchObject({ sessions: 1, hasProfile: true, routines: 0 });
  });
  it("từ chối file không phải của GymCoach hoặc sai phiên bản", () => {
    const wrongApp = { ...good(), app: "khac" };
    const wrongVersion = { ...good(), version: 99 };
    expect(validateBackup(wrongApp).ok).toBe(false);
    expect(validateBackup(wrongVersion).ok).toBe(false);
  });
  it("từ chối khi một mục có dữ liệu sai, không ghi gì", () => {
    const bad = good();
    bad.data.history = [{ id: 1 }];
    const r = validateBackup(bad);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.join(" ")).toContain("history");
  });
  it("từ chối mục không rõ tên", () => {
    const bad = good();
    bad.data.hack = { x: 1 };
    expect(validateBackup(bad).ok).toBe(false);
  });
  it("từ chối giá trị không phải object", () => {
    expect(validateBackup(null).ok).toBe(false);
    expect(validateBackup("chuỗi").ok).toBe(false);
  });
  it("cảm nhận ngoài danh sách cho phép bị từ chối", () => {
    const bad = good();
    bad.data.feelings = [{ at: "x", exercise: "squat", setNumber: 1, feeling: "rat-tot", validReps: 1, totalAttempts: 1 }];
    expect(validateBackup(bad).ok).toBe(false);
  });
});

describe("nhập dữ liệu", () => {
  it("ghi đúng các mục vào bộ nhớ, và xuất rồi nhập lại cho kết quả giống nhau", () => {
    const source = memory({ [BACKUP_KEYS.history]: JSON.stringify([session]), [BACKUP_KEYS.profile]: JSON.stringify(profile), [BACKUP_KEYS.voice]: "false" });
    const file = JSON.parse(JSON.stringify(buildBackup(source, new Date())));
    const checked = validateBackup(file);
    expect(checked.ok).toBe(true);
    if (!checked.ok) return;
    const target = memory();
    const result = restoreBackup(checked.data, target);
    expect(result.written).toBe(3);
    expect(result.failed).toEqual([]);
    expect(JSON.parse(target.getItem(BACKUP_KEYS.history)!)).toEqual([session]);
    expect(target.getItem(BACKUP_KEYS.voice)).toBe("false");
  });
});
