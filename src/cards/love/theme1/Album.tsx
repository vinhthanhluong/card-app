import { Fragment, type CSSProperties } from "react";
import { imgAlt, imgUrl, list, parseVnDate, type WpImage } from "@/cards/shared/acf";
import type { LoveCard } from "../types";
import Marquee from "@/cards/shared/Marquee";
import AlbumShell from "../common/classic/AlbumShell";

/**
 * Album theme 1 (album2): sổ ảnh scrapbook.
 * Hiệu ứng hiện dần (data-reveal), parallax (.abm-parallax), đường SVG: AlbumShell. Dải film chạy ngang: Marquee.
 */

/* ==============================
 * Mỗi spread là 1 lưới 12 cột, hàng cao bằng 1 cột (--u). Ảnh đặt theo ô lưới để chồng mép lên nhau
 * như ảnh dán tay. Xoay bằng thuộc tính `rotate` để không đụng `transform` của hiệu ứng hiện dần và parallax.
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
    <figure className={`a2-ph a2-${pic.kind ?? "polaroid"}${pic.tape ? ` a2-tape-${pic.tape}` : ""}`} style={style} data-reveal>
      <div className="a2-ph-in">{pic.plx ? <div className="abm-parallax">{img}</div> : img}</div>
    </figure>
  );
}

export default function Album({ card }: { card: LoveCard }) {
  const { acf } = card;
  const images = list(acf.love_theme1_img);
  const film = list(acf.love_theme1_slide);
  const since = parseVnDate(acf.love_date);
  const names = [acf.love_male?.name, acf.love_female?.name].filter(Boolean).join(" & ");
  const pad = (n: number) => String(n).padStart(2, "0");
  const cover = imgUrl(images[0] ?? film[0]);

  return (
    <AlbumShell name="album2">
      <header className="a2-cover" data-reveal>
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
              <div className="abm-box2" data-reveal>
                <Marquee className="abm-box2-loop">
                  {film.map((image, i) => (
                    <div className="a2-frame" key={i}>
                      <img fetchPriority="low" src={imgUrl(image)} alt={imgAlt(image)} />
                    </div>
                  ))}
                </Marquee>
              </div>
            ) : null}
          </Fragment>
        );
      })}

      <footer className="a2-end" data-reveal>
        <span className="a2-end-line" aria-hidden="true"></span>
        <p className="a2-script">và còn nhiều trang nữa</p>
      </footer>
    </AlbumShell>
  );
}

