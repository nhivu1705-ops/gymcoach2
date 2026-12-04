export type NavIconName = "home" | "coach" | "library" | "nutrition" | "progress" | "chat" | "users" | "rules";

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
  { href: "/community", label: "Hỏi đáp", short: "Hỏi đáp", icon: "users", mobile: false },
];

/** Thanh điều hướng khi đăng nhập bằng tài khoản quản trị: chỉ các mục quản trị. */
export const ADMIN_NAV_ITEMS: readonly NavItem[] = [
  { href: "/admin", label: "Tổng quan", short: "Tổng quan", icon: "home", mobile: true },
  { href: "/admin/users", label: "Người dùng", short: "Người dùng", icon: "users", mobile: true },
  { href: "/admin/usage", label: "Dùng AI", short: "Dùng AI", icon: "progress", mobile: true },
  { href: "/admin/rules", label: "Quy tắc trả lời", short: "Quy tắc", icon: "rules", mobile: true },
  { href: "/admin/questions", label: "Câu hỏi hay gặp", short: "Câu hỏi", icon: "chat", mobile: false },
  { href: "/admin/exercises", label: "Bài tập AI", short: "Bài tập", icon: "coach", mobile: true },
  { href: "/admin/settings", label: "Cài đặt", short: "Cài đặt", icon: "rules", mobile: false },
];
