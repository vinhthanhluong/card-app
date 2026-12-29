import { list } from "@/cards/shared/acf";
import type { TimelineRow } from "../types";
import Img from "./Img";

/** Dòng thời gian (love_theme2_alb). layout_style = số ảnh hiển thị, như bản WP. */
export default function Journey({ rows }: { rows: TimelineRow[] }) {
  return (
    <section className="journey">
      <div className="wrap">
        <div className="head">
          <h2 className="ttl">Chặng đường</h2>
        </div>

        <ol className="list">
          {rows.map((row, i) => {
            const limit = Number(row.layout_style) || undefined;
            const images = list(row.image).slice(0, limit);
            return (
              <li className="item" key={i}>
                {row.year ? <span className="year">{row.year}</span> : null}
                {row.tit ? <h3 className="ttl">{row.tit}</h3> : null}
                {row.text ? <p className="desc">{row.text}</p> : null}
                {images.length ? (
                  <div className="imgs">
                    {images.map((src, j) => (
                      <div className="img" key={j}>
                        <Img image={src} />
                      </div>
                    ))}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
