// Đưa tệp WASM và mô hình Pose vào public/ để app chạy hoàn toàn từ server của mình.
// Chạy tự động sau npm install; có thể chạy lại bằng: npm run sync:mediapipe
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const wasmSrc = join(root, "node_modules/@mediapipe/tasks-vision/wasm");
const wasmDst = join(root, "public/mediapipe/wasm");
const modelDst = join(root, "public/models/pose_landmarker_lite.task");
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";

if (existsSync(wasmSrc)) {
  mkdirSync(wasmDst, { recursive: true });
  cpSync(wasmSrc, wasmDst, { recursive: true });
  console.log("Đã sao chép WASM MediaPipe.");
} else {
  console.warn("Chưa có @mediapipe/tasks-vision. Chạy npm install trước.");
}

if (!existsSync(modelDst)) {
  mkdirSync(dirname(modelDst), { recursive: true });
  console.log("Đang tải mô hình Pose Landmarker (lần đầu)...");
  const res = await fetch(MODEL_URL);
  if (!res.ok) throw new Error(`Không tải được mô hình: HTTP ${res.status}`);
  writeFileSync(modelDst, Buffer.from(await res.arrayBuffer()));
  console.log("Đã lưu mô hình vào public/models.");
} else {
  console.log("Mô hình đã có sẵn.");
}
