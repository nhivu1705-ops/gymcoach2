export type NavIconName = "home" | "coach" | "library" | "nutrition" | "progress" | "chat";

export type NavItem = {
  href: string;
  label: string;
  /** Chữ ngắn cho bottom nav trên điện thoại. */
  short: string;
  icon: NavIconName;
  /** Hiện trên thanh dưới điện thoại. Các mục còn lại chỉ có trên sidebar. */
  mobile: boolean;
};

export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/", label: "Tổng quan", short: "Tổng quan", icon: "home", mobile: true },
  { href: "/coach", label: "AI Tập Luyện", short: "Tập", icon: "coach", mobile: true },
  { href: "/library", label: "Thư Viện", short: "Thư viện", icon: "library", mobile: true },
  { href: "/nutrition", label: "Thực Đơn", short: "Thực đơn", icon: "nutrition", mobile: true },
  { href: "/progress", label: "Tiến Độ", short: "Tiến độ", icon: "progress", mobile: true },
  { href: "/chat", label: "Chat với PT", short: "Chat", icon: "chat", mobile: false },
];
