import { describe, expect, it } from "vitest";
import { DEFAULT_FLAGS, countActive, parseFlags, photoLimitReached, validateFlags } from "@/lib/admin/flags";

describe("parseFlags", () => {
  it("dùng mặc định khi không có dữ liệu", () => {
    expect(parseFlags(null)).toEqual(DEFAULT_FLAGS);
    expect(parseFlags("rác")).toEqual(DEFAULT_FLAGS);
  });
  it("giữ trường hợp lệ và thay trường sai bằng mặc định", () => {
    expect(parseFlags({ photoEnabled: false, chatEnabled: "yes", photoDailyLimit: 5 })).toEqual({
      photoEnabled: false,
      chatEnabled: true,
      photoDailyLimit: 5,
    });
  });
  it("từ chối giới hạn âm, số lẻ hoặc quá lớn", () => {
    expect(parseFlags({ photoDailyLimit: -1 }).photoDailyLimit).toBe(DEFAULT_FLAGS.photoDailyLimit);
    expect(parseFlags({ photoDailyLimit: 2.5 }).photoDailyLimit).toBe(DEFAULT_FLAGS.photoDailyLimit);
    expect(parseFlags({ photoDailyLimit: 1e9 }).photoDailyLimit).toBe(DEFAULT_FLAGS.photoDailyLimit);
  });
});

describe("validateFlags", () => {
  it("nhận cấu hình đúng", () => {
    const r = validateFlags({ photoEnabled: false, chatEnabled: true, photoDailyLimit: 0 });
    expect(r).toEqual({ ok: true, flags: { photoEnabled: false, chatEnabled: true, photoDailyLimit: 0 } });
  });
  it("báo lỗi tiếng Việt khi sai kiểu", () => {
    const r = validateFlags({ photoEnabled: "có", chatEnabled: true, photoDailyLimit: 3 });
    expect(r.ok).toBe(false);
  });
  it("báo lỗi khi giới hạn không hợp lệ", () => {
    const r = validateFlags({ photoEnabled: true, chatEnabled: true, photoDailyLimit: 1.5 });
    expect(r.ok).toBe(false);
  });
  it("trả khoá dịch kèm giới hạn tối đa", () => {
    const r = validateFlags({ photoEnabled: true, chatEnabled: true, photoDailyLimit: 1.5 });
    if (!r.ok) expect(r.key).toBe("adm.v.photoLimit");
    if (!r.ok) expect(r.vars).toEqual({ max: expect.any(Number) });
  });
});

describe("photoLimitReached", () => {
  it("0 nghĩa là không giới hạn", () => {
    expect(photoLimitReached(999, 0)).toBe(false);
  });
  it("cho phép đến đúng giới hạn, chặn từ lượt tiếp theo", () => {
    expect(photoLimitReached(3, 3)).toBe(false);
    expect(photoLimitReached(4, 3)).toBe(true);
  });
});

describe("countActive", () => {
  it("đếm mỗi người một lần trong nhiều ngày", () => {
    expect(countActive([["a@x.vn", "b@x.vn"], ["b@x.vn", "c@x.vn"]])).toBe(3);
    expect(countActive([])).toBe(0);
  });
});
