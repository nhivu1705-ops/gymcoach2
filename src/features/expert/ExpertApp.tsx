"use client";

import Link from "next/link";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { EXPERT_TOPICS, expertTopic } from "@/data/expert-topics";

export function ExpertApp() {
  const [topicId, setTopicId] = useState<string | null>(null);
  const topic = topicId ? expertTopic(topicId) : null;

  return (
    <>
      <PageHeader title="Góc chuyên gia" description="Chọn một chủ đề để xem câu trả lời mẫu. Câu hỏi riêng về lịch tập của bạn, hãy hỏi trợ lý PT." />
      <div className="grid gap-6 p-5 md:grid-cols-2 md:p-8">
        <Card className="flex flex-col gap-3">
          <h2 className="text-sm font-bold">Bạn muốn hỏi về chủ đề nào?</h2>
          <div className="flex flex-wrap gap-2">
            {EXPERT_TOPICS.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={topicId === t.id}
                onClick={() => setTopicId(t.id)}
                className={`tap-target rounded-xl border px-4 text-sm font-bold ${topicId === t.id ? "border-accent bg-accent text-accent-ink" : "border-border bg-surface-2"}`}
              >
                {t.label}
              </button>
            ))}
          </div>
          {topic ? (
            <div role="status" className="mt-2 flex flex-col gap-2 rounded-2xl bg-surface-2 p-4">
              <h3 className="font-bold">{topic.label}</h3>
              <p className="text-sm text-text">{topic.answer}</p>
            </div>
          ) : (
            <p className="text-sm text-muted">Chưa chọn chủ đề.</p>
          )}
        </Card>
        <Card className="flex flex-col gap-3">
          <h2 className="text-sm font-bold">Cần trao đổi thêm?</h2>
          <Link href="/chat" className="tap-target inline-flex items-center justify-center rounded-xl bg-cta px-4 font-bold text-cta-ink">
            Hỏi trợ lý PT
          </Link>
          <Link href="/gyms" className="tap-target inline-flex items-center justify-center rounded-xl border border-border px-4 font-bold text-accent">
            Tìm phòng tập có PT
          </Link>
        </Card>
      </div>
    </>
  );
}
