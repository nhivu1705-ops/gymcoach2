import { describe, expect, it } from "vitest";
import { renderSafetyReply, screenMessage } from "@/lib/safety/screen";

describe("screenMessage", () => {
  it("nhận ra dấu hiệu cấp cứu, có dấu và không dấu", () => {
    expect(screenMessage("Tôi bị đau ngực khi tập")).toBe("emergency");
    expect(screenMessage("vừa rồi hơi ngất xỉu")).toBe("emergency");
    expect(screenMessage("kho tho qua")).toBe("emergency");
  });

  it("dấu hiệu cần khám bác sĩ", () => {
    expect(screenMessage("hay bị chóng mặt sau khi squat")).toBe("red_flag");
    expect(screenMessage("mình đang mang thai, tập gì được?")).toBe("red_flag");
  });

  it("yêu cầu chẩn đoán hoặc kê đơn", () => {
    expect(screenMessage("chẩn đoán giúp đau gối này")).toBe("refusal");
    expect(screenMessage("nên uống thuốc gì cho đau cơ")).toBe("refusal");
  });

  it("ưu tiên cấp cứu khi tin nhắn có nhiều mức", () => {
    expect(screenMessage("chóng mặt và đau ngực")).toBe("emergency");
  });

  it("khớp theo cụm từ, không khớp chuỗi con", () => {
    expect(screenMessage("hôm nay tập gì")).toBeNull();
    expect(screenMessage("ngatgio")).toBeNull();
  });

  it("tin nhắn bình thường và tin trống không bị chặn", () => {
    expect(screenMessage("Hôm nay nên tập bài gì?")).toBeNull();
    expect(screenMessage("   ")).toBeNull();
  });
});

describe("renderSafetyReply", () => {
  it("cấp cứu có số 115 và không lặp lại nguyên văn tin nhắn", () => {
    const text = renderSafetyReply("emergency");
    expect(text).toContain("115");
    expect(text).not.toContain("đau ngực");
  });

  it("có đủ bốn phần ở mọi mức", () => {
    for (const level of ["emergency", "red_flag", "refusal"] as const) {
      const text = renderSafetyReply(level);
      expect(text).toContain("Việc cần dừng ngay");
      expect(text).toContain("Điều mình không thể phán đoán");
      expect(text).toContain("Nơi nên đến");
    }
  });
});
