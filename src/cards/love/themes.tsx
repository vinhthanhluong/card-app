import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { LoveCard } from "./types";

/**
 * Các theme của thiệp love (term của taxonomy love_theme trên WP → component).
 * Import động: mỗi trang chỉ nạp code + css của đúng theme đang dùng.
 *
 * Thêm theme (vd theme4):
 *   1. Tạo thư mục src/cards/love/theme4: index.tsx + styles.scss (npm run css:card tự build ra
 *      public/cards/love/css/theme4.css, truyền vào <LockGate css={[...]}> như theme3 để màn OTP không phải chờ).
 *      Dùng lại: src/cards/love/common (OtpLock), src/cards/shared (LockGate, nhạc, Marquee...)
 *   2. Thêm 1 dòng dưới đây
 *   3. WP: thêm term "theme4" trong Love Card → Theme
 */
export const LOVE_THEMES: Record<string, ComponentType<{ card: LoveCard }>> = {
  theme1: dynamic(() => import("./theme1")),
  theme2: dynamic(() => import("./theme2")),
  theme3: dynamic(() => import("./theme3")),
};

/** Theme dùng khi thiệp chưa chọn theme / theme không tồn tại */
export const DEFAULT_THEME = "theme1";

export function getLoveTheme(theme: string) {
  return LOVE_THEMES[theme] ?? LOVE_THEMES[DEFAULT_THEME];
}
