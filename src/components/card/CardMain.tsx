import type { CoupleCard, Person } from "@/lib/wp";
import { imgAlt, imgUrl, list } from "@/lib/wp";
import { Hearts } from "./icons";
import CounterTheme2 from "./CounterTheme2";

/** Phần .tpl-main trong single-couple_card.php */
export default function CardMain({ card }: { card: CoupleCard }) {
  const { acf } = card;
  const theme = card.terms.cate;
  const images = list(acf.gallery_images);

  return (
    <div className={`tpl-main ${theme}`} data-theme={theme}>
      <div className="love-slider">
        {images.length > 0 ? (
          <div className="love-slr">
            {images.map((image, i) => (
              <div className="lover-slider-img" key={i}>
                <img src={imgUrl(image)} alt={imgAlt(image)} />
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {/* Memory Button of Theme1 */}
      {acf.is_memory && theme === "theme1" ? (
        <p className="memory-button" id="openMemory">
          <Hearts />
          Xem kỉ niệm
        </p>
      ) : null}

      {theme === "theme2" ? (
        <>
          <CounterTheme2 card={card} />
          <p className="counter2-btn" id="counter2_btn">
            {" "}
            <Hearts />
            Đếm ngày yêu
          </p>
        </>
      ) : null}

      <div className="ilove">
        <div className="ilove-dots"></div>
        <div className="ilove-wrapper">
          <LoverItem className="ilove-male" person={acf.male} zodiacLabel={card.zodiac_labels.male} />
          <LoverItem className="ilove-female" person={acf.female} zodiacLabel={card.zodiac_labels.female} />
        </div>
      </div>
    </div>
  );
}

function LoverItem({ className, person, zodiacLabel }: { className: string; person?: Person; zodiacLabel: string }) {
  return (
    <div className={`ilove-item ${className}`}>
      <p className="ilove-img">
        <img src={imgUrl(person?.avatar)} alt={person?.name || ""} />
      </p>
      <p className="ilove-name">{person?.name}</p>
      <div className="ilove-info">
        <p className="ilove-age">{person?.age}</p>
        <p className={`ilove-zodiac  ${person?.zodiac || ""}`}>{zodiacLabel}</p>
      </div>
    </div>
  );
}
