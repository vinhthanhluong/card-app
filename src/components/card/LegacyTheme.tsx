/* eslint-disable @next/next/no-page-custom-font, @next/next/no-css-tags */
import type { CoupleCard } from "@/lib/wp";
import CoupleCardPage from "./CoupleCardPage";

const WP_ORIGIN = (() => {
  try {
    return new URL(process.env.WP_API_URL || "https://thuthaotieulong.site").origin;
  } catch {
    return "";
  }
})();

/**
 * Theme 1 / Theme 2 — giao diện chuyển từ single-couple_card.php.
 * CSS build riêng từ src/styles/card (npm run css:card → public/card-cp/css/card.css)
 * và chỉ được tải khi trang render theme này, nên không đè lên theme 3.
 */
export default function LegacyTheme({ card }: { card: CoupleCard }) {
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
      <link rel="stylesheet" precedence="default" href="/card-cp/css/card.css" />
      <CoupleCardPage card={card} />
    </>
  );
}
