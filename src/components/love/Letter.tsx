import { list, type CardAcf } from "@/lib/acf";
import Envelope from "./Envelope";
import FloatingHearts from "./FloatingHearts";
import Img from "./Img";

/** Lời nhắn (mess_*): phong thư niêm phong → lá thư viền vàng. mess_ttl1 / mess_desc* là HTML từ ACF. */
export default function Letter({ acf }: { acf: CardAcf }) {
  const entries = [
    { date: acf.mess_date1, desc: acf.mess_desc1, imgs: [acf.mess_img1] },
    { date: acf.mess_date2, desc: acf.mess_desc2, imgs: [acf.mess_img2, acf.mess_img3] },
  ].filter((e) => e.desc);
  const strip = list(acf.mess_loop);

  return (
    <section className="letter">
      <FloatingHearts />
      <div className="wrap">
        <div className="head">
          <h2 className="ttl">Gửi người thương</h2>
          <p className="desc">Lá thư niêm phong dành riêng cho người ấy.</p>
        </div>

        <Envelope>
          {acf.mess_thumb ? (
            <div className="thumb">
              <Img image={acf.mess_thumb} />
            </div>
          ) : null}

          <h3 className="ttl" dangerouslySetInnerHTML={{ __html: acf.mess_ttl1 || "Gửi người thương" }} />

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

          {strip.length ? (
            <div className="strip">
              {strip.map((img, i) => (
                <div className="img" key={i}>
                  <Img image={img} />
                </div>
              ))}
            </div>
          ) : null}
        </Envelope>
      </div>
    </section>
  );
}
