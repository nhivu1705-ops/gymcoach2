"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// /admin mở mục đầu tiên của khu quản trị
export default function AdminIndex() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/admin/users");
  }, [router]);
  return <div className="p-8 text-sm text-muted">Đang mở khu quản trị…</div>;
}
