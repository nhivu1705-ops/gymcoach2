import type { Question } from "@/lib/community/qa";
import type { ApiErr } from "@/features/i18n/api-error";

export type ApiResult<T> = { ok: true; data: T } | { ok: false; err: ApiErr };

/** Gọi API cộng đồng. Lỗi trả về dạng ApiErr để giao diện dịch theo ngôn ngữ đang chọn. */
export async function api<T>(path: string, init?: RequestInit): Promise<ApiResult<T>> {
  try {
    const res = await fetch(path, {
      ...init,
      cache: "no-store",
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
    const data = (await res.json().catch(() => ({}))) as T & ApiErr;
    if (!res.ok) {
      const err: ApiErr = data.error || data.errorKey ? data : { errorKey: "api.e.status", errorVars: { status: res.status } };
      return { ok: false, err };
    }
    return { ok: true, data };
  } catch {
    return { ok: false, err: { errorKey: "api.e.network" } };
  }
}

export type { Question };
