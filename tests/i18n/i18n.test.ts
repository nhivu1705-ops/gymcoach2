import { describe, expect, it } from "vitest";
import { EN, VI, type MessageKey } from "@/lib/i18n/messages";
import { isLocale, translate } from "@/lib/i18n/i18n";

describe("translate", () => {
  it("trả về chuỗi đúng theo locale", () => {
    expect(translate("vi", "nav.home")).toBe("Tổng quan");
    expect(translate("en", "nav.home")).toBe("Overview");
  });

  it("thay biến {tên} và giữ nguyên biến thiếu", () => {
    expect(translate("en", "dash.greet", { name: "An" })).toBe("Hi An. ");
    expect(translate("en", "dash.greet")).toBe("Hi {name}. ");
    expect(translate("vi", "dash.activity.count", { n: 3 })).toBe("3 buổi");
  });
});

describe("bảng dịch", () => {
  const keys = Object.keys(VI) as MessageKey[];

  it("mỗi khoá tiếng Anh có nội dung và khác rỗng", () => {
    for (const key of keys) {
      expect(EN[key], key).toBeTruthy();
    }
  });

  it("giữ nguyên các biến {tên} giữa hai ngôn ngữ", () => {
    const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
    for (const key of keys) {
      expect(vars(EN[key]), key).toBe(vars(VI[key]));
    }
  });

  it("isLocale chỉ nhận vi và en", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("fr")).toBe(false);
    expect(isLocale(null)).toBe(false);
  });
});
