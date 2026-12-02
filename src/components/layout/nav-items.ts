export type NavItem = {
  href: string;
  label: string;
  // Chữ ngắn cho bottom nav trên điện thoại
  short: string;
};

export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/coach", label: "AI Tập Luyện", short: "Tập" },
  { href: "/library", label: "Thư Viện", short: "Thư viện" },
  { href: "/nutrition", label: "Thực Đơn", short: "Thực đơn" },
  { href: "/progress", label: "Tiến Độ", short: "Tiến độ" },
];
