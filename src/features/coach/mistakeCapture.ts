"use client";

// Chụp khung hình lúc phát hiện lỗi và lưu trên thiết bị. Ảnh không gửi đi đâu, không đưa vào sao lưu JSON.
import { loadMistakes, addMistake, saveMistakes, type MistakeRecord } from "@/lib/mistakes/mistakes";
import type { ExerciseId } from "@/lib/pose/exercises";

const DB_NAME = "gymcoach-images";
const STORE = "mistake-images";
const IMG_WIDTH = 360;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function withStore<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = fn(tx.objectStore(STORE));
    tx.oncomplete = () => {
      db.close();
      resolve(req.result);
    };
    tx.onerror = () => reject(tx.error);
  });
}

export const saveImage = (id: string, dataUrl: string) => withStore("readwrite", (s) => s.put(dataUrl, id));
export const getImage = (id: string) => withStore<string | undefined>("readonly", (s) => s.get(id));
export const deleteImage = (id: string) => withStore("readwrite", (s) => s.delete(id));
export const clearImages = () => withStore("readwrite", (s) => s.clear());

/** Ghép khung video và lớp khung xương đang vẽ thành ảnh JPEG nhỏ. */
export function captureFrame(video: HTMLVideoElement, overlay: HTMLCanvasElement): string | null {
  if (video.videoWidth === 0) return null;
  const scale = IMG_WIDTH / video.videoWidth;
  const c = document.createElement("canvas");
  c.width = IMG_WIDTH;
  c.height = Math.round(video.videoHeight * scale);
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  ctx.drawImage(video, 0, 0, c.width, c.height);
  ctx.drawImage(overlay, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.7);
}

/** Lưu một lỗi: ảnh vào IndexedDB, mô tả vào localStorage. Lỗi lưu không làm dừng buổi tập. */
export async function recordMistake(args: { video: HTMLVideoElement; overlay: HTMLCanvasElement; exercise: ExerciseId; setNumber: number; cue: string }) {
  try {
    const dataUrl = captureFrame(args.video, args.overlay);
    if (!dataUrl) return;
    const rec: MistakeRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      at: new Date().toISOString(),
      exercise: args.exercise,
      setNumber: args.setNumber,
      cue: args.cue,
      note: "",
    };
    await saveImage(rec.id, dataUrl);
    saveMistakes(addMistake(loadMistakes(), rec));
  } catch {
    /* bỏ qua: chụp ảnh chỉ là tiện ích */
  }
}
