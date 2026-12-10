import { describe, expect, it } from "vitest";
import { createSpeechQueue, SPEECH_MAX_AGE_MS, SPEECH_MAX_PENDING } from "@/lib/voice/speech-queue";

describe("speech queue", () => {
  it("phát theo thứ tự xếp vào", () => {
    const q = createSpeechQueue();
    q.push({ key: "a", text: "một", at: 0 });
    q.push({ key: "b", text: "hai", at: 10 });
    expect(q.next(20)?.text).toBe("một");
    expect(q.next(20)?.text).toBe("hai");
    expect(q.next(20)).toBeNull();
  });

  it("cùng khoá thì câu mới thay câu cũ", () => {
    const q = createSpeechQueue();
    q.push({ key: "knee", text: "cũ", at: 0 });
    q.push({ key: "knee", text: "mới", at: 5 });
    expect(q.size()).toBe(1);
    expect(q.next(10)?.text).toBe("mới");
  });

  it("bỏ câu quá cũ khi lấy ra", () => {
    const q = createSpeechQueue();
    q.push({ key: "a", text: "cũ", at: 0 });
    q.push({ key: "b", text: "tươi", at: SPEECH_MAX_AGE_MS });
    expect(q.next(SPEECH_MAX_AGE_MS + 1)?.text).toBe("tươi");
    expect(q.next(SPEECH_MAX_AGE_MS + 1)).toBeNull();
  });

  it("giới hạn số câu chờ và bỏ câu cũ nhất", () => {
    const q = createSpeechQueue();
    for (let i = 0; i < SPEECH_MAX_PENDING + 2; i++) q.push({ key: `k${i}`, text: `${i}`, at: i });
    expect(q.size()).toBe(SPEECH_MAX_PENDING);
    expect(q.next(5)?.text).toBe("2");
  });

  it("clear xoá hết câu chờ", () => {
    const q = createSpeechQueue();
    q.push({ key: "a", text: "x", at: 0 });
    q.clear();
    expect(q.next(0)).toBeNull();
  });
});
