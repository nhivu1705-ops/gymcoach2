import { NextResponse } from "next/server";
import { translate, type MessageKey } from "../i18n/i18n";

type Vars = Record<string, string | number>;

/**
 * Trả lỗi API quản trị. `error` là chữ tiếng Việt để nơi cũ vẫn đọc được,
 * `errorKey` cho giao diện dịch theo ngôn ngữ đang chọn.
 */
export function adminError(key: MessageKey, status: number, vars?: Vars) {
  return NextResponse.json({ error: translate("vi", key, vars), errorKey: key, errorVars: vars ?? null }, { status });
}
