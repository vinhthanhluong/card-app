"use client";

import type { ReactNode } from "react";
import { imgAlt, imgUrl, type WpImage } from "@/cards/shared/acf";
import type { Person } from "../../types";
import { pinnedStyle } from "@/cards/shared/scrollLock";
import { usePanels } from "./panels";
import Slider, { Dots, useSlider } from "./Slider";

/** Cách chạy slider của từng theme */
const SLIDER = {
  theme1: { mode: "fade", arrows: false },
  theme2: { mode: "slide", arrows: true },
} as const;

/**
 * Trang chính .tpl-main dùng chung theme 1/2: slider ảnh + 2 người.
 * `slot`: phần riêng của theme, nằm giữa slider và 2 người (nút Xem kỉ niệm / màn Đếm ngày yêu).
 * Bị ghim (không cuộn) trong lúc bìa album phủ lên.
 */
export default function Main({
  theme,
  images,
  male,
  female,
  zodiac,
  slot,
}: {
  theme: keyof typeof SLIDER;
  images: WpImage[];
  male?: Person;
  female?: Person;
  zodiac: { male: string; female: string };
  slot?: ReactNode;
}) {
  const { pinnedAt, panel } = usePanels();
  // panel nào đang phủ kín trang chính thì dừng tự chạy cho đỡ tốn
  const slider = useSlider(images.length, { paused: panel !== null && panel !== "counter" });
  const cfg = SLIDER[theme];

  return (
    <div className={`tpl-main ${theme}`} style={pinnedStyle(pinnedAt)}>
      <div className="love-slider">
        {images.length > 0 ? (
          <Slider
            mode={cfg.mode}
            arrows={cfg.arrows}
            slides={images.map((image, i) => (
              <img src={imgUrl(image)} alt={imgAlt(image)} key={i} />
            ))}
            {...slider}
          />
        ) : null}
      </div>

      {slot}

      <div className="ilove">
        <div className="ilove-dots">
          <Dots count={images.length} index={slider.index} go={slider.go} />
        </div>
        <div className="ilove-wrapper">
          <LoverItem className="ilove-male" person={male} zodiacLabel={zodiac.male} />
          <LoverItem className="ilove-female" person={female} zodiacLabel={zodiac.female} />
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
