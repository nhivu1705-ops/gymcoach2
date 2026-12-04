// Rung phản hồi khi tập: rep chuẩn là một nhịp ngắn, cảnh báo form là hai nhịp. Hàm thuần, không đụng navigator.
export type HapticKind = "repSuccess" | "formWarning";

export function hapticPattern(kind: HapticKind): number[] {
  return kind === "repSuccess" ? [40] : [60, 40, 60];
}
