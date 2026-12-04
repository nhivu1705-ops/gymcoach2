import { AdminScreen } from "@/features/admin/AdminScreen";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminOverviewPage() {
  return <AdminScreen tab="overview" />;
}
