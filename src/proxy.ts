import { NextResponse, type NextRequest } from "next/server";

/**
 * Khóa các trang quản lý danh sách thiệp (/love, sau này /school...) bằng mật khẩu (HTTP Basic Auth).
 * Chỉ bật khi có ARCHIVE_USER và ARCHIVE_PASSWORD trong .env — để trống thì trang mở tự do (tiện khi dev).
 * Trang từng thiệp /love/<slug> không bị ảnh hưởng.
 */
export function proxy(request: NextRequest) {
  const user = process.env.ARCHIVE_USER;
  const pass = process.env.ARCHIVE_PASSWORD;
  if (!user || !pass) return NextResponse.next();

  const header = request.headers.get("authorization") ?? "";
  if (header.startsWith("Basic ")) {
    const [u, ...rest] = atob(header.slice(6)).split(":");
    if (u === user && rest.join(":") === pass) return NextResponse.next();
  }

  return new NextResponse("Cần đăng nhập để xem danh sách thiệp.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="cards", charset="UTF-8"', "Content-Type": "text/plain; charset=utf-8" },
  });
}

export const config = {
  // trang danh sách của từng loại thiệp (thêm loại mới thì thêm vào đây; matcher phải là hằng số)
  matcher: ["/love"],
};
