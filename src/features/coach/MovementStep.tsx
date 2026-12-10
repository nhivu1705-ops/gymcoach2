"use client";

import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/Card";
import { ProgressRing } from "@/components/ui/ProgressRing";
import type { Move } from "@/lib/session/warmup";
import { PoseFigure } from "@/features/library/PoseFigure";
import { playSfx } from "./sfx";
import { useLocale } from "@/features/i18n/LocaleProvider";

interface Props {
  eyebrow: string;
  title: string;
  moves: readonly Move[];
  sfxOn: boolean;
  onDone: () => void;
  onSkip: () => void;
}

/**
 * Bước khởi động hoặc giãn cơ: đếm ngược từng động tác, không dùng camera AI.
 * Mỗi lần chuyển động tác có tiếng bíp (nếu bật âm thanh).
 */
export function MovementStep({ eyebrow, title, moves, sfxOn, onDone, onSkip }: Props) {
  const { t } = useLocale();
  const [index, setIndex] = useState(0);
  const [left, setLeft] = useState(moves[0]?.seconds ?? 0);
  const refs = useRef({ index: 0, left: moves[0]?.seconds ?? 0 });
  const onDoneRef = useRef(onDone);
  const sfxRef = useRef(sfxOn);
  useEffect(() => {
    onDoneRef.current = onDone;
    sfxRef.current = sfxOn;
  }, [onDone, sfxOn]);

  useEffect(() => {
    const id = window.setInterval(() => {
      const s = refs.current;
      if (s.left > 1) {
        s.left -= 1;
        setLeft(s.left);
        return;
      }
      if (s.index + 1 < moves.length) {
        s.index += 1;
        s.left = moves[s.index].seconds;
        setIndex(s.index);
        setLeft(s.left);
        if (sfxRef.current) playSfx("beep");
        return;
      }
      window.clearInterval(id);
      onDoneRef.current();
    }, 1000);
    return () => window.clearInterval(id);
  }, [moves]);

  const move = moves[index];
  if (!move) return null;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <div className="text-center">
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{eyebrow}</div>
        <div className="mt-1 text-sm text-muted">{title} · {index + 1}/{moves.length}</div>
      </div>

      <Card className="flex flex-col items-center gap-4 text-center">
        <PoseFigure exerciseId={move.figure} label={t(move.nameKey)} />
        <div className="text-xl font-black">{t(move.nameKey)}</div>
        <p className="text-sm text-muted">{t(move.cueKey)}</p>
        <ProgressRing value={left} max={move.seconds} size={132} stroke={10}>
          <span className="text-4xl font-black tabular-nums text-accent">{left}</span>
          <span className="text-[10px] text-muted">{t("prog.unit.sec")}</span>
        </ProgressRing>
      </Card>

      <div className="flex gap-2">
        <button type="button" onClick={onSkip} className="flex-1 rounded-xl border border-border px-4 py-3 text-sm font-semibold text-muted">
          {t("co.skip")}
        </button>
      </div>
    </div>
  );
}
