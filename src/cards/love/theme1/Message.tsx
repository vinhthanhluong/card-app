import { imgAlt, imgUrl, list } from "@/cards/shared/acf";
import type { LoveCard } from "../types";
import Marquee from "@/cards/shared/Marquee";
import MessageShell from "../common/classic/MessageShell";

/** Lời nhắn theme 1: lá thư dán ảnh */
export default function Message({ card }: { card: LoveCard }) {
  const { acf } = card;
  const loop = list(acf.love_theme_mess_loop);
  const names = [acf.love_male?.name, acf.love_female?.name].filter(Boolean);

  return (
    <MessageShell className="t1">

      {acf.love_theme_mess_thumb ? (
        <figure className="lt-cover">
          <img fetchPriority="low" src={imgUrl(acf.love_theme_mess_thumb)} alt={imgAlt(acf.love_theme_mess_thumb) || "ảnh bìa"} />
        </figure>
      ) : null}

      {loop.length > 0 ? (
        <div className="imess-slider">
          <p className="lt-script">Những khoảnh khắc</p>
          <Marquee className="imess-slider-loop">
            {loop.map((image, i) => (
              <div className="lt-frame" key={i}>
                <img fetchPriority="low" src={imgUrl(image)} alt={imgAlt(image)} />
              </div>
            ))}
          </Marquee>
        </div>
      ) : null}

      <article className="lt-paper">
        {acf.love_theme_mess_ttl1 ? <h2 className="lt-title" dangerouslySetInnerHTML={{ __html: acf.love_theme_mess_ttl1 }} /> : null}

        <div className="lt-block lt-b1">
          {acf.love_theme_mess_img1 ? (
            <figure className="lt-pic lt-pic-l">
              <img fetchPriority="low" src={imgUrl(acf.love_theme_mess_img1)} alt="" />
              {acf.love_theme_mess_date1 ? <figcaption>{acf.love_theme_mess_date1}</figcaption> : null}
            </figure>
          ) : null}
          <div className="lt-text" dangerouslySetInnerHTML={{ __html: acf.love_theme_mess_desc1 || "" }} />
        </div>

        <div className="lt-block lt-b2">
          <div className="lt-pics-r">
            {acf.love_theme_mess_img2 ? (
              <figure className="lt-pic">
                <img fetchPriority="low" src={imgUrl(acf.love_theme_mess_img2)} alt="" />
                {acf.love_theme_mess_date2 ? <figcaption>{acf.love_theme_mess_date2}</figcaption> : null}
              </figure>
            ) : null}
            {acf.love_theme_mess_img3 ? (
              <figure className="lt-pic lt-pic-2">
                <img fetchPriority="low" src={imgUrl(acf.love_theme_mess_img3)} alt="" />
              </figure>
            ) : null}
          </div>
          <div className="lt-text" dangerouslySetInnerHTML={{ __html: acf.love_theme_mess_desc2 || "" }} />
        </div>

        {names.length ? <p className="lt-sign">{names.join(" & ")}</p> : null}
      </article>

      <div className="imess-end">
        <div className="imess-parallax">
          <div className="imess-plx">
            <img fetchPriority="low" src={imgUrl(acf.love_theme_mess_img_end)} alt="" />
          </div>
        </div>
        <div className="lt-end">
          <p className="lt-end-script">Kỷ niệm</p>
          <p className="lt-end-year">{acf.love_date}</p>
        </div>
      </div>
    </MessageShell>
  );
}
