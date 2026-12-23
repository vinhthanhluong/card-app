import type { CoupleCard } from "@/lib/wp";
import { imgAlt, imgUrl, list } from "@/lib/wp";

/** lib/component/message_card.php */
export default function Message({ card }: { card: CoupleCard }) {
  const { acf } = card;
  const loop = list(acf.mess_loop);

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
              <p className="tt">{acf.mess_ttl1}</p>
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
