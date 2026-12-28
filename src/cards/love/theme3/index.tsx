import { imgUrl, list, parseVnDate, type WpImage } from "@/cards/shared/acf";
import type { LoveCard } from "../types";
import LockGate from "../common/LockGate";
import OtpLock from "../common/OtpLock";
import Hero from "./Hero";
import { body, display } from "./fonts";
import Ending from "./Ending";
import Journey from "./Journey";
import Letter from "./Letter";
import Moments from "./Moments";
import Music from "./Music";
import Notes from "./Notes";
import Reveal from "./Reveal";

/** Ảnh cho mục "Khoảnh khắc": alb3_loop, trống thì lấy nhóm ảnh khác đầu tiên có ảnh */
function pickPhotos(card: LoveCard): WpImage[] {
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

export default function Theme3({ card }: { card: LoveCard }) {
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
      {/* style theme 3: build riêng (npm run css:card → public/cards/love/css/theme3.css), chỉ tải ở theme này */}
      {/* eslint-disable-next-line @next/next/no-css-tags */}
      <link rel="stylesheet" precedence="default" href="/cards/love/css/theme3.css" />
      <main className={`love theme3 ${display.variable} ${body.variable}`}>
        {/* thiệp có mã: HTML ban đầu chỉ có màn OTP, nội dung dựng sau (LockGate) */}
        <LockGate locked={otp}>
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
        </LockGate>
        {acf.id_music ? <Music url={acf.id_music} locked={Boolean(acf.otp_number)} /> : null}
      </main>

      {otp ? <OtpLock code={String(acf.otp_number)} /> : null}
    </>
  );
}
