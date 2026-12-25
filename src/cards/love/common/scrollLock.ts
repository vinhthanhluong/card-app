import type { CSSProperties } from "react";

/**
 * Khoá cuộn trang mà vẫn giữ nguyên vị trí đang xem: ghim phần tử bằng position:fixed + top âm,
 * mở lại thì cuộn về đúng chỗ cũ. (iOS bỏ qua overflow:hidden trên body nên phải ghim.)
 */

/** Khoá <body> (màn OTP). Trả về hàm mở khoá. */
export function lockBody() {
  const y = window.scrollY;
  const s = document.body.style;
  Object.assign(s, { position: "fixed", top: `-${y}px`, left: "0", right: "0", overflow: "hidden", width: "100%" });
  return () => {
    ["position", "top", "left", "right", "overflow", "width"].forEach((p) => s.removeProperty(p));
    window.scrollTo(0, y);
  };
}

/** Style ghim một khối (trang chính / album) trong lúc bìa album đang phủ lên; `top` = vị trí cuộn lúc ghim */
export function pinnedStyle(top: number | null): CSSProperties | undefined {
  if (top === null) return undefined;
  return {
    position: "fixed",
    top: -top,
    left: 0,
    right: 0,
    overflow: "hidden",
    width: "min(100%, 768px)",
    margin: "auto",
  };
}
