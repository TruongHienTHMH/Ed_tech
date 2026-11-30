/**
 * Xác thực cho các API quản trị.
 * Fail closed: chưa cấu hình ADMIN_SECRET thì từ chối mọi request, không có secret mặc định.
 */

import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

function isSameSecret(received: string, expected: string): boolean {
  const hash = (value: string) => crypto.createHash("sha256").update(value).digest();
  return crypto.timingSafeEqual(hash(received), hash(expected));
}

/**
 * Trả về null nếu request hợp lệ, ngược lại trả về response 401 để route trả thẳng cho client.
 * Token gửi qua `Authorization: Bearer <ADMIN_SECRET>` hoặc header `x-admin-secret`.
 */
export function requireAdmin(request: NextRequest): NextResponse | null {
  const expected = process.env.ADMIN_SECRET?.trim();
  const header = request.headers.get("authorization") || request.headers.get("x-admin-secret");
  const token = header?.replace(/^Bearer\s+/i, "").trim();

  if (!expected) {
    console.error("[AdminAuth] ADMIN_SECRET chưa được cấu hình, từ chối request quản trị.");
  } else if (token && isSameSecret(token, expected)) {
    return null;
  }

  return NextResponse.json(
    {
      ok: false,
      error: { code: "UNAUTHORIZED", message: "Bạn không có quyền truy cập tài nguyên này." },
    },
    { status: 401, headers: { "Cache-Control": "no-store" } }
  );
}
