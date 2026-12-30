import { imgUrl, list, parseVnDate } from "@/cards/shared/acf";
import type { LoveCard } from "../types";
import AlbumBgShell from "../common/classic/AlbumBgShell";

/** Bìa album theme 1 (bg_alb2): năm bắt đầu yêu + 6 ảnh love_theme1_background + 2 ảnh trang trí */
export default function AlbumBg({ card }: { card: LoveCard }) {
  const { acf } = card;
  const imgs = list(acf.love_theme1_background);
  // thiếu ảnh → <span> rỗng giữ chỗ (css xếp ảnh theo nth-child), không hiện icon ảnh lỗi
  const pic = (i: number) => {
    const src = imgUrl(imgs[i]);
    return src ? <img fetchPriority="low" src={src} alt="Kỉ niệm" key={i} /> : <span key={i} />;
  };
  const since = parseVnDate(acf.love_date);
  const loveYear = since ? String(since.getFullYear()) : "";

  return (
    <AlbumBgShell variant="bg_alb2" hint="Kéo để tiếp tục">
      <div className="alb efftype1-wrap alb2">
        <div className="alb2-text">
          <p className="alb2-tt">Kỉ niệm</p>
          {/* năm bắt đầu yêu (love_date dd/mm/yyyy), tách 2 dòng: 20 / 24 */}
          <p className="alb2-year">
            {loveYear.substring(0, 2)}
            <br />
            {loveYear.substring(2)}
          </p>
          <div className="alb2-eff">
            <span className="alb2-eff-img1">{pic(6)}</span>
            <span className="alb2-eff-img2">{pic(7)}</span>
          </div>
        </div>
        <div className="alb2-img">
          {[0, 1, 2, 3, 4, 5].map(pic)}
        </div>
      </div>
    </AlbumBgShell>
  );
}
