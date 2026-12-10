import type { MessageKey } from "@/lib/i18n/i18n";

export type NavIconName = "home" | "coach" | "library" | "nutrition" | "progress" | "chat" | "users" | "rules" | "program" | "map" | "expert" | "pair";

export type NavItem = {
  href: string;
  /** Khoá chữ đầy đủ, dịch qua useLocale().t */
  label: MessageKey;
  /** Khoá chữ ngắn cho bottom nav trên điện thoại. */
  short: MessageKey;
  icon: NavIconName;
  /** Hiện trên thanh dưới điện thoại. Các mục còn lại chỉ có trên sidebar. */
  mobile: boolean;
  /** Nhóm trên sidebar, hiện tiêu đề cho từng nhóm. Không có nhóm thì hiện phẳng (khu quản trị). */
  group?: MessageKey;
};

export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/", label: "nav.home", short: "nav.short.home", icon: "home", mobile: true, group: "nav.group.today" },
  { href: "/coach", label: "nav.coach", short: "nav.short.coach", icon: "coach", mobile: true, group: "nav.group.train" },
  { href: "/library", label: "nav.library", short: "nav.short.library", icon: "library", mobile: true, group: "nav.group.train" },
  { href: "/lo-trinh", label: "nav.program", short: "nav.short.program", icon: "program", mobile: true, group: "nav.group.train" },
  { href: "/nutrition", label: "nav.nutrition", short: "nav.short.nutrition", icon: "nutrition", mobile: true, group: "nav.group.track" },
  { href: "/progress", label: "nav.progress", short: "nav.short.progress", icon: "progress", mobile: true, group: "nav.group.track" },
  { href: "/chat", label: "nav.chat", short: "nav.short.chat", icon: "chat", mobile: false, group: "nav.group.more" },
  { href: "/community", label: "nav.community", short: "nav.short.community", icon: "users", mobile: false, group: "nav.group.more" },
  { href: "/gyms", label: "nav.gyms", short: "nav.gyms", icon: "map", mobile: false, group: "nav.group.more" },
  { href: "/buddy", label: "nav.buddy", short: "nav.buddy", icon: "pair", mobile: false, group: "nav.group.more" },
  { href: "/settings", label: "nav.settings", short: "nav.settings", icon: "rules", mobile: false, group: "nav.group.more" },
];

/** Thanh điều hướng khi đăng nhập bằng tài khoản quản trị: chỉ các mục quản trị. */
export const ADMIN_NAV_ITEMS: readonly NavItem[] = [
  { href: "/admin", label: "nav.home", short: "nav.short.home", icon: "home", mobile: true },
  { href: "/admin/users", label: "admin.nav.users", short: "admin.short.users", icon: "users", mobile: true },
  { href: "/admin/usage", label: "admin.nav.usage", short: "admin.short.usage", icon: "progress", mobile: true },
  { href: "/admin/rules", label: "admin.nav.rules", short: "admin.short.rules", icon: "rules", mobile: true },
  { href: "/admin/questions", label: "admin.nav.questions", short: "admin.nav.questions", icon: "chat", mobile: false },
  { href: "/admin/exercises", label: "admin.nav.exercises", short: "admin.short.exercises", icon: "coach", mobile: true },
  { href: "/admin/settings", label: "admin.nav.settings", short: "admin.nav.settings", icon: "rules", mobile: false },
];
