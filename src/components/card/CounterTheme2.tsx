import type { CoupleCard } from "@/lib/wp";
import { imgAlt, imgUrl, list } from "@/lib/wp";

/** lib/component/counter_card_theme2.php — logic đếm ở /card-cp/js/page/top.js */
export default function CounterTheme2({ card }: { card: CoupleCard }) {
  const { acf } = card;
  const images = list(acf.gallery_images);

  return (
    <div className="counter-screen" id="counterScreen" data-love={acf["date-love"] || ""}>
      <div className="abm-close" id="counter2_close_btn">
        quay lại
      </div>
      <div className="wrap-postcard">
        <div className="postcard">
          <div className="stamp">💌</div>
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
            <div className="counter-title">CHÚNG TA ĐÃ YÊU NHAU</div>
            <div className="time-display">
              <div className="time-unit">
                <div className="time-number" id="days">
                  <span>000</span>
                </div>
                <div className="time-label">NGÀY</div>
              </div>
              <div className="time-unit">
                <div className="time-number" id="hours">
                  00
                </div>
                <div className="time-label">GIỜ</div>
              </div>
              <div className="time-unit">
                <div className="time-number" id="minutes">
                  00
                </div>
                <div className="time-label">PHÚT</div>
              </div>
            </div>
          </div>
          {/* Info section */}
          <div className="info-section">
            <div className="names">
              <span>{acf.male?.name}</span>
              <span className="and">and</span>
              <span>{acf.female?.name}</span>
            </div>
            <div className="month-title" id="monthTitle">
              September
            </div>
            <div className="calendar">
              <div className="calendar-grid" id="calendar"></div>
            </div>
            <div className="location">EVERY MOMENT WITH YOU</div>
            <div className="tagline">is a beautiful memory in the making</div>
          </div>
        </div>
      </div>
    </div>
  );
}
