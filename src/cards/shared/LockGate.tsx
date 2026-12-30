"use client";

import { startTransition, useEffect, useState, type ReactNode } from "react";
import { afterPageLoad } from "./idle";
import { onUnlocked } from "./unlock";

/**
 * Thiệp có mã OTP: HTML ban đầu chỉ có màn OTP (nhẹ, hiện nhanh), phần nội dung bên trong chưa dựng
 * nên ảnh/font/css nền của trang chính chưa tải.
 * Dựng nội dung khi: trang OTP đã tải xong + trình duyệt rảnh (nằm sau lớp OTP nền đục, người xem không thấy),
 * hoặc ngay khi nhập đúng mã nếu nhập nhanh hơn thế.
 * `css`: file css của phần nội dung — chỉ tải khi mở cổng (màn OTP không phải chờ), React chờ tải xong mới hiện nội dung
 * (dựng trong transition). Truyền dạng chuỗi chứ không đặt <link> trong children: <link> nằm trong dữ liệu RSC
 * thì server tự chèn preload vào HTML, React coi như đã tải xong và không chờ nữa → lộ trang chưa có style.
 * Thiệp không khóa: dựng luôn từ server như bình thường.
 */
export default function LockGate({ locked, css = [], children }: { locked: boolean; css?: string[]; children: ReactNode }) {
  const [show, setShow] = useState(!locked);

  useEffect(() => {
    if (show) return;
    const open = () => startTransition(() => setShow(true));
    const offIdle = afterPageLoad(open);
    const offUnlock = onUnlocked(open);
    return () => {
      offIdle();
      offUnlock();
    };
  }, [show]);

  if (!show) return null;
  return (
    <>
      {css.map((href) => (
        <link key={href} rel="stylesheet" precedence="default" href={href} />
      ))}
      {children}
    </>
  );
}
