// Icon SVG tự vẽ, không kéo thư viện icon để giữ bundle nhỏ.
type Name = "coach" | "library" | "nutrition" | "progress";

const PATHS: Record<Name, string> = {
  coach: "M4 13c2-4 4-6 8-6s6 2 8 6M7 17l5-4 5 4M12 7V4",
  library: "M4 5h6v14H4zM14 5h6v14h-6z",
  nutrition: "M7 3v6a3 3 0 0 0 6 0V3M10 12v9M17 3c-2 2-2 7 0 9v9",
  progress: "M4 20V10M10 20V4M16 20v-7M22 20H2",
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
