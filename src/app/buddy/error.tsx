"use client";

// Màn lỗi riêng cho Gym buddy: hiện thông báo và mã lỗi để dễ tìm nguyên nhân, thay vì trang lỗi chung của Next.js.
export default function BuddyError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex flex-col gap-4 p-5 md:p-8">
      <h2 className="text-xl font-black">Trang Gym buddy gặp lỗi</h2>
      <p className="text-sm text-muted">{error.message || "Không rõ nguyên nhân."}</p>
      {error.digest && <p className="text-xs text-muted">Mã lỗi: {error.digest}</p>}
      <button type="button" onClick={reset} className="tap-target self-start rounded-xl bg-cta px-5 font-bold text-cta-ink">
        Thử lại
      </button>
    </div>
  );
}
