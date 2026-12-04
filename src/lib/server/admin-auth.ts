// Quyền admin: phiên đăng nhập hợp lệ với email quản trị viên.
import { isAdminSession } from "./session";

export function isAdminRequest(req: Request): boolean {
  return isAdminSession(req);
}
