import { describe, expect, it } from "vitest";
import { buildKnowledgeBlock, exerciseCatalog } from "@/lib/coach-chat/pt-knowledge";
import { BASE_EXERCISES } from "@/lib/pose/exercises";

describe("kiến thức PT", () => {
  it("danh mục có đủ mọi bài AI, mỗi bài một dòng", () => {
    const lines = exerciseCatalog();
    expect(lines.length).toBe(Object.keys(BASE_EXERCISES).length);
    for (const id of Object.keys(BASE_EXERCISES)) {
      expect(lines.some((l) => l.startsWith(`- ${id} (`))).toBe(true);
    }
  });
  it("khối kiến thức có các mục bắt buộc và giới hạn an toàn", () => {
    const block = buildKnowledgeBlock();
    expect(block).toContain("## Khi người dùng đau");
    expect(block).toContain("Không đề xuất dưới 1.200 kcal");
    expect(block).toContain("## Danh mục bài AI");
  });
});
