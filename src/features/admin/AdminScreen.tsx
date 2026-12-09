"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { useMe } from "@/features/auth/useMe";
import { SESSION_CHANGED } from "@/features/auth/SyncBridge";
import { OverviewPanel } from "./OverviewPanel";
import { SettingsPanel } from "./SettingsPanel";
import { ExerciseTuningPanel } from "./ExerciseTuningPanel";
import { CommunityPanel } from "./CommunityPanel";
import { PtInboxPanel } from "./PtInboxPanel";
import { QuestionsPanel, RulesEditor, UsagePanel, UsersPanel, type AdminTab } from "./AdminApp";

const SECTIONS: { tab: AdminTab; href: string; label: string; title: string; description: string }[] = [
  { tab: "overview", href: "/admin", label: "Tổng quan", title: "Tổng quan", description: "Số liệu hôm nay và những việc cần chú ý." },
  { tab: "users", href: "/admin/users", label: "Người dùng", title: "Người dùng", description: "Danh sách tài khoản. Chỉ xem tóm tắt, không xem mật khẩu." },
  { tab: "usage", href: "/admin/usage", label: "Dùng AI", title: "Dùng AI và chi phí", description: "Lượt chat, lượt chụp ảnh, lỗi và thời gian phản hồi." },
  { tab: "rules", href: "/admin/rules", label: "Quy tắc", title: "Quy tắc trả lời tự động", description: "Các câu trả lời không cần gọi AI." },
  { tab: "questions", href: "/admin/questions", label: "Câu hỏi", title: "Câu hỏi hay gặp", description: "Câu hỏi đã bỏ dấu, không có tên hay mã người dùng." },
  { tab: "ptchat", href: "/admin/pt-chat", label: "Chat PT", title: "Chat với PT", description: "Người dùng nhắn PT thật. Trả lời tại đây, người dùng sẽ thấy trong ứng dụng." },
  { tab: "community", href: "/admin/community", label: "Cộng đồng", title: "Kiểm duyệt cộng đồng", description: "Bài bị báo cáo hoặc đang ẩn. Xử lý tại đây, không cần vào database." },
  { tab: "exercises", href: "/admin/exercises", label: "Bài tập AI", title: "Bài tập AI và ngưỡng góc", description: "Chỉnh ngưỡng đếm rep, ngưỡng lỗi và bật/tắt từng bài. Lưu xong dùng cho buổi tập kế tiếp." },
  { tab: "settings", href: "/admin/settings", label: "Cài đặt", title: "Bật/tắt tính năng", description: "Công tắc và giới hạn có hiệu lực ngay, không cần deploy lại." },
];

// Nhóm mục để người quản trị tìm nhanh: theo dõi, xử lý nội dung, rồi cấu hình hệ thống.
const ADMIN_GROUPS: { label: string; tabs: AdminTab[] }[] = [
  { label: "Theo dõi", tabs: ["overview", "users", "usage", "questions"] },
  { label: "Nội dung", tabs: ["ptchat", "community", "rules"] },
  { label: "Hệ thống", tabs: ["exercises", "settings"] },
];

// Khung khu quản trị: chỉ hiện cho tài khoản admin. Người thường thấy thông báo và nút đăng nhập.
export function AdminScreen({ tab }: { tab: AdminTab }) {
  const me = useMe();
  const router = useRouter();

  if (me.state === "loading") return <PageHeader eyebrow="Admin" title="Đang kiểm tra…" />;
  if (me.state !== "admin") {
    return (
      <>
        <PageHeader eyebrow="Admin" title="Chỉ dành cho quản trị viên" />
        <div className="p-5 md:p-8">
          <Card className="flex flex-col gap-3">
            <p className="text-sm text-muted">Đăng nhập bằng tài khoản quản trị để vào khu này.</p>
            <Link href="/auth" className="w-fit rounded-full bg-accent px-5 py-2.5 text-sm font-black text-accent-ink">Đăng nhập</Link>
          </Card>
        </div>
      </>
    );
  }

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.dispatchEvent(new Event(SESSION_CHANGED));
    router.push("/auth");
    router.refresh();
  };

  const current = SECTIONS.find((s) => s.tab === tab) ?? SECTIONS[0];

  return (
    <>
      <PageHeader
        eyebrow={`Quản trị · ${me.email}`}
        title={current.title}
        description={current.description}
        action={
          <button type="button" onClick={logout} className="rounded-full border border-border px-4 py-2 text-sm font-bold text-muted hover:text-text">
            Đăng xuất
          </button>
        }
      />
      <div className="flex flex-col gap-5 p-5 md:p-8">
        <nav aria-label="Mục quản trị" className="flex flex-col gap-3">
          {ADMIN_GROUPS.map((g) => (
            <div key={g.label} className="flex flex-wrap items-center gap-2">
              <span className="w-full text-[11px] font-bold uppercase tracking-[0.2em] text-muted md:w-24 md:shrink-0">{g.label}</span>
              {g.tabs.map((tabKey) => {
                const s = SECTIONS.find((x) => x.tab === tabKey);
                if (!s) return null;
                const active = s.tab === tab;
                return (
                  <Link
                    key={s.tab}
                    href={s.href}
                    aria-current={active ? "page" : undefined}
                    className={`shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition-colors ${
                      active ? "border-accent bg-accent text-accent-ink" : "border-border bg-card text-muted hover:border-accent/50 hover:text-text"
                    }`}
                  >
                    {s.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        {tab === "overview" && <OverviewPanel />}
        {tab === "users" && <UsersPanel />}
        {tab === "rules" && <RulesEditor />}
        {tab === "questions" && <QuestionsPanel />}
        {tab === "usage" && <UsagePanel />}
        {tab === "settings" && <SettingsPanel />}
        {tab === "exercises" && <ExerciseTuningPanel />}
        {tab === "community" && <CommunityPanel />}
        {tab === "ptchat" && <PtInboxPanel />}
      </div>
    </>
  );
}
