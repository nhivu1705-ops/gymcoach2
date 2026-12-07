"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { GOALS, type Goal } from "@/lib/session/plan";
import type { FitnessLevel } from "@/lib/onboarding/onboarding";
import { BUDDY_AREA_MAX, type BuddyProfile } from "@/lib/buddy/match";

interface Suggestion {
  email: string;
  name: string;
  goal: Goal;
  level: FitnessLevel;
  area: string;
  score: number;
}
interface InboxItem {
  from: string;
  name: string;
  status: "pending" | "accepted" | "declined";
}
interface Payload {
  profile: BuddyProfile | null;
  suggestions: Suggestion[];
  inbox: InboxItem[];
  pairs: { email: string; name: string }[];
  error?: string;
}

const LEVEL_LABEL: Record<FitnessLevel, string> = { beginner: "Mới tập", intermediate: "Đã tập", advanced: "Nâng cao" };
const LEVELS: FitnessLevel[] = ["beginner", "intermediate", "advanced"];

// Gym buddy: chỉ người đã bật tham gia mới được gợi ý. Chỉ hiện tên, mục tiêu, trình độ và khu vực chung chung.
export function BuddyApp() {
  const [data, setData] = useState<Payload | null>(null);
  const [optIn, setOptIn] = useState(false);
  const [goal, setGoal] = useState<Goal>("base");
  const [level, setLevel] = useState<FitnessLevel>("beginner");
  const [area, setArea] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const load = () =>
    fetch("/api/buddy", { cache: "no-store" })
      .then((r) => r.json() as Promise<Payload>)
      .then((d) => {
        // Lỗi (chưa đăng nhập, chưa kết nối kho dữ liệu) trả về { error } không có danh sách, không được gán vào data
        if (d.error || !Array.isArray(d.inbox)) {
          setMsg(d.error ?? "Không tải được dữ liệu.");
          return;
        }
        setData(d);
        if (d.profile) {
          setOptIn(d.profile.optIn);
          setGoal(d.profile.goal);
          setLevel(d.profile.level);
          setArea(d.profile.area);
        }
      })
      .catch(() => setMsg("Không tải được dữ liệu."));

  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    setMsg(null);
    const r = await fetch("/api/buddy", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ optIn, goal, level, area }) });
    const d = (await r.json()) as { error?: string };
    setMsg(d.error ?? "Đã lưu hồ sơ.");
    if (!d.error) load();
  };

  const send = async (email: string) => {
    const r = await fetch("/api/buddy/request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ to: email }) });
    const d = (await r.json()) as { error?: string };
    setMsg(d.error ?? "Đã gửi lời mời.");
  };

  const respond = async (from: string, accept: boolean) => {
    const r = await fetch("/api/buddy/respond", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ from, accept }) });
    const d = (await r.json()) as { error?: string };
    setMsg(d.error ?? (accept ? "Đã chấp nhận. Hai bạn là bạn tập." : "Đã từ chối."));
    if (!d.error) load();
  };

  return (
    <>
      <PageHeader title="Gym buddy" description="Tìm người cùng mục tiêu hoặc cùng khu vực để nhắc nhau đi tập." />
      <div className="grid gap-6 p-5 md:grid-cols-2 md:p-8">
        <Card className="flex flex-col gap-4">
          <h2 className="font-black">Hồ sơ tìm bạn</h2>
          <button
            type="button"
            aria-pressed={optIn}
            onClick={() => setOptIn(!optIn)}
            className={`tap-target rounded-xl border px-4 text-sm font-bold ${optIn ? "border-accent bg-accent text-accent-ink" : "border-border bg-surface-2"}`}
          >
            {optIn ? "Đang bật: người khác có thể thấy hồ sơ này" : "Đang tắt: không hiện trong gợi ý"}
          </button>
          <label className="flex flex-col gap-1 text-sm">
            Mục tiêu
            <select value={goal} onChange={(e) => setGoal(e.target.value as Goal)} className="tap-target rounded-xl border border-border bg-surface-2 px-3">
              {(Object.keys(GOALS) as Goal[]).map((g) => (
                <option key={g} value={g}>{GOALS[g].label}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Trình độ
            <select value={level} onChange={(e) => setLevel(e.target.value as FitnessLevel)} className="tap-target rounded-xl border border-border bg-surface-2 px-3">
              {LEVELS.map((l) => (
                <option key={l} value={l}>{LEVEL_LABEL[l]}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Khu vực chung (quận hoặc tên phòng tập)
            <input value={area} maxLength={BUDDY_AREA_MAX} onChange={(e) => setArea(e.target.value)} placeholder="Ví dụ: Cầu Giấy" className="tap-target rounded-xl border border-border bg-surface-2 px-3" />
          </label>
          <p className="text-xs text-muted">Không nhập địa chỉ nhà. Email và số điện thoại không bao giờ được hiện cho người khác.</p>
          <button type="button" onClick={save} className="tap-target rounded-xl bg-cta font-bold text-cta-ink">Lưu hồ sơ</button>
          {msg && <p role="status" className="text-sm text-accent">{msg}</p>}
        </Card>

        <div className="flex flex-col gap-6">
          <Card className="flex flex-col gap-3">
            <h2 className="font-black">Lời mời đến</h2>
            {data?.inbox.filter((r) => r.status === "pending").length ? (
              data.inbox.filter((r) => r.status === "pending").map((r) => (
                <div key={r.from} className="flex items-center justify-between gap-2 rounded-xl bg-surface-2 p-3">
                  <span className="font-bold">{r.name}</span>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => respond(r.from, true)} className="tap-target rounded-xl bg-accent px-3 text-sm font-bold text-accent-ink">Chấp nhận</button>
                    <button type="button" onClick={() => respond(r.from, false)} className="tap-target rounded-xl border border-border px-3 text-sm font-bold">Từ chối</button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted">Chưa có lời mời nào.</p>
            )}
          </Card>

          <Card className="flex flex-col gap-3">
            <h2 className="font-black">Bạn tập của bạn</h2>
            {data?.pairs.length ? (
              <ul className="flex flex-col gap-2 text-sm">
                {data.pairs.map((p) => <li key={p.email} className="font-bold">{p.name}</li>)}
              </ul>
            ) : (
              <p className="text-sm text-muted">Chưa có bạn tập. Gửi lời mời để bắt đầu.</p>
            )}
          </Card>
        </div>

        <Card className="flex flex-col gap-3 md:col-span-2">
          <h2 className="font-black">Gợi ý cho bạn</h2>
          {!optIn || !data?.profile?.optIn ? (
            <p className="text-sm text-muted">Bật tìm bạn tập và lưu hồ sơ để xem gợi ý.</p>
          ) : data.suggestions.length === 0 ? (
            <p className="text-sm text-muted">Chưa có ai phù hợp. Thử lại sau khi có thêm người bật tìm bạn.</p>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {data.suggestions.map((s) => (
                <li key={s.email} className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-2 p-4">
                  <div className="flex flex-col gap-1">
                    <span className="font-black">{s.name}</span>
                    <span className="text-xs text-muted">{GOALS[s.goal].label} · {LEVEL_LABEL[s.level]}{s.area ? ` · ${s.area}` : ""}</span>
                  </div>
                  <button type="button" onClick={() => send(s.email)} className="tap-target shrink-0 rounded-xl bg-cta px-4 text-sm font-bold text-cta-ink">Gửi lời mời</button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
