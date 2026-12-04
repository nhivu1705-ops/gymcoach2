// Khung chờ thay cho dòng chữ xám đơn lẻ: giữ bố cục gần giống trang thật để trang không "nhảy" khi tải xong.
export function LoadingPanel({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col">
      <header className="flex flex-col gap-3 border-b border-border px-5 py-6 md:px-8">
        <div className="h-3 w-20 animate-pulse rounded-full bg-surface-2" />
        <div className="h-8 w-48 animate-pulse rounded-xl bg-surface-2" />
        <p className="text-sm text-muted">{label}</p>
      </header>
      <div className="flex flex-col gap-5 p-5 md:p-8" aria-hidden>
        <div className="h-40 animate-pulse rounded-3xl border border-white/[0.08] bg-card" />
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="h-56 animate-pulse rounded-3xl border border-white/[0.08] bg-card" />
          <div className="h-56 animate-pulse rounded-3xl border border-white/[0.08] bg-card" />
        </div>
      </div>
    </div>
  );
}
