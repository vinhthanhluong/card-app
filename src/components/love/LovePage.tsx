import { imgUrl, list, parseVnDate, type CardAcf, type CoupleCard, type WpImage } from "@/lib/wp";
import Hero from "./Hero";
import { body, display } from "./fonts";
import Ending from "./Ending";
import Journey from "./Journey";
import Letter from "./Letter";
import Lock from "./Lock";
import Moments from "./Moments";
import Music from "./Music";
import Notes from "./Notes";
import Reveal from "./Reveal";

const THEME1_ALBUM: Record<string, keyof CardAcf> = {
  album1: "alb1_loop",
  album2: "alb2_loop",
  album3: "alb3_loop",
};

/** Ảnh cho mục "Khoảnh khắc": album đã chọn trong WP, nếu trống thì lấy album khác có ảnh */
function pickPhotos(card: CoupleCard): WpImage[] {
  const { acf, terms } = card;
  const chosen = THEME1_ALBUM[terms.albums_theme1];
  const sources = [chosen ? acf[chosen] : undefined, acf.alb_bg_loop, acf.alb1_loop, acf.alb2_loop, acf.alb3_loop, acf.gallery_images];
  for (const src of sources) {
    const photos = list(src as WpImage[] | false | undefined).filter((p) => imgUrl(p));
    if (photos.length) {
      const seen = new Set<string>();
      return photos.filter((p) => !seen.has(imgUrl(p)) && !!seen.add(imgUrl(p)));
    }
  }
  return [];
}

export default function LovePage({ card }: { card: CoupleCard }) {
  const { acf } = card;
  const photos = pickPhotos(card);
  const journey = list(acf.alb4_loop).filter((r) => r.year || r.tit || list(r.image).length);
  const notes = acf.is_memory ? list(acf.memory_rt).filter((n) => n.title || n.desc) : [];

  const hasLetter = Boolean(acf.mess_desc1 || acf.mess_desc2);
  const since = parseVnDate(acf["date-love"]);

  return (
    <main className={`love theme3 ${display.variable} ${body.variable}`}>
      <Hero card={card} />
      {photos.length ? <Moments photos={photos} /> : null}
      {journey.length ? <Journey rows={journey} /> : null}
      {notes.length ? <Notes items={notes} /> : null}
      {hasLetter ? <Letter acf={acf} /> : null}

      <Ending
        image={acf.mess_img_end}
        male={acf.male?.name}
        female={acf.female?.name}
        since={since?.toISOString()}
        title={card.title}
      />

      <Reveal />
      {acf.id_music ? <Music url={acf.id_music} /> : null}
      {acf.otp_number ? <Lock code={String(acf.otp_number)} cardKey={card.slug} /> : null}
    </main>
  );
}
