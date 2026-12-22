import type { CoupleCard } from "@/lib/wp";
import CardHeader from "./CardHeader";
import CardMain from "./CardMain";
import Memory from "./Memory";
import AlbumBg from "./AlbumBg";
import Album from "./Album";
import Message from "./Message";
import Otp from "./Otp";
import LegacyScripts from "./LegacyScripts";

const JS = "/card-cp/js";

/** Ghép lại toàn bộ single-couple_card.php (header + main + otp + footer) */
export default function CoupleCardPage({ card }: { card: CoupleCard }) {
  const theme = card.terms.cate;

  const scripts = [
    `${JS}/legacy-init.js`,
    `${JS}/lib/jquery.js`,
    `${JS}/lib/lightbox.js`,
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
    `${JS}/page/timeline.js`,
    `${JS}/page/svg.js`,
  ];

  // Nhạc nạp trong luồng riêng, song song với nhóm trên: không phải xếp hàng sau jQuery/gsap/slick...
  const musicScripts = card.acf.id_music ? ["https://w.soundcloud.com/player/api.js", `${JS}/page/mp3.js`] : [];

  return (
    <div id="wrapper">
      <CardHeader card={card} />

      <main id="main">
        <CardMain card={card} />
        {/* Memory */}
        {theme === "theme1" ? <Memory card={card} /> : null}
        {/* Album Background */}
        <AlbumBg card={card} />
        {/* Album */}
        <Album card={card} />
        {/* Message */}
        <Message card={card} />
      </main>

      {/* OTP */}
      <Otp card={card} />

      <footer id="footer">
        <address>Copyright &copy; LOVE CARD since 2025</address>
      </footer>

      <LegacyScripts scripts={scripts} parallel={musicScripts} />
    </div>
  );
}
