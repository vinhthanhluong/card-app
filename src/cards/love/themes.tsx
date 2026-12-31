import type { ComponentType } from "react";
import type { LoveCard } from "./types";
import Theme1 from "./theme1";
import Theme2 from "./theme2";
import Theme3 from "./theme3";
import Theme4 from "./theme4";

/**
 * Các theme của thiệp love (term của taxonomy love_theme trên WP → component).
 * Import thường (không dùng next/dynamic): theme là server component, trình duyệt vẫn chỉ tải JS client của đúng theme
 * đang hiển thị. next/dynamic ở đây làm bước kiểm tra "instant" của next dev báo lỗi "module factory is not available".
 *
 * Thêm theme (vd theme4):
 *   1. Tạo thư mục src/cards/love/theme4: index.tsx + styles.scss (npm run css:card tự build ra
 *      public/cards/love/css/theme4.css, truyền vào <LockGate css={[...]}> như theme3 để màn OTP không phải chờ).
 *      Dùng lại: src/cards/love/common (OtpLock), src/cards/shared (LockGate, nhạc, Marquee...)
 *   2. Thêm 1 dòng dưới đây
 *   3. WP: thêm term "theme4" trong Love Card → Theme
 */
export const LOVE_THEMES: Record<string, ComponentType<{ card: LoveCard }>> = {
  theme1: Theme1,
  theme2: Theme2,
  theme3: Theme3,
  theme4: Theme4,
};

/** Theme dùng khi thiệp chưa chọn theme / theme không tồn tại */
export const DEFAULT_THEME = "theme1";

export function getLoveTheme(theme: string) {
  return LOVE_THEMES[theme] ?? LOVE_THEMES[DEFAULT_THEME];
}
