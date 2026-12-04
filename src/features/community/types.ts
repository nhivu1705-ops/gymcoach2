import type { Question } from "@/lib/community/qa";

/** Gọi API cộng đồng. Trả về dữ liệu hoặc thông báo lỗi tiếng Việt từ máy chủ. */
export async function api<T>(path: string, init?: RequestInit): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  try {
    const res = await fetch(path, {
      ...init,
      cache: "no-store",
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
    const data = (await res.json().catch(() => ({}))) as T & { error?: string };
    if (!res.ok) return { ok: false, error: data.error ?? `Lỗi ${res.status}` };
    return { ok: true, data };
  } catch {
    return { ok: false, error: "Không kết nối được. Thử lại sau." };
  }
}

export type { Question };
