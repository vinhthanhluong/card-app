import { Fragment, type CSSProperties, type ReactNode } from "react";
import type { CoupleCard, WpImage } from "@/lib/wp";
import { imgAlt, imgUrl, list, parseVnDate } from "@/lib/wp";

/**
 * lib/component/album_card.php
 * Hiệu ứng: AOS (data-aos), parallax (.abm-parallax) trong common.js, vẽ path SVG trong svg.js,
 * dải film (.abm-box2-loop) chạy bằng infiniteslide trong common.js.
 */

/* ============================== Album2 (theme1): sổ ảnh scrapbook ==============================
 * Mỗi spread là 1 lưới 12 cột, hàng cao bằng 1 cột (--u). Ảnh đặt theo ô lưới để chồng mép lên nhau
 * như ảnh dán tay. Xoay bằng thuộc tính `rotate` để không đụng `transform` của AOS và parallax.
 */
type Pic = { i: number; c: string; r: string; rot: string; kind?: "polaroid" | "torn"; tape?: "top" | "corners"; plx?: boolean };

const SPREADS: { cls: string; pics: Pic[]; deco?: string[] }[] = [
  {
    cls: "a2-s1",
    deco: ["a2-flower", "a2-plane"],
    pics: [
      { i: 0, c: "1 / 8", r: "1 / 10", rot: "-3deg", tape: "top", plx: true },
      { i: 1, c: "7 / 13", r: "7 / 14", rot: "4deg", tape: "corners", plx: true },
      { i: 2, c: "1 / 7", r: "14 / 21", rot: "-2deg", tape: "top", plx: true },
      { i: 3, c: "6 / 13", r: "18 / 27", rot: "2.5deg", tape: "corners", plx: true },
    ],
  },
  {
    cls: "a2-s2",
    deco: ["a2-hearts"],
    pics: [
      { i: 4, c: "1 / 8", r: "1 / 9", rot: "-1.5deg", kind: "torn", plx: true },
      { i: 5, c: "7 / 13", r: "5 / 13", rot: "3deg", tape: "top", plx: true },
      { i: 6, c: "2 / 8", r: "12 / 20", rot: "1.5deg", tape: "corners", plx: true },
      { i: 7, c: "7 / 13", r: "17 / 24", rot: "-3deg", kind: "torn", plx: true },
    ],
  },
  {
    cls: "a2-s3",
    deco: ["a2-bloom"],
    pics: [
      { i: 8, c: "1 / 13", r: "1 / 10", rot: "-1deg", tape: "corners", plx: true },
      { i: 9, c: "1 / 7", r: "11 / 17", rot: "2deg", kind: "torn" },
      { i: 10, c: "7 / 13", r: "12 / 18", rot: "-2.5deg", tape: "top" },
      { i: 11, c: "1 / 7", r: "18 / 24", rot: "-1.5deg", tape: "top" },
      { i: 12, c: "7 / 13", r: "19 / 25", rot: "3deg", kind: "torn" },
    ],
  },
];

function Photo({ pic, image }: { pic: Pic; image: WpImage }) {
  const img = <img src={imgUrl(image)} alt={imgAlt(image) || "album"} loading="lazy" />;
  const style = { "--c": pic.c, "--r": pic.r, "--rot": pic.rot } as CSSProperties;
  return (
    <figure className={`a2-ph a2-${pic.kind ?? "polaroid"}${pic.tape ? ` a2-tape-${pic.tape}` : ""}`} style={style} data-aos="fade-up">
      <div className="a2-ph-in">{pic.plx ? <div className="abm-parallax">{img}</div> : img}</div>
    </figure>
  );
}

/* ============================== Component ============================== */
function TrackSvg({ color }: { color: string }) {
  return (
    <div className="svg-container">
      <svg id="trackSVG" width="326" height="2985" viewBox="0 0 326 2985" fill="none" preserveAspectRatio="xMidYMin meet">
        <path
          id="progressPath"
          stroke={color}
          strokeWidth="2"
          className="progress"
          d="M102.987 0.429438C102.987 0.429438 277.433 103.351 315.987 214.929C386.59 419.267 11.8486 459.752 9.48657 675.929C7.13381 891.257 365.797 936.301 303.487 1142.43C269.374 1255.28 225.486 1379.43 104.487 1369.43C43.7415 1364.41 5.35494 1283.47 34.4866 1229.93C52.9863 1195.93 100.486 1134.93 185.486 1197.93C191.412 1202.32 230.32 1240.76 254.986 1282.43C273.289 1313.35 253.195 1396.38 247.987 1431.93C229.159 1560.44 49.8416 1557.96 34.4866 1686.93C15.1827 1849.06 242.38 1864.54 283.987 2022.43C346.92 2261.25 82.4863 2858.93 72.4866 2618.43C70.9399 2581.23 -6.31505 2616.94 0.986576 2580.43C10.4866 2532.93 126.038 2505.67 168.487 2526.43C209.796 2546.63 222.303 2576.87 241.987 2618.43C313.977 2770.43 14.9866 2984.43 14.9866 2984.43"
        />
      </svg>
    </div>
  );
}

function AlbumShell({ name, color, children }: { name: string; color: string; children: ReactNode }) {
  return (
    <div className={`album ${name}`}>
      <div className="abm-wrap">
        <TrackSvg color={color} />
        <div className="abm-close">quay lại</div>
        <div className="abm-wimg">{children}</div>
      </div>
    </div>
  );
}

/** Album cố định theo theme: theme1 → album2, theme2 → album4 */
export default function Album({ card }: { card: CoupleCard }) {
  const color = "#fea7af";

  if (card.terms.album === "album2") return <Album2 card={card} color={color} />;
  if (card.terms.album === "album4") return <Album4 card={card} color={color} />;
  return null;
}

function Album2({ card, color }: { card: CoupleCard; color: string }) {
  const { acf } = card;
  const images = list(acf.alb2_loop);
  const film = list(acf.gallery_img_alb2);
  const since = parseVnDate(acf["date-love"]);
  const names = [acf.male?.name, acf.female?.name].filter(Boolean).join(" & ");
  const pad = (n: number) => String(n).padStart(2, "0");
  const cover = imgUrl(images[0] ?? film[0]);

  return (
    <AlbumShell name="album2" color={color}>
      <header className="a2-cover" data-aos="fade-up">
        <p className="a2-script">Album của chúng mình</p>
        {names ? <p className="a2-names">{names}</p> : null}
        {since ? (
          <>
            <p
              className={`a2-year${cover ? " has-img" : ""}`}
              style={cover ? ({ "--img": `url("${cover}")` } as CSSProperties) : undefined}
            >
              {since.getFullYear()}
            </p>
            <p className="a2-since">
              bắt đầu từ {pad(since.getDate())}.{pad(since.getMonth() + 1)}.{since.getFullYear()}
            </p>
          </>
        ) : null}
      </header>

      {SPREADS.map((sp, idx) => {
        const pics = sp.pics.filter((p) => images[p.i]);
        if (!pics.length) return null;
        return (
          <Fragment key={sp.cls}>
            <section className={`a2-spread ${sp.cls}`}>
              {sp.deco?.map((d) => <span className={`a2-deco ${d}`} aria-hidden="true" key={d}></span>)}
              {pics.map((p) => (
                <Photo pic={p} image={images[p.i]} key={p.i} />
              ))}
            </section>

            {/* dải film nằm giữa spread 1 và 2 */}
            {idx === 0 && film.length > 0 ? (
              <div className="abm-box2" data-aos="fade-up">
                <div className="abm-box2-loop">
                  {film.map((image, i) => (
                    <div className="a2-frame" key={i}>
                      <img src={imgUrl(image)} alt={imgAlt(image)} />
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </Fragment>
        );
      })}

      <footer className="a2-end" data-aos="fade-up">
        <span className="a2-end-line" aria-hidden="true"></span>
        <p className="a2-script">và còn nhiều trang nữa</p>
      </footer>
    </AlbumShell>
  );
}

/** Album4 (theme2): timeline theo năm — logic ở /card-cp/js/page/timeline.js */
function Album4({ card, color }: { card: CoupleCard; color: string }) {
  const rows = list(card.acf.alb4_loop);
  const names = [card.acf.male?.name, card.acf.female?.name].filter(Boolean).join(" & ");

  return (
    <AlbumShell name="album4" color={color}>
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
