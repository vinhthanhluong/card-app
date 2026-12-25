import type { LoveCard } from "../types";
import { imgAlt, imgUrl, list } from "@/cards/shared/acf";

/** lib/component/counter_card_theme2.php — logic đếm ở /cards/love/js/page/top.js */
export default function Counter({ card }: { card: LoveCard }) {
  const { acf } = card;
  const images = list(acf.gallery_images);

  return (
    <div className="counter-screen" id="counterScreen" data-love={acf["date-love"] || ""}>
      <div className="abm-close" id="counter2_close_btn">
        quay lại
      </div>
      <div className="wrap-postcard">
        <div className="postcard">
          <div className="stamp" aria-hidden="true"></div>
          {/* Photo section */}
          <div className="photo-section">
            <div className="photo-frame">
              <div className="photo-placeholder">
                {images.length > 0 ? (
                  <div className="slider">
                    {images.map((image, i) => (
                      <div className="slider-img" key={i}>
                        <img src={imgUrl(image)} alt={imgAlt(image)} />
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
            <div className="save-date-text">Save the Date</div>
          </div>
          <div className="counter-info">
            <div className="counter-title">Chúng mình đã yêu nhau</div>
            <div className="time-display">
              <div className="time-unit">
                <div className="time-number" id="days">
                  <span>000</span>
                </div>
                <div className="time-label">ngày</div>
              </div>
              <div className="time-unit">
                <div className="time-number" id="hours">
                  00
                </div>
                <div className="time-label">giờ</div>
              </div>
              <div className="time-unit">
                <div className="time-number" id="minutes">
                  00
                </div>
                <div className="time-label">phút</div>
              </div>
            </div>
          </div>
          {/* Info section */}
          <div className="info-section">
            <div className="names">
              <span>{acf.male?.name}</span>
              <span className="and">&amp;</span>
              <span>{acf.female?.name}</span>
            </div>
            <div className="month-title" id="monthTitle">
              September
            </div>
            <div className="calendar">
              <div className="calendar-grid" id="calendar"></div>
            </div>
            <div className="location">Mỗi khoảnh khắc bên nhau</div>
            <div className="tagline">đều là một kỷ niệm đang thành hình</div>
          </div>
        </div>
      </div>
    </div>
  );
}
