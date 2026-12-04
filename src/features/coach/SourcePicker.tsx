"use client";

import type { SourceChoice } from "./CameraStage";
import { Card } from "@/components/ui/Card";

interface Props {
  onPick: (c: SourceChoice) => void;
}

// Chọn nguồn hình trước khi vào vị trí: webcam hoặc một video có sẵn để thử nghiệm
export function SourcePicker({ onPick }: Props) {
  return (
    <div className="mx-auto grid w-full max-w-md gap-3">
      <Card className="flex flex-col gap-3">
        <div>
          <div className="font-bold">Mở webcam</div>
          <p className="mt-1 text-sm text-muted">Tập trực tiếp. Video chỉ xử lý trong trình duyệt của bạn.</p>
        </div>
        <button
          type="button"
          onClick={() => onPick({ kind: "camera", facing: "user" })}
          className="rounded-full bg-accent px-4 py-3 text-sm font-black text-accent-ink"
        >
          Mở camera trước
        </button>
      </Card>

      <Card className="flex flex-col gap-3">
        <div>
          <div className="font-bold">Thử bằng video có sẵn</div>
          <p className="mt-1 text-sm text-muted">
            Chọn file mp4 hoặc mov đã quay. Video sẽ lặp lại để bạn kiểm tra ngưỡng góc không cần tập thật.
          </p>
        </div>
        <label className="cursor-pointer rounded-xl border border-border bg-surface-2 px-4 py-3 text-center text-sm font-semibold hover:border-accent">
          Chọn file video
          <input
            type="file"
            accept="video/mp4,video/quicktime,video/*"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onPick({ kind: "file", file });
              e.target.value = "";
            }}
          />
        </label>
      </Card>
    </div>
  );
}
