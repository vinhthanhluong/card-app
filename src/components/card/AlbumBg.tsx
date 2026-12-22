import type { CoupleCard } from "@/lib/wp";
import { imgUrl, list } from "@/lib/wp";

/** lib/component/album_bg_card.php — kéo lên để ẩn (interact.js trong common.js) */
export default function AlbumBg({ card }: { card: CoupleCard }) {
  const type = card.terms.background_album;
  if (!type) return null;

  const { acf } = card;
  const imgs = list(acf.alb_bg_loop);
  const src = (i: number) => imgUrl(imgs[i]);
  const year = String(acf.alb_bg_year ?? "");

  return (
    <div className="album-bg efftype1">
      {type === "bg_alb1" ? (
        <div className="alb efftype1-wrap alb1">
          <p className="alb1-tt">Kỉ niệm</p>
          <p className="alb1-img">
            <img src={src(0)} className="alb1-ig" alt="Kỉ niệm" />
          </p>
          <p className="alb1-year">{year}</p>
        </div>
      ) : null}

      {type === "bg_alb2" ? (
        <div className="alb efftype1-wrap alb2">
          <div className="alb2-text">
            <p className="alb2-tt">Kỉ niệm</p>
            <p className="alb2-year">
              {year.substring(0, 2)}
              <br />
              {year.substring(2)}
            </p>
            <div className="alb2-eff">
              <span className="alb2-eff-img1">
                <img src={src(6)} alt="Kỉ niệm" />
              </span>
              <span className="alb2-eff-img2">
                <img src={src(7)} alt="Kỉ niệm" />
              </span>
            </div>
          </div>
          <div className="alb2-img">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <img src={src(i)} alt="Kỉ niệm" key={i} />
            ))}
          </div>
        </div>
      ) : null}

      {type === "bg_alb3" ? (
        <div className="alb efftype1-wrap alb3">
          <p className="alb3-tt">Kỉ niệm</p>
          <p className="alb3-year">{String(acf["date-love"] ?? "").slice(-4)}</p>
          <div className="alb3-bg">
            <img src={src(0)} alt="Kỉ niệm" />
          </div>
          <div className="alb3-img">
            {[1, 2, 3].map((i) => (
              <img src={src(i)} alt="Kỉ niệm" key={i} />
            ))}
          </div>
        </div>
      ) : null}

      <div className="album-bg-ctn">
        <span>Kéo để tiếp tục</span>
      </div>
    </div>
  );
}
