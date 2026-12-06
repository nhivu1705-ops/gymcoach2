// Kho dữ liệu gym buddy trong Upstash. Chỉ dùng trên máy chủ.
// Chỉ lưu hồ sơ đã bật tham gia, lời mời và cặp bạn tập. Không lưu toạ độ hay số điện thoại.
import { isBuddyProfile, matchScore, rankBuddies, type BuddyCandidate, type BuddyProfile } from "../buddy/match";
import { getAccount } from "./accounts";
import { kv } from "./kv";

const MAX_INBOX = 50;

export interface BuddyRequest {
  from: string;
  at: string;
  status: "pending" | "accepted" | "declined";
}

const profileKey = (email: string) => `gc:buddy:profile:${email}`;
const inboxKey = (email: string) => `gc:buddy:inbox:${email}`;
const pairsKey = (email: string) => `gc:buddy:pairs:${email}`;
const OPEN_KEY = "gc:buddy:open";

async function nameOf(email: string): Promise<string> {
  const acc = await getAccount(email);
  return acc?.name?.trim() || "Người tập";
}

export async function getProfile(email: string): Promise<BuddyProfile | null> {
  const raw = await kv(["GET", profileKey(email)]);
  if (typeof raw !== "string") return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isBuddyProfile(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function saveProfile(email: string, profile: BuddyProfile): Promise<void> {
  await kv(["SET", profileKey(email), JSON.stringify(profile)]);
  await kv(profile.optIn ? ["SADD", OPEN_KEY, email] : ["SREM", OPEN_KEY, email]);
}

/** Những người đã bật tham gia, kèm tên hiển thị. Không trả về email cho người xem. */
export async function openCandidates(): Promise<BuddyCandidate[]> {
  const raw = await kv(["SMEMBERS", OPEN_KEY]);
  const emails = Array.isArray(raw) ? raw.map(String) : [];
  const rows = await Promise.all(
    emails.map(async (email) => {
      const profile = await getProfile(email);
      if (!profile || !profile.optIn) return null;
      return { email, name: await nameOf(email), profile };
    }),
  );
  return rows.filter((r): r is BuddyCandidate => r !== null);
}

export async function rankedFor(email: string, profile: BuddyProfile): Promise<{ name: string; goal: BuddyProfile["goal"]; level: BuddyProfile["level"]; area: string; score: number; email: string }[]> {
  const all = await openCandidates();
  return rankBuddies(profile, email, all).map((c) => ({ email: c.email, name: c.name, goal: c.profile.goal, level: c.profile.level, area: c.profile.area, score: c.score }));
}

export async function readInbox(email: string): Promise<BuddyRequest[]> {
  const raw = await kv(["GET", inboxKey(email)]);
  if (typeof raw !== "string") return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BuddyRequest[]).slice(0, MAX_INBOX) : [];
  } catch {
    return [];
  }
}

async function writeInbox(email: string, list: BuddyRequest[]): Promise<void> {
  await kv(["SET", inboxKey(email), JSON.stringify(list.slice(0, MAX_INBOX))]);
}

export async function pairsOf(email: string): Promise<{ email: string; name: string }[]> {
  const raw = await kv(["SMEMBERS", pairsKey(email)]);
  const emails = Array.isArray(raw) ? raw.map(String) : [];
  return Promise.all(emails.map(async (e) => ({ email: e, name: await nameOf(e) })));
}

/** Gửi lời mời. Trả về lỗi tiếng Việt nếu không hợp lệ. */
export async function sendRequest(from: string, to: string): Promise<string | null> {
  if (from === to) return "Không thể mời chính mình.";
  const me = await getProfile(from);
  const other = await getProfile(to);
  if (!me?.optIn) return "Bật tìm bạn tập trước khi gửi lời mời.";
  if (!other || matchScore(me, other) === null) return "Người này hiện không phù hợp để ghép.";
  const pairs = await pairsOf(from);
  if (pairs.some((p) => p.email === to)) return "Hai bạn đã là bạn tập.";
  const inbox = await readInbox(to);
  if (inbox.some((r) => r.from === from && r.status === "pending")) return "Bạn đã gửi lời mời rồi.";
  await writeInbox(to, [{ from, at: new Date().toISOString(), status: "pending" }, ...inbox]);
  return null;
}

/** Trả lời lời mời. Khi chấp nhận, cả hai thành bạn tập. */
export async function respond(me: string, from: string, accept: boolean): Promise<boolean> {
  const inbox = await readInbox(me);
  const target = inbox.find((r) => r.from === from && r.status === "pending");
  if (!target) return false;
  target.status = accept ? "accepted" : "declined";
  await writeInbox(me, inbox);
  if (accept) {
    await kv(["SADD", pairsKey(me), from]);
    await kv(["SADD", pairsKey(from), me]);
  }
  return true;
}

