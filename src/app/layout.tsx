import type { Metadata, Viewport } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { AppShell } from "@/components/layout/AppShell";
import { PwaRegister } from "@/components/PwaRegister";
import { SyncBridge } from "@/features/auth/SyncBridge";
import { LocaleProvider } from "@/features/i18n/LocaleProvider";
import "./globals.css";

// Plus Jakarta Sans có đủ dấu tiếng Việt và nét dày, hợp tiêu đề kiểu thể thao
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin", "vietnamese"] });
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
    <html lang="vi" className={`${jakarta.variable} ${geistMono.variable} h-full antialiased`}>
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
