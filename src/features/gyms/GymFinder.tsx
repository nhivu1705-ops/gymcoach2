"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { gymSearchUrl, GYM_AREA_MAX } from "@/lib/gyms/maps";

// Không lưu khu vực vào máy: người dùng nhập lại mỗi lần, và link mở trực tiếp Google Maps.
export function GymFinder() {
  const [area, setArea] = useState("");
  const url = gymSearchUrl(area);

  return (
    <>
      <PageHeader title="Phòng tập gần bạn" description="Nhập khu vực bạn thường tập. Google Maps sẽ mở danh sách phòng gym gần đó, kèm đường đi và giờ mở cửa." />
      <div className="flex flex-col gap-6 p-5 md:p-8">
        <Card className="flex flex-col gap-4">
          <label htmlFor="gym-area" className="text-sm font-bold">
            Khu vực hoặc địa chỉ
          </label>
          <input
            id="gym-area"
            value={area}
            maxLength={GYM_AREA_MAX}
            onChange={(e) => setArea(e.target.value)}
            placeholder="Ví dụ: Cầu Giấy, Hà Nội"
            className="tap-target rounded-xl border border-border bg-surface-2 px-4 text-text placeholder:text-muted"
          />
          {url ? (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="tap-target inline-flex items-center justify-center rounded-xl bg-cta px-4 font-bold text-cta-ink"
            >
              Mở Google Maps
            </a>
          ) : (
            <p className="text-sm text-muted">Nhập khu vực để tạo đường dẫn tìm kiếm.</p>
          )}
        </Card>
        <p className="text-xs text-muted">Kết quả và thông tin phòng tập do Google Maps cung cấp. GymCoach không lưu vị trí của bạn.</p>
      </div>
    </>
  );
}
