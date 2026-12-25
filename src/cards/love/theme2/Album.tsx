import { Fragment } from "react";
import { list } from "@/cards/shared/acf";
import type { LoveCard } from "../types";
import AlbumShell from "../common/legacy/AlbumShell";

/** Album theme 2 (album4): timeline theo năm — logic ở /cards/love/js/page/timeline.js */
export default function Album({ card }: { card: LoveCard }) {
  const rows = list(card.acf.alb4_loop);
  const names = [card.acf.male?.name, card.acf.female?.name].filter(Boolean).join(" & ");

  return (
    <AlbumShell name="album4">
      <header className="a4-head">
        <p className="a4-script">Hành trình</p>
        {names ? <p className="a4-names">{names}</p> : null}
      </header>
      <div className="timeline-container">
        <div className="timeline-line"></div>
        <div className="year-sticky">
          <div className="year-number" id="yearNumber"></div>
        </div>

        {rows.length > 0 ? (
          rows.map((row, idx) => {
            const layout = String(row.layout_style ?? "");
            const maxImages = parseInt(layout, 10) || 0;
            const images = list(row.image).slice(0, maxImages);
            const text = row.text || "";

            return (
              <div className="timeline-section" data-year={row.year || ""} key={idx}>
                <div className="section-content">
                  <p className="section-year">{row.year}</p>

                  {list(row.image).length > 0 ? (
                    <div className={`section-images layout-${layout}`}>
                      {images.map((url, i) => (
                        <div className="image" key={i}>
                          <img src={url} alt={row.tit || ""} />
                        </div>
                      ))}
                    </div>
                  ) : null}

                  <div className="desc">
                    {row.tit ? <p className="section-title">{row.tit}</p> : null}
                    {text ? (
                      <div className="section-text">
                        <p className="txt">
                          {/* tương đương nl2br(esc_html($text)) */}
                          {text.split(/\r?\n/).map((line, i, arr) => (
                            <Fragment key={i}>
                              {line}
                              {i < arr.length - 1 ? <br /> : null}
                            </Fragment>
                          ))}
                        </p>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <p>Chưa có nội dung timeline.</p>
        )}
      </div>
    </AlbumShell>
  );
}
