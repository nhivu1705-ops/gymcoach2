import { NextResponse } from "next/server";
import { BASE_EXERCISES, type ExerciseId } from "@/lib/pose/exercises";
import { validateTuningFile } from "@/lib/pose/tuning";
import { issueVi } from "@/lib/pose/issue";
import { isAdminRequest } from "@/lib/server/admin-auth";
import { loadTuningFile, saveTuningFile } from "@/lib/server/tuning";
import { kvReady } from "@/lib/server/kv";
import { adminError } from "@/lib/server/admin-error";

// Mặc định trong code để admin so sánh và khôi phục. Chỉ gửi tên, ngưỡng và tên lỗi, không gửi hàm.
function defaultsView() {
  return (Object.keys(BASE_EXERCISES) as ExerciseId[]).map((id) => {
    const c = BASE_EXERCISES[id];
    return {
      id,
      name: c.name,
      mode: c.mode ?? "reps",
      descendBelow: c.descendBelow,
      ascendAbove: c.ascendAbove,
      goalAngle: c.goalAngle,
      faults: c.faults.map((f) => ({ id: f.id, label: f.label, metric: f.metric, when: f.when, threshold: f.threshold, cue: f.cue })),
    };
  });
}

export async function GET(req: Request) {
  if (!isAdminRequest(req)) return adminError("adm.e.auth", 401);
  const file = await loadTuningFile();
  return NextResponse.json({ file, defaults: defaultsView(), kvReady: kvReady() });
}

export async function PUT(req: Request) {
  if (!isAdminRequest(req)) return adminError("adm.e.auth", 401);
  if (!kvReady()) return adminError("adm.e.kvTuning", 503);
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return adminError("adm.e.badFormat", 400);
  }
  const checked = validateTuningFile(body, BASE_EXERCISES);
  if (!checked.ok) return NextResponse.json({ error: checked.errors.map(issueVi).join(" "), issues: checked.errors }, { status: 400 });
  try {
    await saveTuningFile(checked.file);
    return NextResponse.json({ ok: true, file: checked.file });
  } catch {
    return adminError("adm.e.saveTuning", 502);
  }
}
