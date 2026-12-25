/* eslint-disable @next/next/no-page-custom-font */
import type { ReactNode } from "react";
import { WP_ORIGIN } from "@/cards/shared/wp";
import type { LoveCard } from "../../types";
import Otp from "../Otp";
import ScriptLoader from "../ScriptLoader";
import Header from "./Header";
import Main from "./Main";

/** Thư mục asset của thiệp love trong /public */
export const ASSETS = "/cards/love";
const JS = `${ASSETS}/js`;

/**
 * Khung trang dùng chung theme 1/2 (bản chuyển từ single-couple_card.php, chạy bằng jQuery):
 * header + trang chính + các panel riêng của theme + OTP + script.
 * CSS mỗi theme build riêng (npm run css:card → public/cards/love/css/<theme>.css) và chỉ tải ở theme đó.
 */
export default function LegacyPage({
  theme,
  card,
  mainSlot,
  children,
  scripts = [],
}: {
  /** tên theme: quyết định file css + class .tpl-main (không lấy từ card.theme để thiệp chưa chọn theme vẫn đúng) */
  theme: "theme1" | "theme2";
  card: LoveCard;
  /** phần riêng nằm trong trang chính (xem Main) */
  mainSlot?: ReactNode;
  /** các panel riêng của theme: memory, album-bg, album, lời nhắn */
  children: ReactNode;
  /** script riêng của theme, chạy sau common.js */
  scripts?: string[];
}) {
  const allScripts = [
    `${JS}/legacy-init.js`,
    `${JS}/lib/jquery.js`,
    `${JS}/lib/slick.min.js`,
    `${JS}/lib/gsap.min.js`,
    `${JS}/lib/ScrollTrigger.min.js`,
    `${JS}/lib/infiniteslidev2.min.js`,
    `${JS}/lib/aos.js`,
    `${JS}/lib/interact.min.js`,
    ...(card.acf.otp_number ? [`${JS}/otp.js`] : []),
    `${JS}/common.js`,
    `${JS}/header.js`,
    `${JS}/page/top.js`,
    ...scripts,
    `${JS}/page/svg.js`,
  ];
  // Nhạc nạp trong luồng riêng, song song với nhóm trên: không phải xếp hàng sau jQuery/gsap/slick...
  const musicScripts = card.acf.id_music ? ["https://w.soundcloud.com/player/api.js", `${JS}/page/mp3.js`] : [];

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      {/* ảnh trong thiệp nằm trên WP: mở kết nối sớm */}
      {WP_ORIGIN ? <link rel="preconnect" href={WP_ORIGIN} /> : null}
      <link
        rel="stylesheet"
        precedence="default"
        href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&family=Allura&family=Dancing+Script:wght@400..700&family=EB+Garamond:ital,wght@0,400..800;1,400..800&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Luxurious+Script&family=Abril+Fatface&display=swap"
      />
      <link rel="stylesheet" precedence="default" href={`${ASSETS}/css/${theme}.css`} />

      <div id="wrapper">
        <Header card={card} />
        <main id="main">
          <Main theme={theme} card={card} slot={mainSlot} />
          {children}
        </main>

        {card.acf.otp_number ? <Otp code={String(card.acf.otp_number)} /> : null}

        <footer id="footer">
          <address>Copyright &copy; LOVE CARD since 2025</address>
        </footer>

        <ScriptLoader scripts={allScripts} parallel={musicScripts} />
      </div>
    </>
  );
}
