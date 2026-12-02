import type { Exercise, MuscleGroup } from "@/types/exercise";

/** Bỏ dấu tiếng Việt và chữ hoa để tìm kiếm: "chong day" khớp "Chống đẩy". */
export function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .trim();
}

export interface LibraryQuery {
  query: string;
  group: MuscleGroup | "all";
}

export function filterExercises(list: readonly Exercise[], q: LibraryQuery): Exercise[] {
  const needle = normalize(q.query);
  return list.filter((e) => {
    if (q.group !== "all" && e.group !== q.group) return false;
    if (!needle) return true;
    const haystack = normalize([e.nameVi, e.nameEn, ...e.primary, ...e.secondary].join(" "));
    return haystack.includes(needle);
  });
}

export function findExercise(list: readonly Exercise[], id: string): Exercise | undefined {
  return list.find((e) => e.id === id);
}
