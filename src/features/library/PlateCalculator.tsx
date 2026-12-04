"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { platesPerSide } from "@/lib/session/plates";

const BARS = [20, 15, 10] as const;

// Nhập tổng tải, app cho biết mỗi bên cần những đĩa nào.
export function PlateCalculator() {
  const [target, setTarget] = useState("60");
  const [bar, setBar] = useState<(typeof BARS)[number]>(20);
  const value = Number(target.replace(",", "."));
  const valid = Number.isFinite(value) && value >= 0 && value <= 500;
  const result = useMemo(() => (valid ? platesPerSide(value, bar) : null), [valid, value, bar]);

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Máy tính đĩa tạ</div>
        <p className="mt-1 text-sm text-muted">Nhập tổng tải trên thanh, app cho biết mỗi bên gắn những đĩa nào.</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Tổng tải (kg)
          <input inputMode="decimal" value={target} onChange={(e) => setTarget(e.target.value)} className="rounded-xl border border-border bg-surface-2 px-4 py-3 text-base text-text outline-none focus:border-accent" />
        </label>
        <div className="flex flex-col gap-1.5 text-sm font-semibold">
          Thanh tạ (kg)
          <div role="radiogroup" aria-label="Khối lượng thanh tạ" className="grid grid-cols-3 gap-1">
            {BARS.map((b) => (
              <button
                key={b}
                type="button"
                role="radio"
                aria-checked={bar === b}
                onClick={() => setBar(b)}
                className={`rounded-xl border px-2 py-3 text-sm font-bold ${bar === b ? "border-text bg-text text-bg" : "border-white/10 text-muted hover:text-text"}`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>
      </div>

      {!valid && <p className="text-sm text-danger">Nhập số kg từ 0 đến 500.</p>}
      {result && valid && (
        <div className="flex flex-col gap-3">
          {result.perSide.length === 0 ? (
            <p className="text-sm text-muted">Chỉ có thanh tạ, không cần thêm đĩa.</p>
          ) : (
            <div className="flex flex-wrap gap-2" aria-label="Đĩa cho mỗi bên">
              {result.perSide.map((p, i) => (
                <span key={i} className="rounded-xl border border-accent/40 bg-accent/10 px-3 py-2 text-sm font-black text-accent">
                  {p} kg
                </span>
              ))}
            </div>
          )}
          <p className="text-sm text-muted">
            Mỗi bên: {result.perSide.length ? result.perSide.join(" + ") : "không có đĩa"} kg. Đặt được {result.achievedKg} kg
            {result.leftoverKg > 0 ? `, thiếu ${result.leftoverKg} kg vì không đủ đĩa nhỏ` : ""}.
          </p>
        </div>
      )}
    </Card>
  );
}
