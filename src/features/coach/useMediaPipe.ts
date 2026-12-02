"use client";

import { useEffect, useState } from "react";
import type { PoseLandmarker as PoseLandmarkerT } from "@mediapipe/tasks-vision";

export type ModelState =
  | { status: "loading" }
  | { status: "ready"; landmarker: PoseLandmarkerT }
  | { status: "error"; message: string };

// Lấy từ /public/mediapipe (cùng domain): không gọi CDN ngoài, không phụ thuộc mạng bên thứ ba.
const WASM_PATH = "/mediapipe/wasm";
const MODEL_PATH = "/models/pose_landmarker_lite.task";

/** Tải Pose Landmarker chỉ ở trình duyệt. Thử GPU trước, lỗi thì rơi về CPU. */
export function usePoseLandmarker(): ModelState {
  const [state, setState] = useState<ModelState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    let created: PoseLandmarkerT | null = null;

    (async () => {
      try {
        const { FilesetResolver, PoseLandmarker } = await import("@mediapipe/tasks-vision");
        const vision = await FilesetResolver.forVisionTasks(WASM_PATH);
        const common = {
          runningMode: "VIDEO" as const,
          numPoses: 1,
          minPoseDetectionConfidence: 0.5,
          minPosePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        };
        let landmarker: PoseLandmarkerT;
        try {
          landmarker = await PoseLandmarker.createFromOptions(vision, {
            baseOptions: { modelAssetPath: MODEL_PATH, delegate: "GPU" },
            ...common,
          });
        } catch {
          landmarker = await PoseLandmarker.createFromOptions(vision, {
            baseOptions: { modelAssetPath: MODEL_PATH, delegate: "CPU" },
            ...common,
          });
        }
        if (cancelled) {
          landmarker.close();
          return;
        }
        created = landmarker;
        setState({ status: "ready", landmarker });
      } catch (e) {
        console.error(e);
        if (!cancelled) {
          setState({ status: "error", message: "Không tải được mô hình AI. Kiểm tra trình duyệt có hỗ trợ WebAssembly không." });
        }
      }
    })();

    return () => {
      cancelled = true;
      created?.close();
    };
  }, []);

  return state;
}
