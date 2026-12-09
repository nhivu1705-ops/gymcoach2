// Sinh ngân hàng câu nhắc form bằng Gemini. Chạy trên máy bạn, không chạy lúc người dùng tập.
// Cách dùng: GEMINI_API_KEY=... node scripts/gen-cue-bank.mjs
// Kết quả ghi vào src/data/cue-bank.json để bạn đọc lại trước khi commit.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const EXERCISE_DIR = "src/lib/pose/exercises";
const OUT = "src/data/cue-bank.json";
const MODEL = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
const KEY = process.env.GEMINI_API_KEY?.trim();
const VARIANTS = 3;

if (!KEY) {
  console.error("Thiếu GEMINI_API_KEY.");
  process.exit(1);
}

// Đọc các lỗi từ file định nghĩa bài. Không dùng regex một dòng: lỗi có thể có comment xen giữa,
// nên cắt từng khối { ... } trong mảng faults theo độ sâu ngoặc.
function faultBlocks(src) {
  const start = src.indexOf("faults: [");
  if (start < 0) return [];
  const blocks = [];
  let depth = 0;
  let cur = null;
  for (let i = start + "faults: [".length; i < src.length; i++) {
    const ch = src[i];
    if (ch === "{") {
      if (depth === 0) cur = i;
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0 && cur !== null) {
        blocks.push(src.slice(cur, i + 1));
        cur = null;
      }
    } else if (ch === "]" && depth === 0) {
      break;
    }
  }
  return blocks;
}

function faultsOf(file) {
  const src = readFileSync(join(EXERCISE_DIR, file), "utf8");
  const exercise = src.match(/^ {2}id:\s*"([a-z-]+)"/m)?.[1];
  return faultBlocks(src).flatMap((b) => {
    const id = b.match(/\bid:\s*"([A-Za-z][A-Za-z0-9-]*)"/)?.[1];
    const label = b.match(/\blabel:\s*"([^"]+)"/)?.[1];
    const severity = b.match(/\bseverity:\s*"(major|minor)"/)?.[1];
    const cue = b.match(/\bcue:\s*"([^"]+)"/)?.[1];
    if (!id || !label || !severity || !cue) return [];
    return [{ exercise, fault: id, label, severity, cue }];
  });
}

const faults = readdirSync(EXERCISE_DIR)
  .filter((f) => f.endsWith(".ts") && f !== "index.ts" && f !== "types.ts")
  .flatMap(faultsOf)
  .filter((f) => f.exercise);

console.log(`Đọc được ${faults.length} lỗi.`);

const PROMPT = (f) => `Bạn là huấn luyện viên gym người Việt. Viết ${VARIANTS} câu nhắc ngắn, tự nhiên, đúng dấu tiếng Việt, mỗi câu dưới 15 từ, để người tập nghe lúc đang tập.
Bài: ${f.exercise}. Lỗi: ${f.label}. Gợi ý gốc: "${f.cue}".
Mỗi câu nói rõ bộ phận nào cần sửa và sửa thế nào. Không dùng tiếng Anh, không hỏi lại, không thêm lời chào.
Trả về JSON: {"variants": ["...", "...", "..."]}`;

async function ask(prompt) {
  // Khoá đi trong header, không nằm trên URL để không lọt vào log
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": KEY },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json", temperature: 0.7 },
    }),
  });
  if (!res.ok) throw new Error(`Gemini trả lỗi ${res.status}`);
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  const parsed = JSON.parse(text);
  if (!Array.isArray(parsed.variants)) throw new Error("Sai định dạng");
  return parsed.variants.map((v) => String(v).trim()).filter((v) => v.length > 0 && v.length <= 120);
}

const cues = {};
for (const f of faults) {
  const key = `${f.exercise}:${f.fault}`;
  try {
    const variants = await ask(PROMPT(f));
    if (variants.length === 0) throw new Error("không có câu hợp lệ");
    cues[key] = variants;
    console.log(`OK ${key}: ${variants.length} câu`);
  } catch (e) {
    console.log(`BỎ QUA ${key}: ${e.message}`);
  }
}

writeFileSync(OUT, JSON.stringify({ version: 1, model: MODEL, generatedAt: new Date().toISOString(), cues }, null, 2) + "\n");
console.log(`Đã ghi ${Object.keys(cues).length}/${faults.length} lỗi vào ${OUT}`);
