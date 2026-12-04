// Quét public/videos/<id>.mp4 rồi ghi src/data/demo-videos.generated.ts.
// Thêm video bài mới chỉ cần bỏ file vào public/videos với tên là id bài (ví dụ lunge.mp4), không cần sửa code.
// Chạy trước dev và build (xem package.json).
import { readdirSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const videoDir = join(root, "public", "videos");
const outFile = join(root, "src", "data", "demo-videos.generated.ts");

const ids = existsSync(videoDir)
  ? readdirSync(videoDir)
      .filter((f) => /^[a-z][a-z0-9-]*\.mp4$/.test(f))
      .map((f) => f.slice(0, -4))
      .sort()
  : [];

const entries = ids.map((id) => `  ${JSON.stringify(id)}: ${JSON.stringify(`/videos/${id}.mp4`)},`).join("\n");
const body = `// Tự sinh bởi scripts/sync-demo-videos.mjs. Không sửa tay.
export const GENERATED_DEMO_SRC: Readonly<Record<string, string>> = {
${entries}
};
`;

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, body, "utf8");
console.log(`demo videos: ${ids.length} (${ids.join(", ") || "chưa có"})`);
