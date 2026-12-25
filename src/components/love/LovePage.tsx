import {
  imgUrl,
  list,
  parseVnDate,
  type CoupleCard,
  type WpImage,
} from "@/lib/wp";
import Hero from "./Hero";
import { body, display } from "./fonts";
import Ending from "./Ending";
import Journey from "./Journey";
import Letter from "./Letter";
import Moments from "./Moments";
import Music from "./Music";
import Notes from "./Notes";
import Reveal from "./Reveal";
import Otp from "@/components/card/Otp";
import LegacyScripts from "@/components/card/LegacyScripts";

/** Ảnh cho mục "Khoảnh khắc": alb3_loop, trống thì lấy nhóm ảnh khác đầu tiên có ảnh */
function pickPhotos(card: CoupleCard): WpImage[] {
  const { acf } = card;
  const sources = [
    acf.alb3_loop,
    acf.alb1_loop,
    acf.alb2_loop,
    acf.gallery_images,
  ];
  for (const src of sources) {
    const photos = list(src as WpImage[] | false | undefined).filter((p) =>
      imgUrl(p),
    );
    if (photos.length) {
      const seen = new Set<string>();
      return photos.filter(
        (p) => !seen.has(imgUrl(p)) && !!seen.add(imgUrl(p)),
      );
    }
  }
  return [];
}

const OTP_SCRIPTS = ["/card-cp/js/lib/gsap.min.js", "/card-cp/js/otp.js"];

export default function LovePage({ card }: { card: CoupleCard }) {
  const { acf } = card;
  const photos = pickPhotos(card);
  const journey = list(acf.alb4_loop).filter(
    (r) => r.year || r.tit || list(r.image).length,
  );
  const notes = acf.is_memory
    ? list(acf.memory_rt).filter((n) => n.title || n.desc)
    : [];

  const hasLetter = Boolean(acf.mess_desc1 || acf.mess_desc2);
  const since = parseVnDate(acf["date-love"]);

  const otp = Boolean(acf.otp_number);

  return (
    <>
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
        {acf.id_music ? <Music url={acf.id_music} locked={Boolean(acf.otp_number)} /> : null}
      </main>

      {/* OTP dùng chung với theme 1/2: Otp.tsx + /card-cp/js/otp.js + component/_otp.scss (→ otp.css) */}
      {otp ? (
        <>
          {/* eslint-disable-next-line @next/next/no-css-tags */}
          <link
            rel="stylesheet"
            precedence="default"
            href="/card-cp/css/otp.css"
          />
          {/* eslint-disable-next-line @next/next/no-page-custom-font */}
          <link
            rel="stylesheet"
            precedence="default"
            href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600&display=swap"
          />
          <Otp card={card} />
          <LegacyScripts scripts={OTP_SCRIPTS} />
        </>
      ) : null}
    </>
  );
}
