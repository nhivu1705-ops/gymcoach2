import type { ReactNode } from "react";

// Một mục lớn của trang: tiêu đề, một dòng mô tả, rồi các thẻ bên trong.
// Dùng chung để Tổng quan và Tiến độ có cùng nhịp đọc.
export function Section({ id, title, hint, children }: { id: string; title: string; hint: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1 border-b border-border pb-3">
        <h2 id={id} className="text-lg font-black tracking-tight">
          {title}
        </h2>
        <p className="text-sm text-muted">{hint}</p>
      </div>
      {children}
    </section>
  );
}
