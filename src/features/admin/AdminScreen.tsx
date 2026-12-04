"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { useMe } from "@/features/auth/useMe";
import { SESSION_CHANGED } from "@/features/auth/SyncBridge";
import { QuestionsPanel, RulesEditor, UsagePanel, UsersPanel, type AdminTab } from "./AdminApp";

const TITLES: Record<AdminTab, string> = {
  users: "Người dùng",
  rules: "Quy tắc trả lời tự động",
  questions: "Câu hỏi hay gặp",
  usage: "Nhu cầu và lỗi",
};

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

  return (
    <>
      <PageHeader
        eyebrow={`Quản trị · ${me.email}`}
        title={TITLES[tab]}
        description="Chỉ quản trị viên thấy khu này. Dữ liệu người dùng chỉ hiện tóm tắt, không hiện mật khẩu."
        action={
          <button type="button" onClick={logout} className="rounded-full border border-white/15 px-4 py-2 text-sm font-bold text-muted hover:text-text">
            Đăng xuất
          </button>
        }
      />
      <div className="flex flex-col gap-5 p-5 md:p-8">
        {tab === "users" && <UsersPanel />}
        {tab === "rules" && <RulesEditor />}
        {tab === "questions" && <QuestionsPanel />}
        {tab === "usage" && <UsagePanel />}
      </div>
    </>
  );
}
