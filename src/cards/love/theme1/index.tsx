import { list } from "@/cards/shared/acf";
import type { LoveCard } from "../types";
import ClassicPage from "../common/classic/ClassicPage";
import Memory from "./Memory";
import { MemoryButton } from "./MemoryParts";
import AlbumBg from "./AlbumBg";
import Album from "./Album";
import Message from "./Message";

/** Theme 1 — sổ ảnh scrapbook: Memory + bìa bg_alb2 + album2 + lá thư */
export default function Theme1({ card }: { card: LoveCard }) {
  return (
    <ClassicPage theme="theme1" card={card} images={list(card.acf.love_theme1_main)} mainSlot={card.acf.love_theme1_is_memory ? <MemoryButton /> : null}>
      <Memory card={card} />
      <AlbumBg card={card} />
      <Album card={card} />
      <Message card={card} />
    </ClassicPage>
  );
}
