import { NextResponse } from "next/server";
import { loadTuningFile } from "@/lib/server/tuning";

// Công khai: trình duyệt cần ngưỡng để đếm rep. Không chứa dữ liệu người dùng.
export async function GET() {
  const file = await loadTuningFile();
  return NextResponse.json(file, { headers: { "Cache-Control": "no-store" } });
}
