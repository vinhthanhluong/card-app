import type { CoupleCard } from "@/lib/wp";
import { imgAlt, imgUrl, list } from "@/lib/wp";

/** lib/component/message_card.php */
export default function Message({ card }: { card: CoupleCard }) {
  const { acf } = card;
  const loop = list(acf.mess_loop);

  if (card.terms.cate === "theme1") return <Letter card={card} />;

  return (
    <div className="imessage efftype1">
      <div className="imess-wrap efftype1-wrap">
        <div className="imess-close">quay lại</div>
        <div className="imess-fimg">
          <img src={imgUrl(acf.mess_thumb)} alt="album" />
        </div>
        <div className="imess-slider">
          <p className="imess-ftxt">Những khoảnh khắc</p>
          <div className="imess-slider-loop">
            {loop.map((image, i) => (
              <div className="imess-slr-img" key={i}>
                <img src={imgUrl(image)} alt={imgAlt(image)} />
              </div>
            ))}
          </div>
        </div>
        <div className="imess-box">
          <div className="imess-bx1 clearfix">
            <div className="imess-img">
              <img src={imgUrl(acf.mess_img1)} alt="album" />
              <span>{acf.mess_date1}</span>
            </div>
            <div className="imess-desc">
              {/* tiêu đề có HTML từ WP, vd: Lời nhắn <span>2025</span> */}
              <p className="tt" dangerouslySetInnerHTML={{ __html: acf.mess_ttl1 || "" }} />
              {/* WYSIWYG từ WP */}
              <div className="dsc" dangerouslySetInnerHTML={{ __html: acf.mess_desc1 || "" }} />
            </div>
          </div>
          <div className="imess-bx2 clearfix">
            <div className="imess-ig">
              <div className="imess-img1">
                <img src={imgUrl(acf.mess_img2)} alt="album" />
                <span>{acf.mess_date2}</span>
              </div>
              <div className="imess-img2">
                <img src={imgUrl(acf.mess_img3)} alt="album" />
              </div>
            </div>
            <div className="imess-desc" dangerouslySetInnerHTML={{ __html: acf.mess_desc2 || "" }} />
          </div>
        </div>
        <div className="imess-end">
          <div className="imess-parallax">
            <div className="imess-plx">
              <img src={imgUrl(acf.mess_img_end)} alt="album" />
            </div>
          </div>
          <p className="imess-end-tt">Kỷ niệm</p>
          <div className="imess-info">
            <p className="imess-name">{acf.male?.name}</p>
            <div className="imess-heart">
              <img src="/card-cp/images/line-heart-rate.webp" alt="album" />
            </div>
            <p className="imess-name">{acf.female?.name}</p>
            <p className="imess-date">{acf["date-love"]}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Theme1: lá thư dán ảnh. Giữ .imessage / .imess-close / .imess-slider .imess-slider-loop
 * vì common.js mở-đóng panel và chạy infiniteslide trên các class này.
 */
function Letter({ card }: { card: CoupleCard }) {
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
