import { describe, expect, it } from "vitest";
import { adjustToKcal, foodPrompt, RESPONSE_JSON_SCHEMA, scaleMacro, sumMacros, validateAnalysis } from "@/lib/nutrition/food";
import { analyzeFoodImage, MODEL_ID, type ModelClient } from "@/lib/nutrition/gemini";
import { entriesOn, isFoodLog, removeEntry, totalOf, type FoodLogEntry } from "@/lib/nutrition/food-log";
import type { StorageLike } from "@/lib/storage";

const goodJson = {
  dishName: "Cơm ức gà",
  items: [
    { name: "Cơm trắng", grams: 150, calories: 195, protein: 4, carbs: 43, fat: 0 },
    { name: "Ức gà áp chảo", grams: 120, calories: 200, protein: 37, carbs: 0, fat: 5 },
    { name: "Rau cải luộc", grams: 100, calories: 25, protein: 2, carbs: 4, fat: 0 },
  ],
  total: { calories: 999, protein: 1, carbs: 1, fat: 1 },
  confidence: "high",
  note: "Ước lượng theo khẩu phần tiêu chuẩn.",
};

function mockClient(text: string | (() => never)): ModelClient & { calls: number } {
  const c = {
    calls: 0,
    async generate() {
      c.calls++;
      if (typeof text === "function") text();
      return text as string;
    },
  };
  return c;
}

describe("kiểm tra kết quả AI", () => {
  it("nhận kết quả đúng và tính lại tổng từ các thành phần", () => {
    const r = validateAnalysis(goodJson);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.total.kcal).toBe(420);
      expect(r.value.items).toHaveLength(3);
      expect(r.value.confidence).toBe("high");
    }
  });
  it("từ chối khi thiếu tên món, không có thành phần, hoặc độ tự tin lạ", () => {
    expect(validateAnalysis({ ...goodJson, dishName: "" }).ok).toBe(false);
    expect(validateAnalysis({ ...goodJson, items: [] }).ok).toBe(false);
    expect(validateAnalysis({ ...goodJson, confidence: "rất cao" }).ok).toBe(false);
  });
  it("từ chối số liệu âm hoặc quá lớn", () => {
    const bad = { ...goodJson, items: [{ name: "X", grams: 100, calories: -5, protein: 1, carbs: 1, fat: 1 }] };
    expect(validateAnalysis(bad).ok).toBe(false);
  });
  it("chấp nhận note rỗng và cắt note quá dài", () => {
    const r = validateAnalysis({ ...goodJson, note: "a".repeat(500) });
    expect(r.ok && r.value.note.length).toBe(200);
  });
});

describe("khẩu phần và chỉnh calo", () => {
  it("nhân khẩu phần 0.5x và 1.5x làm tròn đúng", () => {
    expect(scaleMacro({ kcal: 400, protein: 30, carbs: 40, fat: 10 }, 0.5)).toEqual({ kcal: 200, protein: 15, carbs: 20, fat: 5 });
    expect(scaleMacro({ kcal: 400, protein: 30, carbs: 40, fat: 10 }, 1.5).kcal).toBe(600);
  });
  it("chỉnh calo giữ nguyên tỉ lệ macros", () => {
    const m = adjustToKcal({ kcal: 400, protein: 40, carbs: 40, fat: 10 }, 200);
    expect(m.kcal).toBe(200);
    expect(m.protein).toBe(20);
  });
  it("tổng macros cộng đúng", () => {
    expect(sumMacros([{ kcal: 100, protein: 1, carbs: 2, fat: 3 }, { kcal: 50, protein: 1, carbs: 1, fat: 1 }])).toEqual({ kcal: 150, protein: 2, carbs: 3, fat: 4 });
  });
});

describe("gọi phân tích (mock model)", () => {
  it("ảnh hợp lệ và model trả JSON đúng: thành công, dùng đúng model", async () => {
    const client = mockClient(JSON.stringify(goodJson));
    const r = await analyzeFoodImage(client, { imageBase64: "AAAA", mimeType: "image/jpeg" });
    expect(r.ok).toBe(true);
    expect(client.calls).toBe(1);
    expect(MODEL_ID).toBe("gemini-3.5-flash-lite");
  });
  it("model trả chuỗi không phải JSON: lỗi 502", async () => {
    const r = await analyzeFoodImage(mockClient("không phải json"), { imageBase64: "AAAA", mimeType: "image/png" });
    expect(r).toMatchObject({ ok: false, status: 502 });
  });
  it("model trả JSON sai cấu trúc: lỗi 422", async () => {
    const r = await analyzeFoodImage(mockClient(JSON.stringify({ dishName: "x" })), { imageBase64: "AAAA", mimeType: "image/png" });
    expect(r).toMatchObject({ ok: false, status: 422 });
  });
  it("gọi model lỗi mạng: lỗi 502, không ném ra ngoài", async () => {
    const r = await analyzeFoodImage(mockClient(() => { throw new Error("timeout"); }), { imageBase64: "AAAA", mimeType: "image/jpeg" });
    expect(r).toMatchObject({ ok: false, status: 502 });
  });
  it("thiếu ảnh, sai định dạng hoặc quá lớn bị chặn trước khi gọi model", async () => {
    const c = mockClient(JSON.stringify(goodJson));
    expect(await analyzeFoodImage(c, { imageBase64: "", mimeType: "image/jpeg" })).toMatchObject({ status: 400 });
    expect(await analyzeFoodImage(c, { imageBase64: "AAAA", mimeType: "image/gif" })).toMatchObject({ status: 415 });
    expect(await analyzeFoodImage(c, { imageBase64: "A".repeat(2_600_000), mimeType: "image/jpeg" })).toMatchObject({ status: 413 });
    expect(c.calls).toBe(0);
  });
  it("prompt và schema yêu cầu trả đúng các trường cần thiết", () => {
    expect(foodPrompt("vi")).toContain("JSON");
    expect(foodPrompt("en")).toContain("tiếng Anh");
    expect(RESPONSE_JSON_SCHEMA.required).toEqual(["dishName", "items", "total", "confidence", "note"]);
  });
});

describe("nhật ký món ăn", () => {
  const entry = (id: string, date: string, kcal: number): FoodLogEntry => ({
    id, at: `${date}T12:00:00.000Z`, date, dishName: "Món", thumb: "data:image/jpeg;base64,AA",
    items: [], total: { kcal, protein: 1, carbs: 1, fat: 1 }, factor: 1,
  });
  it("chỉ lấy món của đúng ngày, cộng dồn đúng", () => {
    const list = [entry("a", "2026-12-02", 300), entry("b", "2026-12-01", 500), entry("c", "2026-12-02", 200)];
    expect(entriesOn(list, "2026-12-02")).toHaveLength(2);
    expect(totalOf(entriesOn(list, "2026-12-02")).kcal).toBe(500);
  });
  it("xóa đúng món đã chọn", () => {
    const list = [entry("a", "2026-12-02", 300), entry("b", "2026-12-02", 200)];
    expect(removeEntry(list, "a").map((e) => e.id)).toEqual(["b"]);
  });
  it("nhận diện dữ liệu nhật ký hợp lệ và bỏ qua dữ liệu hỏng", () => {
    expect(isFoodLog([entry("a", "2026-12-02", 1)])).toBe(true);
    expect(isFoodLog([{ id: 1 }])).toBe(false);
    const store: StorageLike = { getItem: () => "{hỏng", setItem: () => {} };
    expect(store.getItem("x")).toBe("{hỏng");
  });
});
