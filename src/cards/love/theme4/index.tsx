import LockGate from "@/cards/shared/LockGate";
import { MusicProvider } from "@/cards/shared/music";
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
 * Dữ liệu: getTheme4Data(card) đọc ACF của thiệp (field group "Love Theme4 – Mùa sóng": theme-card/includes/acf_love_theme4.php).
 * Nhạc (MusicProvider) bọc ngoài LockGate như theme 3: iframe SoundCloud tải ngay từ HTML đầu.
 * `progress` cho thanh tiến trình ở màn nhạc; `ignore` = các nút nhạc của theme (bấm vào thì không tự bật nhạc).
 * Chưa bật OTP (otp_number).
 */
export default function Theme4({ card }: { card: LoveCard }) {
  const data = getTheme4Data(card);

  const app = (
    <LockGate locked={false} css={[CSS]}>
      <Theme4App data={data} />
    </LockGate>
  );

  return (
    <main className={`love t4 ${fontVars}`}>
      {data.music ? (
        <MusicProvider url={data.music} autoplay loop progress ignore=".t4-music">
          {app}
        </MusicProvider>
      ) : (
        app
      )}
    </main>
  );
}
