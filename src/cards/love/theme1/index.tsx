import type { LoveCard } from "../types";
import LegacyPage from "../common/legacy/LegacyPage";
import { Hearts } from "../common/legacy/icons";
import Memory from "./Memory";
import AlbumBg from "./AlbumBg";
import Album from "./Album";
import Message from "./Message";

/** Theme 1 — sổ ảnh scrapbook: Memory + bìa bg_alb2 + album2 + lá thư */
export default function Theme1({ card }: { card: LoveCard }) {
  return (
    <LegacyPage
      theme="theme1"
      card={card}
      mainSlot={
        card.acf.is_memory ? (
          <p className="memory-button" id="openMemory">
            <Hearts />
            Xem kỉ niệm
          </p>
        ) : null
      }
    >
      <Memory card={card} />
      <AlbumBg card={card} />
      <Album card={card} />
      <Message card={card} />
    </LegacyPage>
  );
}
