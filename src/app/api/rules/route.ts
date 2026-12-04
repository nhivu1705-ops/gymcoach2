import { NextResponse } from "next/server";
import { CHAT_RULES } from "@/data/chat-rules";
import { validateRules } from "@/lib/admin/rules";
import { kv, kvReady } from "@/lib/server/kv";

// Quy tắc trả lời tự động công khai: người dùng chỉ đọc. Không có kho thì dùng bộ mặc định trong code.
// Đọc header của request để Next không build sẵn kết quả, và không cho trình duyệt giữ bản cũ.
export async function GET(req: Request) {
  const noStore = { "Cache-Control": "no-store" };
  // Chạm vào request để route không bị build sẵn thành trang tĩnh
  void req.headers;
  if (kvReady()) {
    try {
      const raw = await kv(["GET", "gc:rules"]);
      if (typeof raw === "string") {
        const parsed = validateRules(JSON.parse(raw));
        if (parsed.ok) return NextResponse.json({ rules: parsed.rules, source: "server" }, { headers: noStore });
      }
    } catch {
      /* rơi xuống bộ mặc định */
    }
  }
  return NextResponse.json({ rules: CHAT_RULES, source: "default" }, { headers: noStore });
}
