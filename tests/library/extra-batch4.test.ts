import { describe, expect, it } from "vitest";
import { EXERCISES } from "@/data/exercises";
import { FIGURES } from "@/data/figures";
import { BASE_EXERCISES } from "@/lib/pose/exercises";

const NEW_IDS = [
  "incline-dumbbell-press", "decline-push-up", "single-leg-rdl", "lateral-lunge",
  "front-raise", "rear-delt-fly", "cossack-squat", "dumbbell-side-bend",
];

describe("đợt bài IronM thứ 4", () => {
  it("mỗi bài mới có mặt, đánh dấu AI khớp cấu hình chấm form và có hướng dẫn đầy đủ", () => {
    for (const id of NEW_IDS) {
      const e = EXERCISES.find((x) => x.id === id);
      expect(e, id).toBeDefined();
      if (!e) continue;
      expect(e.aiSupported, id).toBe(id in BASE_EXERCISES);
      expect(e.steps.length, id).toBeGreaterThanOrEqual(2);
      expect(e.mistakes.length, id).toBeGreaterThanOrEqual(2);
    }
  });

  it("mỗi bài mới có minh họa tư thế", () => {
    for (const id of NEW_IDS) expect(FIGURES[id], id).toBeDefined();
  });

  it("không có mã trùng", () => {
    const ids = EXERCISES.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

const BATCH5_IDS = [
  "dumbbell-shrug", "upright-row", "triceps-kickback", "dumbbell-pullover",
  "incline-dumbbell-fly", "cuban-press", "zottman-curl", "side-lying-rear-delt-raise",
];

describe("đợt bài IronM thứ 5", () => {
  it("mỗi bài mới có mặt, đánh dấu AI khớp cấu hình chấm form, có hướng dẫn và minh họa", () => {
    for (const id of BATCH5_IDS) {
      const e = EXERCISES.find((x) => x.id === id);
      expect(e, id).toBeDefined();
      if (!e) continue;
      expect(e.aiSupported, id).toBe(id in BASE_EXERCISES);
      expect(e.steps.length, id).toBeGreaterThanOrEqual(2);
      expect(e.mistakes.length, id).toBeGreaterThanOrEqual(2);
      expect(FIGURES[id], id).toBeDefined();
    }
  });
});

const BATCH6_IDS = [
  "chest-supported-row", "neutral-grip-dumbbell-press", "arnold-press", "close-grip-push-up",
  "sissy-squat", "spider-curl", "scaption-raise", "prone-y-raise",
];

describe("đợt bài IronM thứ 6", () => {
  it("mỗi bài mới có mặt, đánh dấu AI khớp cấu hình chấm form, có hướng dẫn và minh họa", () => {
    for (const id of BATCH6_IDS) {
      const e = EXERCISES.find((x) => x.id === id);
      expect(e, id).toBeDefined();
      if (!e) continue;
      expect(e.aiSupported, id).toBe(id in BASE_EXERCISES);
      expect(e.steps.length, id).toBeGreaterThanOrEqual(2);
      expect(e.mistakes.length, id).toBeGreaterThanOrEqual(2);
      expect(FIGURES[id], id).toBeDefined();
    }
  });
});

const BATCH7_IDS = [
  "archer-push-up", "curtsy-lunge", "plank-shoulder-tap", "dumbbell-snatch",
  "concentration-curl", "reverse-hyper", "scapula-push-up", "incline-push-up",
];

describe("đợt bài IronM thứ 7", () => {
  it("mỗi bài mới có mặt, đánh dấu AI khớp cấu hình chấm form, có hướng dẫn và minh họa", () => {
    for (const id of BATCH7_IDS) {
      const e = EXERCISES.find((x) => x.id === id);
      expect(e, id).toBeDefined();
      if (!e) continue;
      expect(e.aiSupported, id).toBe(id in BASE_EXERCISES);
      expect(e.steps.length, id).toBeGreaterThanOrEqual(2);
      expect(e.mistakes.length, id).toBeGreaterThanOrEqual(2);
      expect(FIGURES[id], id).toBeDefined();
    }
  });
});

const BATCH8_IDS = [
  "quad-stretch", "knee-to-chest", "body-up", "kneeling-push-up",
  "wrist-curl", "split-squat", "calf-stretch", "towel-curl",
];

describe("đợt bài IronM thứ 8", () => {
  it("mỗi bài mới có mặt, đánh dấu AI khớp cấu hình chấm form, có hướng dẫn và minh họa", () => {
    for (const id of BATCH8_IDS) {
      const e = EXERCISES.find((x) => x.id === id);
      expect(e, id).toBeDefined();
      if (!e) continue;
      expect(e.aiSupported, id).toBe(id in BASE_EXERCISES);
      expect(e.steps.length, id).toBeGreaterThanOrEqual(2);
      expect(e.mistakes.length, id).toBeGreaterThanOrEqual(2);
      expect(FIGURES[id], id).toBeDefined();
    }
  });
});

const BATCH9_IDS = ["towel-door-row", "incline-dumbbell-curl", "overhead-carry", "prone-pulldown"];

describe("đợt bài IronM thứ 9", () => {
  it("mỗi bài mới có mặt, đánh dấu AI khớp cấu hình chấm form, có hướng dẫn và minh họa", () => {
    for (const id of BATCH9_IDS) {
      const e = EXERCISES.find((x) => x.id === id);
      expect(e, id).toBeDefined();
      if (!e) continue;
      expect(e.aiSupported, id).toBe(id in BASE_EXERCISES);
      expect(e.steps.length, id).toBeGreaterThanOrEqual(2);
      expect(e.mistakes.length, id).toBeGreaterThanOrEqual(2);
      expect(FIGURES[id], id).toBeDefined();
    }
  });
});
