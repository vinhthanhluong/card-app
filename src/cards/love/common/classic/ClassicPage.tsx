import type { ReactNode } from "react";
import { imgUrl, type WpImage } from "@/cards/shared/acf";
import { WP_ORIGIN } from "@/cards/shared/wp";
import type { LoveCard } from "../../types";
import LockGate from "@/cards/shared/LockGate";
import { MusicProvider } from "@/cards/shared/music";
import OtpLock from "../OtpLock";
import Header from "./Header";
import Main from "./Main";
import { LazyPanels, MainFrame, PanelProvider } from "./panels";

/** Thư mục asset của thiệp love trong /public */
const ASSETS = "/cards/love";

/** Font Google của theme 1/2 */
const FONTS =
  "https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&family=Allura&family=Dancing+Script:wght@400..700&family=EB+Garamond:ital,wght@0,400..800;1,400..800&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Luxurious+Script&family=Abril+Fatface&display=swap";

/**
 * Khung trang dùng chung theme 1/2: header (menu + nhạc) + trang chính + các panel riêng của theme + OTP.
 * Toàn bộ chạy bằng React (state các panel: ./panels.tsx).
 * Thứ tự tải: thiệp có OTP thì HTML chỉ có màn OTP + otp.css → trang chính dựng sau (LockGate) → các panel ẩn dựng sau cùng (LazyPanels).
 * CSS mỗi theme build riêng (npm run css:card → public/cards/love/css/<theme>.css) và chỉ tải ở theme đó.
 * Css theme + font Google nằm trong LockGate: màn OTP không phải chờ chúng; LockGate mở (lúc khách đang nhập mã)
 * thì mới tải, React chờ css tải xong mới hiện trang chính.
 * (truyền qua prop css của LockGate, xem lý do ở đó)
 * Nhạc nền (MusicProvider) bọc ngoài LockGate: iframe tải ngay từ đầu để kịp mồi trong lần chạm mở khoá,
 * nhập đúng mã thì tự phát (xem shared/music.tsx); popup "Our Song" trong Header chỉ là giao diện.
 */
export default function ClassicPage({
  theme,
  card,
  images,
  mainSlot,
  children,
}: {
  /** tên theme: quyết định file css + class .tpl-main (không lấy từ card.theme để thiệp chưa chọn theme vẫn đúng) */
  theme: "theme1" | "theme2";
  card: LoveCard;
  /** ảnh slider trang chính (mỗi theme 1 field riêng: love_theme1_main, love_theme2_main) */
  images: WpImage[];
  /** phần riêng nằm trong trang chính (xem Main) */
  mainSlot?: ReactNode;
  /** các panel riêng của theme: memory, album-bg, album, lời nhắn */
  children: ReactNode;
}) {
  const { acf } = card;
  const otp = acf.otp_number ? String(acf.otp_number) : "";
  const css = `${ASSETS}/css/${theme}.css`;
  const music = acf.id_music || "";

  const gate = (
    <LockGate locked={Boolean(otp)} css={[FONTS, css]}>
      <Header title={card.title} musicUrl={music || undefined} artwork={imgUrl(images[0]) || undefined} />
      <MainFrame>
        <Main theme={theme} images={images} male={acf.love_male} female={acf.love_female} zodiac={card.zodiac_labels} slot={mainSlot} />
        <LazyPanels>{children}</LazyPanels>
      </MainFrame>

      <footer id="footer">
        <address>Copyright &copy; LOVE CARD since 2025</address>
      </footer>
    </LockGate>
  );

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      {/* ảnh trong thiệp nằm trên WP: mở kết nối sớm */}
      {WP_ORIGIN ? <link rel="preconnect" href={WP_ORIGIN} /> : null}

      <PanelProvider>
        <div id="wrapper">
          {music ? (
            <MusicProvider url={music} locked={Boolean(otp)} progress ignore=".hd-sound, .music-wrapper">
              {gate}
            </MusicProvider>
          ) : (
            gate
          )}

          {otp ? <OtpLock code={otp} /> : null}
        </div>
      </PanelProvider>
    </>
  );
}
