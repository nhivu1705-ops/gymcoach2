import { describe, expect, it } from "vitest";
import { matchAutoReply, normalizeVi } from "@/lib/coach-chat/auto-reply";
import { CHAT_RULES } from "@/data/chat-rules";

describe("chuẩn hoá tiếng Việt", () => {
  it("bỏ dấu và chữ hoa, đổi đ thành d", () => {
    expect(normalizeVi("Chóng Mặt, đau ngực!")).toBe("chong mat dau nguc");
  });
});

describe("so khớp trả lời tự động", () => {
  it("khớp không cần dấu và không phân biệt hoa thường", () => {
    expect(matchAutoReply("Tôi bị CHONG MAT khi tập", CHAT_RULES)?.id).toBe("safety-symptoms");
  });
  it("khớp cụm từ nguyên vẹn, không khớp một phần từ", () => {
    // "nuoc" đơn lẻ không đủ để khớp quy tắc nước
    expect(matchAutoReply("nuoc", CHAT_RULES)).toBeNull();
    expect(matchAutoReply("mình nên uống bao nhiêu nước?", CHAT_RULES)?.id).toBe("water");
  });
  it("quy tắc an toàn luôn được ưu tiên dù câu hỏi còn nhắc chuyện khác", () => {
    expect(matchAutoReply("hỏi về nước nhưng tôi thấy chóng mặt", CHAT_RULES)?.id).toBe("safety-symptoms");
  });
  it("câu không liên quan trả về null để chuyển cho AI", () => {
    expect(matchAutoReply("hôm nay trời đẹp quá", CHAT_RULES)).toBeNull();
  });
  it("câu rỗng không khớp", () => {
    expect(matchAutoReply("   ", CHAT_RULES)).toBeNull();
  });
});
