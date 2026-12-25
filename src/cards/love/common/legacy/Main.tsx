import type { ReactNode } from "react";
import { imgAlt, imgUrl, list } from "@/cards/shared/acf";
import type { LoveCard, Person } from "../../types";

/**
 * Trang chính .tpl-main (single-couple_card.php) dùng chung theme 1/2.
 * `slot`: phần riêng của theme, nằm giữa slider và 2 người (nút Xem kỉ niệm / màn Đếm ngày yêu).
 */
export default function Main({ theme, card, slot }: { theme: string; card: LoveCard; slot?: ReactNode }) {
  const { acf } = card;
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

      {slot}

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
