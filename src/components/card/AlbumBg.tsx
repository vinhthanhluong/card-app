import type { CoupleCard } from "@/lib/wp";
import { imgUrl, list, parseVnDate } from "@/lib/wp";

/** lib/component/album_bg_card.php — kéo lên để ẩn (interact.js trong common.js) */
export default function AlbumBg({ card }: { card: CoupleCard }) {
  const type = card.terms.background_album;
  if (!type) return null;

  const { acf } = card;
  const imgs = list(acf.alb_bg_loop);
  const src = (i: number) => imgUrl(imgs[i]);
  const year = String(acf.alb_bg_year ?? "");
  const since = parseVnDate(acf["date-love"]);
  // alb1: năm ưu tiên alb_bg_year, trống thì lấy năm bắt đầu yêu
  const coverYear = year || (since ? String(since.getFullYear()) : "");
  const names = [acf.male?.name, acf.female?.name].filter(Boolean).join(" & ");
  const sinceText = since
    ? `từ ${String(since.getDate()).padStart(2, "0")}.${String(since.getMonth() + 1).padStart(2, "0")}.${since.getFullYear()}`
    : "";

  return (
    <div className={`album-bg efftype1 ${type}`}>
      {type === "bg_alb1" ? (
        /* Bìa album giấy: ảnh gắn bằng 4 góc dán, năm rất to nằm sau ảnh */
        <div className="alb efftype1-wrap alb1">
          <p className="alb1-tt">Kỉ niệm</p>
          <div className="alb1-stage">
            {coverYear ? (
              <p className="alb1-year" aria-hidden="true">
                {coverYear}
              </p>
            ) : null}
            <figure className="alb1-photo">
              <img src={src(0)} alt="" />
              <span className="alb1-corner tl" />
              <span className="alb1-corner tr" />
              <span className="alb1-corner bl" />
              <span className="alb1-corner br" />
            </figure>
          </div>
          {names || sinceText ? (
            <p className="alb1-meta">
              {names ? <span className="alb1-names">{names}</span> : null}
              {sinceText ? <span className="alb1-since">{sinceText}</span> : null}
            </p>
          ) : null}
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
        <span>{type === "bg_alb1" ? "Kéo lên để mở album" : "Kéo để tiếp tục"}</span>
      </div>
    </div>
  );
}
