"use client";

import { useRef, useState } from "react";
import { Card } from "@/components/ui/Card";
import { useStoredValue } from "@/hooks/useStoredValue";
import { summarizeTrack, type TrackPoint } from "@/lib/cardio/activity";
import { CARDIO_KEY, isCardioList, saveCardio } from "@/lib/cardio/store";
import type { CardioActivity } from "@/lib/cardio/activity";
import { writeJSON } from "@/lib/storage";

const EMPTY: CardioActivity[] = [];

function num(el: Element, tag: string): number | null {
  const v = el.getElementsByTagName(tag)[0]?.textContent;
  const n = v === undefined || v === null ? NaN : Number(v);
  return Number.isFinite(n) ? n : null;
}

// Đọc điểm đường đi từ GPX (trkpt) hoặc TCX (Trackpoint) bằng DOM của trình duyệt
function pointsOf(xml: string): { name: string; points: TrackPoint[] } | null {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (doc.getElementsByTagName("parsererror").length) return null;
  const name = doc.getElementsByTagName("name")[0]?.textContent?.trim() ?? "";
  const gpx = Array.from(doc.getElementsByTagName("trkpt"));
  const tcx = Array.from(doc.getElementsByTagName("Trackpoint"));
  const points: TrackPoint[] = [];
  for (const el of gpx) {
    const lat = Number(el.getAttribute("lat"));
    const lon = Number(el.getAttribute("lon"));
    const time = el.getElementsByTagName("time")[0]?.textContent;
    if (Number.isFinite(lat) && Number.isFinite(lon)) points.push({ lat, lon, timeMs: time ? Date.parse(time) : undefined });
  }
  for (const el of tcx) {
    const pos = el.getElementsByTagName("Position")[0];
    const lat = pos ? num(pos, "LatitudeDegrees") : null;
    const lon = pos ? num(pos, "LongitudeDegrees") : null;
    const time = el.getElementsByTagName("Time")[0]?.textContent;
    if (lat !== null && lon !== null) points.push({ lat, lon, timeMs: time ? Date.parse(time) : undefined });
  }
  return { name, points };
}

// Nhập buổi chạy hoặc đạp xe từ file GPX/TCX. Xử lý ngay trên trình duyệt, không tải file lên đâu.
export function CardioCard() {
  const [list, setList] = useStoredValue<CardioActivity[]>(CARDIO_KEY, isCardioList, EMPTY);
  const [msg, setMsg] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const onFile = async (file: File) => {
    setMsg(null);
    try {
      const text = await file.text();
      const parsed = pointsOf(text);
      if (!parsed) return setMsg("File không đọc được. Chọn file GPX hoặc TCX xuất từ đồng hồ hoặc app chạy.");
      const activity = summarizeTrack(parsed.name || file.name.replace(/\.(gpx|tcx)$/i, ""), parsed.points, `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
      if (!activity) return setMsg("File có quá ít điểm đường đi để tính.");
      const next = [...list, activity];
      saveCardio(next);
      writeJSON(CARDIO_KEY, next.slice(-200));
      setList(next);
      setMsg(`Đã nhập: ${activity.name}, ${(activity.distanceM / 1000).toFixed(2)} km.`);
    } catch {
      setMsg("Không nhập được file này.");
    } finally {
      if (input.current) input.current.value = "";
    }
  };

  const remove = (id: string) => {
    const next = list.filter((a) => a.id !== id);
    saveCardio(next);
    setList(next);
  };

  const sorted = [...list].sort((a, b) => b.startedAt.localeCompare(a.startedAt));

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Chạy & đạp xe</div>
          <p className="mt-1 text-sm text-muted">Nhập file GPX hoặc TCX từ đồng hồ. Dữ liệu chỉ nằm trên thiết bị này.</p>
        </div>
        <label className="cursor-pointer rounded-full border border-accent/60 px-4 py-2 text-sm font-bold text-accent hover:bg-accent/10">
          Nhập file
          <input ref={input} type="file" accept=".gpx,.tcx" className="sr-only" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
        </label>
      </div>
      {msg && <p role="status" className="text-sm text-muted">{msg}</p>}
      {sorted.length === 0 ? (
        <p className="text-sm text-muted">Chưa có buổi chạy nào.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-white/[0.06]">
          {sorted.map((a) => {
            const min = Math.round(a.durationSec / 60);
            const pace = a.avgSpeed > 0 ? `${(1000 / a.avgSpeed / 60).toFixed(1)} phút/km` : "—";
            return (
              <li key={a.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <div className="truncate font-bold">{a.name}</div>
                  <div className="text-xs text-muted">{a.startedAt.slice(0, 10)} · {min} phút · {pace}</div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-lg font-black text-accent tabular-nums">{(a.distanceM / 1000).toFixed(2)} km</span>
                  <button type="button" onClick={() => remove(a.id)} className="text-xs font-semibold text-danger hover:underline">Xoá</button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
