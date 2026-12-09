"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { SectionTitle, StatTile } from "./AdminUI";
import type { Count, Insights } from "@/lib/admin/insights";

// Nhãn hiển thị cho các giá trị lưu trong dữ liệu. Giá trị lạ thì hiện nguyên văn.
const GOAL_LABEL: Record<string, string> = { base: "Cải thiện vóc dáng", fatloss: "Giảm cân", muscle: "Tăng cân và tăng cơ" };
const LEVEL_LABEL: Record<string, string> = { beginner: "Mới tập", intermediate: "Đã tập", advanced: "Nâng cao" };
const FREQ_LABEL: Record<string, string> = { "1-2": "1–2 buổi/tuần", "3-4": "3–4 buổi/tuần", "5+": "5 buổi trở lên" };
const INJURY_LABEL: Record<string, string> = { knee: "Đầu gối", wrist: "Cổ tay", lowerBack: "Lưng dưới", shoulder: "Vai" };
const label = (map: Record<string, string>, key: string) => map[key] ?? key;

function Bars({ rows, max, name }: { rows: { label: string; count: number }[]; max: number; name: string }) {
  if (rows.length === 0) return <p className="text-sm text-muted">Chưa có dữ liệu.</p>;
  return (
    <ul className="flex flex-col gap-2" aria-label={name}>
      {rows.map((r) => (
        <li key={r.label} className="flex flex-col gap-1">
          <div className="flex justify-between text-xs"><span className="font-semibold">{r.label}</span><span className="tabular-nums text-muted">{r.count}</span></div>
          <div className="h-2 rounded-full bg-surface-2">
            <div className="h-2 rounded-full bg-accent" style={{ width: `${max > 0 ? Math.round((r.count / max) * 100) : 0}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function CountList({ items, map, name }: { items: Count[]; map: Record<string, string>; name: string }) {
  const max = Math.max(0, ...items.map((i) => i.count));
  return <Bars name={name} max={max} rows={items.map((i) => ({ label: label(map, i.key), count: i.count }))} />;
}

// Số liệu tổng hợp: phễu chuyển đổi, phân bố người dùng, vùng đau, lỗi chat và chụp ảnh. Không có tên hay email.
export function InsightsPanel() {
  const [d, setD] = useState<Insights | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [updated, setUpdated] = useState<string | null>(null);
  useEffect(() => {
    fetch("/api/admin/insights", { cache: "no-store" })
      .then((r) => r.json())
      .then((x: Insights & { error?: string; kvReady?: boolean; updatedAt?: string }) => {
        if (x.error) return setErr(x.error);
        if (x.kvReady === false) return setErr("Chưa kết nối kho dữ liệu, số liệu đang trống.");
        setUpdated(x.updatedAt ?? null);
        setD(x);
      })
      .catch(() => setErr("Không tải được số liệu tổng hợp."));
  }, []);

  if (err) return <p className="text-sm text-danger">{err}</p>;
  if (!d) return <Card>Đang tải số liệu tổng hợp…</Card>;

  const top = d.funnel[0]?.count ?? 0;
  const [w0, w1] = d.photoWeeks;
  const trend = (a: number | null, b: number | null) => (a === null || b === null ? "—" : b === a ? "không đổi" : b > a ? `tăng ${b - a}s` : `giảm ${a - b}s`);

  return (
    <section aria-label="Số liệu chi tiết" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <SectionTitle>Số liệu chi tiết</SectionTitle>
        {updated && <span className="text-[11px] text-muted">Cập nhật lúc {new Date(updated).toLocaleTimeString("vi-VN")} · làm mới sau 5 phút</span>}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="flex flex-col gap-3">
          <h3 className="font-black">Phễu chuyển đổi</h3>
          <ul className="flex flex-col gap-3" aria-label="Phễu chuyển đổi">
            {d.funnel.map((s, i) => {
              const prev = i === 0 ? s.count : d.funnel[i - 1].count;
              const pctTotal = top > 0 ? Math.round((s.count / top) * 100) : 0;
              const pctPrev = i === 0 ? null : prev > 0 ? Math.round((s.count / prev) * 100) : 0;
              return (
                <li key={s.label} className="flex flex-col gap-1">
                  <div className="flex flex-wrap justify-between gap-2 text-sm">
                    <span className="font-semibold">{s.label}</span>
                    <span className="tabular-nums text-muted">
                      {s.count} · {pctTotal}% tổng{pctPrev !== null ? ` · ${pctPrev}% bước trước` : ""}
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-surface-2">
                    <div className="h-3 rounded-full bg-accent" style={{ width: `${pctTotal}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card className="flex flex-col gap-4">
          <h3 className="font-black">Người dùng theo mục tiêu, trình độ, số buổi</h3>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex flex-col gap-2"><SectionTitle>Mục tiêu</SectionTitle><CountList items={d.goals} map={GOAL_LABEL} name="Mục tiêu" /></div>
            <div className="flex flex-col gap-2"><SectionTitle>Trình độ</SectionTitle><CountList items={d.levels} map={LEVEL_LABEL} name="Trình độ" /></div>
            <div className="flex flex-col gap-2"><SectionTitle>Số buổi/tuần</SectionTitle><CountList items={d.frequency} map={FREQ_LABEL} name="Số buổi mỗi tuần" /></div>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="flex flex-col gap-3">
          <h3 className="font-black">Vùng đau khai báo</h3>
          <p className="text-xs text-muted">Một người khai nhiều vùng thì được đếm ở từng vùng.</p>
          {d.injuries.length === 0 ? (
            <p className="text-sm text-muted">Chưa có ai khai báo vùng đau.</p>
          ) : (
            <ul className="flex flex-wrap gap-2" aria-label="Vùng đau">
              {d.injuries.map((i) => (
                <li key={i.key} className="rounded-full border border-border bg-surface-2 px-3 py-1.5 text-sm font-bold">
                  {label(INJURY_LABEL, i.key)} <span className="tabular-nums text-muted">· {i.count}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="flex flex-col gap-3">
          <h3 className="font-black">Chụp ảnh: so sánh hai tuần</h3>
          <div className="grid grid-cols-2 gap-3">
            <StatTile label={`${w0.label} · thành công`} value={w0.successPct !== null ? `${w0.successPct}%` : "—"} hint={`${w0.photos} lượt`} />
            <StatTile label={`${w1.label} · thành công`} value={w1.successPct !== null ? `${w1.successPct}%` : "—"} hint={`${w1.photos} lượt`} tone={w1.successPct !== null && w1.successPct < 80 ? "warn" : "accent"} />
          </div>
          <p className="text-sm text-muted">Thời gian phản hồi trung bình: {w0.avgSec ?? "—"}s → {w1.avgSec ?? "—"}s ({trend(w0.avgSec, w1.avgSec)}). Chat chưa được đo thời gian phản hồi.</p>
        </Card>
      </div>

      <Card className="flex flex-col gap-3">
        <h3 className="font-black">Lỗi chat theo ngày (14 ngày)</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead className="text-xs text-muted">
              <tr><th className="py-2 font-bold">Ngày</th><th className="py-2 text-right font-bold">Lượt chat</th><th className="py-2 text-right font-bold">Lỗi</th><th className="py-2 text-right font-bold">Tỷ lệ lỗi</th></tr>
            </thead>
            <tbody>
              {d.errorTrend.map((r) => (
                <tr key={r.date} className="border-t border-border">
                  <td className="py-2 tabular-nums">{r.date.slice(5)}</td>
                  <td className="py-2 text-right tabular-nums">{r.chats}</td>
                  <td className="py-2 text-right tabular-nums">{r.errors}</td>
                  <td className={`py-2 text-right font-bold tabular-nums ${r.errorPct !== null && r.errorPct >= 10 ? "text-warn" : ""}`}>{r.errorPct !== null ? `${r.errorPct}%` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </section>
  );
}
