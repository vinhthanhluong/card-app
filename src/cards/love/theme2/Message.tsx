import { imgAlt, imgUrl, list } from "@/cards/shared/acf";
import type { LoveCard } from "../types";
import Marquee from "@/cards/shared/Marquee";
import MessageShell from "../common/classic/MessageShell";

/** Lời nhắn theme 2: ảnh bìa, dải ảnh chạy ngang, 2 đoạn thư kèm ảnh, kết bằng nhịp tim */
export default function Message({ card }: { card: LoveCard }) {
  const { acf } = card;
  const loop = list(acf.love_theme_mess_loop);

  return (
    <MessageShell>
      <div className="imess-fimg">
        <img fetchPriority="low" src={imgUrl(acf.love_theme_mess_thumb)} alt="album" />
      </div>
      <div className="imess-slider">
        <p className="imess-ftxt">Những khoảnh khắc</p>
        <Marquee className="imess-slider-loop">
          {loop.map((image, i) => (
            <div className="imess-slr-img" key={i}>
              <img fetchPriority="low" src={imgUrl(image)} alt={imgAlt(image)} />
            </div>
          ))}
        </Marquee>
      </div>
      <div className="imess-box">
        <div className="imess-bx1 clearfix">
          <div className="imess-img">
            <img fetchPriority="low" src={imgUrl(acf.love_theme_mess_img1)} alt="album" />
            <span>{acf.love_theme_mess_date1}</span>
          </div>
          <div className="imess-desc">
            {/* tiêu đề có HTML từ WP, vd: Lời nhắn <span>2025</span> */}
            <p className="tt" dangerouslySetInnerHTML={{ __html: acf.love_theme_mess_ttl1 || "" }} />
            {/* WYSIWYG từ WP */}
            <div className="dsc" dangerouslySetInnerHTML={{ __html: acf.love_theme_mess_desc1 || "" }} />
          </div>
        </div>
        <div className="imess-bx2 clearfix">
          <div className="imess-ig">
            <div className="imess-img1">
              <img fetchPriority="low" src={imgUrl(acf.love_theme_mess_img2)} alt="album" />
              <span>{acf.love_theme_mess_date2}</span>
            </div>
            <div className="imess-img2">
              <img fetchPriority="low" src={imgUrl(acf.love_theme_mess_img3)} alt="album" />
            </div>
          </div>
          <div className="imess-desc" dangerouslySetInnerHTML={{ __html: acf.love_theme_mess_desc2 || "" }} />
        </div>
      </div>
      <div className="imess-end">
        <div className="imess-parallax">
          <div className="imess-plx">
            <img fetchPriority="low" src={imgUrl(acf.love_theme_mess_img_end)} alt="album" />
          </div>
        </div>
        <p className="imess-end-tt">Kỷ niệm</p>
        <div className="imess-info">
          <p className="imess-name">{acf.love_male?.name}</p>
          <div className="imess-heart">
            <img fetchPriority="low" src="/cards/love/images/line-heart-rate.webp" alt="album" />
          </div>
          <p className="imess-name">{acf.love_female?.name}</p>
          <p className="imess-date">{acf.love_date}</p>
        </div>
      </div>
    </MessageShell>
  );
}
