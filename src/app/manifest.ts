import type { MetadataRoute } from "next";

// Manifest cho "Thêm vào màn hình chính": mở full-screen, không có thanh địa chỉ.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "GymCoach AI",
    short_name: "GymCoach",
    description: "Huấn luyện viên AI tập gym tại nhà: đếm rep, sửa tư thế, thực đơn và dinh dưỡng.",
    start_url: "/coach",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0a0b0d",
    theme_color: "#0a0b0d",
    lang: "vi",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
