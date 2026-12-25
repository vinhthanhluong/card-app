import { imgAlt, imgUrl, list } from "@/cards/shared/acf";
import type { LoveCard } from "../types";

/**
 * Theme1: lá thư dán ảnh. Giữ .imessage / .imess-close / .imess-slider .imess-slider-loop
 * vì common.js mở-đóng panel và chạy infiniteslide trên các class này.
 */
export default function Message({ card }: { card: LoveCard }) {
  const { acf } = card;
  const loop = list(acf.mess_loop);
  const names = [acf.male?.name, acf.female?.name].filter(Boolean);

  return (
    <div className="imessage efftype1 t1">
      <div className="imess-wrap efftype1-wrap">
        <div className="imess-close">quay lại</div>

        {acf.mess_thumb ? (
          <figure className="lt-cover">
            <img src={imgUrl(acf.mess_thumb)} alt={imgAlt(acf.mess_thumb) || "ảnh bìa"} />
          </figure>
        ) : null}

        {loop.length > 0 ? (
          <div className="imess-slider">
            <p className="lt-script">Những khoảnh khắc</p>
            <div className="imess-slider-loop">
              {loop.map((image, i) => (
                <div className="lt-frame" key={i}>
                  <img src={imgUrl(image)} alt={imgAlt(image)} />
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <article className="lt-paper">
          {acf.mess_ttl1 ? <h2 className="lt-title" dangerouslySetInnerHTML={{ __html: acf.mess_ttl1 }} /> : null}

          <div className="lt-block lt-b1">
            {acf.mess_img1 ? (
              <figure className="lt-pic lt-pic-l">
                <img src={imgUrl(acf.mess_img1)} alt="" />
                {acf.mess_date1 ? <figcaption>{acf.mess_date1}</figcaption> : null}
              </figure>
            ) : null}
            <div className="lt-text" dangerouslySetInnerHTML={{ __html: acf.mess_desc1 || "" }} />
          </div>

          <div className="lt-block lt-b2">
            <div className="lt-pics-r">
              {acf.mess_img2 ? (
                <figure className="lt-pic">
                  <img src={imgUrl(acf.mess_img2)} alt="" />
                  {acf.mess_date2 ? <figcaption>{acf.mess_date2}</figcaption> : null}
                </figure>
              ) : null}
              {acf.mess_img3 ? (
                <figure className="lt-pic lt-pic-2">
                  <img src={imgUrl(acf.mess_img3)} alt="" />
                </figure>
              ) : null}
            </div>
            <div className="lt-text" dangerouslySetInnerHTML={{ __html: acf.mess_desc2 || "" }} />
          </div>

          {names.length ? <p className="lt-sign">{names.join(" & ")}</p> : null}
        </article>

        <div className="imess-end">
          <div className="imess-parallax">
            <div className="imess-plx">
              <img src={imgUrl(acf.mess_img_end)} alt="" />
            </div>
          </div>
          <div className="lt-end">
            <p className="lt-end-script">Kỷ niệm</p>
            <p className="lt-end-year">{acf["date-love"]}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
