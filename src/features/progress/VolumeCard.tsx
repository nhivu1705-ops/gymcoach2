"use client";

import { Card } from "@/components/ui/Card";
import { muscleHeatStats } from "@/lib/progress/heatmap";
import { BAND_LABEL, volumeBand, volumePct, VOLUME_LANDMARKS } from "@/lib/progress/volume";
import type { SessionRecord } from "@/lib/progress/history";

// Số hiệp mỗi nhóm cơ trong 7 ngày, so với các mốc MV, MEV, MAV, MRV
export function VolumeCard({ sessions, todayKey }: { sessions: readonly SessionRecord[]; todayKey: string }) {
  const stats = muscleHeatStats(sessions, todayKey, 7);
  return (
    <Card className="flex flex-col gap-4">
      <div>
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Khối lượng tuần này</div>
        <p className="mt-1 text-sm text-muted">
          Số hiệp mỗi nhóm cơ trong 7 ngày. Mốc: duy trì {VOLUME_LANDMARKS.MV}, phát triển {VOLUME_LANDMARKS.MEV}, tối ưu {VOLUME_LANDMARKS.MAV}, giới hạn {VOLUME_LANDMARKS.MRV}.
        </p>
      </div>
      <ul className="flex flex-col gap-3">
        {stats.map((s) => {
          const band = volumeBand(s.sets);
          return (
            <li key={s.id} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-bold">{s.label}</span>
                <span className="text-xs text-muted tabular-nums">{s.sets} hiệp · {BAND_LABEL[band]}</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={VOLUME_LANDMARKS.MRV} aria-valuenow={s.sets} aria-label={`Khối lượng ${s.label}`}>
                <div className={`h-full rounded-full ${band === "over-recovery" ? "bg-danger" : "bg-[image:var(--gradient-lime)]"}`} style={{ width: `${volumePct(s.sets)}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-muted">Ước lượng theo số hiệp của mọi bài có tác động vùng đó, không tách bài chính và bài phụ.</p>
    </Card>
  );
}
