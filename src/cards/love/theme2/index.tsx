import type { LoveCard } from "../types";
import LegacyPage, { ASSETS } from "../common/legacy/LegacyPage";
import { Hearts } from "../common/legacy/icons";
import Counter from "./Counter";
import AlbumBg from "./AlbumBg";
import Album from "./Album";
import Message from "./Message";

/** Theme 2 — album ảnh cũ: màn Đếm ngày yêu + bìa bg_alb1 + album4 (timeline) + lời nhắn */
export default function Theme2({ card }: { card: LoveCard }) {
  return (
    <LegacyPage
      theme="theme2"
      card={card}
      scripts={[`${ASSETS}/js/page/timeline.js`]}
      mainSlot={
        <>
          <Counter card={card} />
          <p className="counter2-btn" id="counter2_btn">
            {" "}
            <Hearts />
            Đếm ngày yêu
          </p>
        </>
      }
    >
      <AlbumBg card={card} />
      <Album card={card} />
      <Message card={card} />
    </LegacyPage>
  );
}
