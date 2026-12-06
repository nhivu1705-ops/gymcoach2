// Icon SVG tự vẽ, không kéo thư viện icon để giữ bundle nhỏ.
type Name = "home" | "coach" | "library" | "nutrition" | "progress" | "chat" | "users" | "rules" | "program" | "map" | "expert" | "pair";

const PATHS: Record<Name, string> = {
  coach: "M4 13c2-4 4-6 8-6s6 2 8 6M7 17l5-4 5 4M12 7V4",
  library: "M4 5h6v14H4zM14 5h6v14h-6z",
  nutrition: "M7 3v6a3 3 0 0 0 6 0V3M10 12v9M17 3c-2 2-2 7 0 9v9",
  progress: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  home: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
  chat: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z",
  pair: "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-2.5 2.2-4 5-4s5 1.5 5 4M11 20c0-2.5 2.2-4 5-4s5 1.5 5 4",
  map: "M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10zM12 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  expert: "M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z",
  users: "M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 19v-1.5a3.5 3.5 0 0 0-2.5-3.35M15 4.2a3.5 3.5 0 0 1 0 6.6",
  rules: "M5 4h14v16H5zM9 9h6M9 13h6M9 17h3",
  program: "M4 5h16v15H4zM4 10h16M9 3v4M15 3v4M8 14h2M12 14h2M8 17h2",
};

export function NavIcon({ name, className }: { name: Name; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
