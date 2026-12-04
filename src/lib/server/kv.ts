// Kết nối kho dữ liệu Upstash (Redis) qua REST, chỉ dùng trên máy chủ. Không có biến môi trường thì báo rõ lỗi.
export function kvReady(): boolean {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

export class KvUnavailable extends Error {
  constructor() {
    super("Chưa kết nối kho dữ liệu. Thêm Upstash Redis trong Vercel rồi Redeploy.");
  }
}

export async function kv(cmd: (string | number)[]): Promise<unknown> {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) throw new KvUnavailable();
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
    cache: "no-store",
  });
  const data = (await res.json()) as { result?: unknown; error?: string };
  if (!res.ok || data.error) throw new Error(data.error ?? `Kho dữ liệu trả lỗi ${res.status}`);
  return data.result;
}
