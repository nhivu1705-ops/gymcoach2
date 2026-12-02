"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type Facing = "user" | "environment";

/**
 * Nguồn hình: webcam (trước/sau) hoặc một tệp video. Video không rời trình duyệt.
 * Mọi lời gọi trình duyệt đều bọc try/catch vì quyền camera có thể bị từ chối.
 */
export function useVideoSource() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const urlRef = useRef<string | null>(null);
  const [kind, setKind] = useState<"camera" | "file" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    const v = videoRef.current;
    if (v) {
      v.pause();
      v.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(
    async (facing: Facing) => {
      stop();
      setError(null);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing, width: { ideal: 960 }, height: { ideal: 1280 } },
          audio: false,
        });
        const v = videoRef.current;
        if (!v) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        v.srcObject = stream;
        v.muted = true;
        await v.play();
        setKind("camera");
      } catch {
        setKind(null);
        setError("Không mở được camera. Hãy cấp quyền camera, hoặc thử bằng video có sẵn.");
      }
    },
    [stop],
  );

  const loadFile = useCallback(
    (file: File) => {
      stop();
      setError(null);
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const url = URL.createObjectURL(file);
      urlRef.current = url;
      const v = videoRef.current;
      if (!v) return;
      v.src = url;
      v.loop = true;
      v.muted = true;
      setKind("file");
    },
    [stop],
  );

  // Phát lại video từ đầu (dùng khi bắt đầu mỗi hiệp)
  const restartFile = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    v.play().catch(() => {});
  }, []);

  useEffect(() => {
    return () => {
      stop();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, [stop]);

  return { videoRef, kind, error, startCamera, loadFile, restartFile, stop };
}
