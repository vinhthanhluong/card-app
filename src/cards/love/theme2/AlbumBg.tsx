import { list, parseVnDate } from "@/cards/shared/acf";
import type { LoveCard } from "../types";
import AlbumBgShell from "../common/classic/AlbumBgShell";

/** Bìa album theme 2 (bg_alb1): ảnh gắn bằng 4 góc dán, năm rất to nằm sau ảnh */
export default function AlbumBg({ card }: { card: LoveCard }) {
  const { acf } = card;
  // ảnh bìa = tấm đầu tiên của timeline love_theme2_alb
  const cover =
    list(acf.love_theme2_alb)
      .flatMap((row) => list(row.image))
      .find(Boolean) || "";
  const since = parseVnDate(acf.love_date);
  // năm ưu tiên alb_bg_year, trống thì lấy năm bắt đầu yêu
  const coverYear = String(acf.alb_bg_year ?? "") || (since ? String(since.getFullYear()) : "");
  const names = [acf.love_male?.name, acf.love_female?.name].filter(Boolean).join(" & ");
  const sinceText = since
    ? `từ ${String(since.getDate()).padStart(2, "0")}.${String(since.getMonth() + 1).padStart(2, "0")}.${since.getFullYear()}`
    : "";

  return (
    <AlbumBgShell variant="bg_alb1" hint="Kéo lên để mở album">
      <div className="alb efftype1-wrap alb1">
        <p className="alb1-tt">Kỉ niệm</p>
        <div className="alb1-stage">
          {coverYear ? (
            <p className="alb1-year" aria-hidden="true">
              {coverYear}
            </p>
          ) : null}
          <figure className="alb1-photo">
            <img fetchPriority="low" src={cover} alt="" />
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
    </AlbumBgShell>
  );
}
