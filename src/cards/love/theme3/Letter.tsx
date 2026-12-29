import { list } from "@/cards/shared/acf";
import type { LoveAcf } from "../types";
import Envelope from "./Envelope";
import FloatingHearts from "./FloatingHearts";
import Img from "./Img";
import Strip from "./Strip";

/** Lời nhắn (love_theme_mess_*): phong thư niêm phong → lá thư viền vàng. love_theme_mess_ttl1 / love_theme_mess_desc* là HTML từ ACF. */
export default function Letter({ acf }: { acf: LoveAcf }) {
  const entries = [
    { date: acf.love_theme_mess_date1, desc: acf.love_theme_mess_desc1, imgs: [acf.love_theme_mess_img1] },
    { date: acf.love_theme_mess_date2, desc: acf.love_theme_mess_desc2, imgs: [acf.love_theme_mess_img2, acf.love_theme_mess_img3] },
  ].filter((e) => e.desc);
  const strip = list(acf.love_theme_mess_loop);

  return (
    <section className="letter">
      <FloatingHearts />
      <div className="wrap">
        <div className="head">
          <h2 className="ttl">Gửi người thương</h2>
          <p className="desc">Lá thư niêm phong dành riêng cho người ấy.</p>
        </div>

        <Envelope>
          {acf.love_theme_mess_thumb ? (
            <div className="thumb">
              <Img image={acf.love_theme_mess_thumb} />
            </div>
          ) : null}

          <h3 className="ttl" dangerouslySetInnerHTML={{ __html: acf.love_theme_mess_ttl1 || "Gửi người thương" }} />

          {entries.map((e, i) => {
            const imgs = e.imgs.filter(Boolean);
            return (
              <div className="entry" key={i}>
                {e.date ? <time className="date">{e.date}</time> : null}
                <div className="desc" dangerouslySetInnerHTML={{ __html: e.desc || "" }} />
                {imgs.length ? (
                  <div className="imgs">
                    {imgs.map((img, j) => (
                      <div className="img" key={j}>
                        <Img image={img} />
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}

          {strip.length ? <Strip images={strip} /> : null}
        </Envelope>
      </div>
    </section>
  );
}
