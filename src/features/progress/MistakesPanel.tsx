"use client";

import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { useStoredValue } from "@/hooks/useStoredValue";
import { clearImages, deleteImage, getImage } from "@/features/coach/mistakeCapture";
import { exerciseNameFor } from "@/features/i18n/exerciseName";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { isMistakeList, MISTAKES_KEY, newestFirst, removeMistake, setNote, type MistakeRecord } from "@/lib/mistakes/mistakes";

const EMPTY: MistakeRecord[] = [];

function formatTime(iso: string): string {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

// Các lỗi form đã chụp: xem lại ảnh, ghi chú cách sửa, hoặc xoá. Ảnh chỉ lưu trên thiết bị này.
export function MistakesPanel() {
  const { t } = useLocale();
  const [list, setList] = useStoredValue<MistakeRecord[]>(MISTAKES_KEY, isMistakeList, EMPTY);
  const [openId, setOpenId] = useState<string | null>(null);
  const sorted = useMemo(() => newestFirst(list), [list]);
  const open = sorted.find((m) => m.id === openId) ?? null;

  const remove = async (id: string) => {
    setList(removeMistake(list, id));
    setOpenId(null);
    await deleteImage(id).catch(() => {});
  };
  const clearAll = async () => {
    if (!window.confirm(t("mis.confirm"))) return;
    setList([]);
    setOpenId(null);
    await clearImages().catch(() => {});
  };

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("mis.title")}</div>
          <p className="mt-1 text-sm text-muted">{t("mis.desc")}</p>
        </div>
        {sorted.length > 0 && (
          <button type="button" onClick={clearAll} className="text-xs font-semibold text-danger hover:underline">
            {t("mis.clearAll")}
          </button>
        )}
      </div>

      {sorted.length === 0 ? (
        <p className="text-sm text-muted">{t("mis.empty")}</p>
      ) : open ? (
        <MistakeDetail key={open.id} rec={open} onBack={() => setOpenId(null)} onRemove={() => remove(open.id)} onSaveNote={(note) => setList(setNote(list, open.id, note))} />
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {sorted.map((m) => (
            <li key={m.id}>
              <MistakeThumb rec={m} onOpen={() => setOpenId(m.id)} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function MistakeThumb({ rec, onOpen }: { rec: MistakeRecord; onOpen: () => void }) {
  const { t, locale } = useLocale();
  const src = useImage(rec.id);
  const name = exerciseNameFor(rec.exercise, locale);
  return (
    <button type="button" onClick={onOpen} className="flex w-full flex-col overflow-hidden rounded-xl border border-border text-left hover:border-accent/40">
      <div className="flex aspect-[9/16] items-center justify-center bg-surface">
        {src ? (
          // Ảnh là data URL trên thiết bị, không đi qua bộ tối ưu của Next
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={t("mis.imgAlt", { name })} className="h-full w-full object-cover" />
        ) : (
          <span className="text-xs text-muted">{t("mis.loading")}</span>
        )}
      </div>
      <div className="flex flex-col gap-0.5 p-2">
        <span className="truncate text-xs font-bold">{name}</span>
        <span className="text-[11px] text-muted">{formatTime(rec.at)}</span>
      </div>
    </button>
  );
}

function MistakeDetail({ rec, onBack, onRemove, onSaveNote }: { rec: MistakeRecord; onBack: () => void; onRemove: () => void; onSaveNote: (n: string) => void }) {
  const { t, locale } = useLocale();
  const src = useImage(rec.id);
  const name = exerciseNameFor(rec.exercise, locale);
  const [note, setNoteText] = useState(rec.note);
  const [saved, setSaved] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <button type="button" onClick={onBack} className="w-fit text-sm font-semibold text-muted hover:text-text">
        {t("mis.back")}
      </button>
      <div className="grid gap-4 md:grid-cols-[minmax(0,240px)_1fr]">
        <div className="flex aspect-[9/16] items-center justify-center overflow-hidden rounded-xl border border-border bg-surface">
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt={t("mis.imgAltDetail", { name })} className="h-full w-full object-cover" />
          ) : (
            <span className="text-sm text-muted">{t("mis.noImage")}</span>
          )}
        </div>
        <div className="flex flex-col gap-3 text-sm">
          <div className="font-black">{t("mis.setLabel", { name, n: rec.setNumber })}</div>
          <div className="text-muted">{formatTime(rec.at)}</div>
          <div className="rounded-xl border border-warn/40 bg-warn/10 px-3 py-2 text-text">{t("mis.cue", { cue: rec.cue })}</div>
          <label className="flex flex-col gap-1.5">
            <span className="font-bold">{t("mis.note")}</span>
            <textarea
              value={note}
              maxLength={300}
              rows={4}
              onChange={(e) => {
                setNoteText(e.target.value);
                setSaved(false);
              }}
              placeholder={t("mis.notePlaceholder")}
              className="rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm text-text outline-none focus:border-accent"
            />
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onSaveNote(note);
                setSaved(true);
              }}
              className="rounded-full bg-accent px-4 py-2.5 text-sm font-black text-accent-ink"
            >
              {t("mis.saveNote")}
            </button>
            {saved && <span className="text-xs text-ok">{t("mis.saved")}</span>}
            <button type="button" onClick={onRemove} className="ml-auto text-xs font-semibold text-danger hover:underline">
              {t("mis.remove")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Tải ảnh từ IndexedDB một lần cho mỗi mục
function useImage(id: string): string | null {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    getImage(id)
      .then((v) => {
        if (alive) setSrc(v ?? null);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [id]);
  return src;
}
