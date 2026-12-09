import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Geist_Mono } from "next/font/google";
import { AppShell } from "@/components/layout/AppShell";
import { PwaRegister } from "@/components/PwaRegister";
import { SyncBridge } from "@/features/auth/SyncBridge";
import { LocaleProvider } from "@/features/i18n/LocaleProvider";
import "./globals.css";

// Be Vietnam Pro được thiết kế cho tiếng Việt: dấu cao, chữ to vừa, dễ đọc trên điện thoại
const beVietnam = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800", "900"],
});
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "GymCoach AI", template: "%s · GymCoach" },
  description: "Huấn luyện viên AI tập gym tại nhà: đếm rep, sửa tư thế, thực đơn và dinh dưỡng.",
  applicationName: "GymCoach AI",
  // iPhone: mở như ứng dụng riêng khi thêm vào màn hình chính
  appleWebApp: { capable: true, title: "GymCoach", statusBarStyle: "black-translucent" },
  icons: {
    icon: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0b0d",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${beVietnam.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full">
        <LocaleProvider>
          <AppShell>{children}</AppShell>
        </LocaleProvider>
        <PwaRegister />
        <SyncBridge />
      </body>
    </html>
  );
}
