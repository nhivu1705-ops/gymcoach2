// Đánh giá nhận diện bài trên dữ liệu EC3D đã xuất sang landmark 2D (xem docs/form-eval-ec3d.md).
// Chỉ chạy khi EC3D_CLIPS trỏ tới file JSON; bình thường bị bỏ qua để test không phụ thuộc dữ liệu ngoài.
import { readFileSync, writeFileSync } from "node:fs";
import { describe, it } from "vitest";
import { detectExercise, scoreExercise } from "@/lib/pose/detect-exercise";
import { EXERCISES } from "@/lib/pose/exercises";
import type { ExerciseConfig } from "@/lib/pose/exercises/types";
import type { Landmarks } from "@/lib/pose/landmarks";
import type { Point } from "@/lib/pose/math";

interface Clip { ex: string; err: string; subj: string; frames: number[][][] }

const CLIPS = process.env.EC3D_CLIPS;
const OUT = process.env.EC3D_OUT;

describe.skipIf(!CLIPS)("nhận diện bài trên EC3D", () => {
  it("in ma trận nhầm lẫn", () => {
    const clips = JSON.parse(readFileSync(CLIPS!, "utf8")) as Clip[];
    const candidates = Object.values(EXERCISES).filter((e): e is ExerciseConfig => e.mode !== "hold");
    const rows: string[] = [];
    const tally: Record<string, Record<string, number>> = {};
    for (const c of clips) {
      const frames = c.frames.map((lm) => lm.map(([x, y, v]) => ({ x, y, visibility: v }) as Point) as Landmarks);
      const hit = detectExercise(frames, candidates);
      const pred = hit?.id ?? "null";
      tally[c.ex] ??= {};
      tally[c.ex][pred] = (tally[c.ex][pred] ?? 0) + 1;
      const sq = EXERCISES.squat as ExerciseConfig;
      const sc = scoreExercise(frames, sq);
      rows.push(`${c.ex}\t${c.err}\t${c.subj}\t${pred}\t${hit?.cycles ?? "-"}\tsquat:${JSON.stringify(sc)}\tframes=${frames.length}`);
    }
    const summary = Object.entries(tally).map(([ex, p]) => `${ex}: ${JSON.stringify(p)}`).join("\n");
    if (OUT) writeFileSync(OUT, rows.join("\n") + "\n" + summary + "\n");
    console.log(summary);
  });
});
