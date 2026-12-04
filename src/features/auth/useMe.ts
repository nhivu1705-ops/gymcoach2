"use client";

import { useEffect, useState } from "react";

export type Me =
  | { state: "loading" }
  | { state: "guest" }
  | { state: "user"; email: string; name: string }
  | { state: "admin"; email: string; name: string };

// Đọc phiên hiện tại từ máy chủ. Không có phiên thì là khách.
export function useMe(): Me {
  const [me, setMe] = useState<Me>({ state: "loading" });
  useEffect(() => {
    let alive = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then(async (r) => {
        if (!alive) return;
        if (!r.ok) return setMe({ state: "guest" });
        const d = (await r.json()) as { email: string; name: string; role: "user" | "admin" };
        setMe(d.role === "admin" ? { state: "admin", email: d.email, name: d.name } : { state: "user", email: d.email, name: d.name });
      })
      .catch(() => alive && setMe({ state: "guest" }));
    return () => {
      alive = false;
    };
  }, []);
  return me;
}
