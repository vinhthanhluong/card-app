import LockGate from "@/cards/shared/LockGate";
import type { LoveCard } from "../types";
import Theme4App from "./App";
import { getTheme4Data } from "./data";
import { fontVars } from "./fonts";

/** style theme 4: build riêng (npm run css:card → public/cards/love/css/theme4.css), chỉ tải ở theme này */
const CSS = "/cards/love/css/theme4.css";

/**
 * Theme 4 "Mùa sóng" (thiết kế Figma THEME WEBSITE CARD – Theme4): giao diện riêng hoàn toàn (thư mục này
 * + public/cards/love/theme4).
 *
 * GIAI ĐOẠN FRONTEND: nội dung tĩnh theo thiết kế (data.ts), chưa đọc dữ liệu thiệp trên WP, chưa có OTP / nhạc.
 * Duyệt layout xong mới nối backend: getTheme4Data(card) đọc ACF, bật OtpLock + MusicProvider như theme 3.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- card dùng khi làm backend
export default function Theme4({ card }: { card: LoveCard }) {
  const data = getTheme4Data();

  return (
    <main className={`love t4 ${fontVars}`}>
      <LockGate locked={false} css={[CSS]}>
        <Theme4App data={data} />
      </LockGate>
    </main>
  );
}
