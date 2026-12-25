import { list } from "@/cards/shared/acf";
import type { LoveCard } from "../types";
import ClassicPage from "../common/classic/ClassicPage";
import Counter from "./Counter";
import AlbumBg from "./AlbumBg";
import Album from "./Album";
import Message from "./Message";

/** Theme 2 — album ảnh cũ: màn Đếm ngày yêu + bìa bg_alb1 + album4 (timeline) + lời nhắn */
export default function Theme2({ card }: { card: LoveCard }) {
  const { acf } = card;
  return (
    <ClassicPage
      theme="theme2"
      card={card}
      mainSlot={<Counter since={acf["date-love"]} images={list(acf.gallery_images)} male={acf.male} female={acf.female} />}
    >
      <AlbumBg card={card} />
      <Album card={card} />
      <Message card={card} />
    </ClassicPage>
  );
}
