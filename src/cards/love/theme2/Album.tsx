import { list } from "@/cards/shared/acf";
import type { LoveCard } from "../types";
import AlbumShell from "../common/classic/AlbumShell";
import Timeline from "./Timeline";

/** Album theme 2 (album4): hành trình theo năm */
export default function Album({ card }: { card: LoveCard }) {
  const names = [card.acf.love_male?.name, card.acf.love_female?.name].filter(Boolean).join(" & ");

  return (
    <AlbumShell name="album4">
      <header className="a4-head">
        <p className="a4-script">Hành trình</p>
        {names ? <p className="a4-names">{names}</p> : null}
      </header>
      <Timeline rows={list(card.acf.love_theme2_alb)} />
    </AlbumShell>
  );
}
