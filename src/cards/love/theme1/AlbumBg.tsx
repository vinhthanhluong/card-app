import { imgUrl, list, parseVnDate } from "@/cards/shared/acf";
import type { LoveCard } from "../types";
import AlbumBgShell from "../common/classic/AlbumBgShell";

/** Bìa album theme 1 (bg_alb2): năm bắt đầu yêu + 6 ảnh love_theme1_background + 2 ảnh trang trí */
export default function AlbumBg({ card }: { card: LoveCard }) {
  const { acf } = card;
  const imgs = list(acf.love_theme1_background);
  const src = (i: number) => imgUrl(imgs[i]);
  const since = parseVnDate(acf["date-love"]);
  const loveYear = since ? String(since.getFullYear()) : "";

  return (
    <AlbumBgShell variant="bg_alb2" hint="Kéo để tiếp tục">
      <div className="alb efftype1-wrap alb2">
        <div className="alb2-text">
          <p className="alb2-tt">Kỉ niệm</p>
          {/* năm bắt đầu yêu (date-love dd/mm/yyyy), tách 2 dòng: 20 / 24 */}
          <p className="alb2-year">
            {loveYear.substring(0, 2)}
            <br />
            {loveYear.substring(2)}
          </p>
          <div className="alb2-eff">
            <span className="alb2-eff-img1">
              <img fetchPriority="low" src={src(6)} alt="Kỉ niệm" />
            </span>
            <span className="alb2-eff-img2">
              <img fetchPriority="low" src={src(7)} alt="Kỉ niệm" />
            </span>
          </div>
        </div>
        <div className="alb2-img">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <img fetchPriority="low" src={src(i)} alt="Kỉ niệm" key={i} />
          ))}
        </div>
      </div>
    </AlbumBgShell>
  );
}
