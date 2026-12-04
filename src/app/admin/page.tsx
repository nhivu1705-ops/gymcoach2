import type { Metadata } from "next";
import { AdminApp } from "@/features/admin/AdminApp";

// Trang nội bộ: không xuất hiện trong menu và không để công cụ tìm kiếm lập chỉ mục.
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminPage() {
  return <AdminApp />;
}
