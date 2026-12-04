"use client";

import { useSearchParams } from "next/navigation";
import { QuestionView } from "./QuestionView";

export function QuestionPageClient() {
  const id = useSearchParams().get("id") ?? "";
  if (!id) return <div className="p-8 text-sm text-muted">Thiếu mã câu hỏi.</div>;
  return <QuestionView id={id} />;
}
