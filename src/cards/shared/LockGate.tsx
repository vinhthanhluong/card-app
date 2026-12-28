"use client";

import { useEffect, useState, type ReactNode } from "react";
import { afterPageLoad } from "./idle";
import { onUnlocked } from "./unlock";

/**
 * Thiệp có mã OTP: HTML ban đầu chỉ có màn OTP (nhẹ, hiện nhanh), phần nội dung bên trong chưa dựng
 * nên ảnh/font/css nền của trang chính chưa tải.
 * Dựng nội dung khi: trang OTP đã tải xong + trình duyệt rảnh (nằm sau lớp OTP nền đục, người xem không thấy),
 * hoặc ngay khi nhập đúng mã nếu nhập nhanh hơn thế.
 * Thiệp không khóa: dựng luôn từ server như bình thường.
 */
export default function LockGate({ locked, children }: { locked: boolean; children: ReactNode }) {
  const [show, setShow] = useState(!locked);

  useEffect(() => {
    if (show) return;
    const open = () => setShow(true);
    const offIdle = afterPageLoad(open);
    const offUnlock = onUnlocked(open);
    return () => {
      offIdle();
      offUnlock();
    };
  }, [show]);

  return show ? children : null;
}
