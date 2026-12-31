import { imgUrl, list, parseVnDate, type WpImage } from "@/cards/shared/acf";
import type { LoveCard } from "../types";
import LockGate from "@/cards/shared/LockGate";
import OtpLock from "../common/OtpLock";
import Hero from "./Hero";
import { body, display } from "./fonts";
import Ending from "./Ending";
import Journey from "./Journey";
import Letter from "./Letter";
import Moments from "./Moments";
import { MusicProvider } from "@/cards/shared/music";
import MusicToggle from "./Music";
import Notes from "./Notes";
import Reveal from "./Reveal";

const CSS = "/cards/love/css/theme3.css";

/** Ảnh cho mục "Khoảnh khắc": love_theme3_alb, trống thì lấy nhóm ảnh khác đầu tiên có ảnh */
function pickPhotos(card: LoveCard): WpImage[] {
  const { acf } = card;
  const sources = [
    acf.love_theme3_alb,
    acf.alb1_loop,
    acf.love_theme1_img,
    acf.love_theme1_main,
    acf.love_theme2_main,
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
  const journey = list(acf.love_theme2_alb).filter(
    (r) => r.year || r.tit || list(r.image).length,
  );
  const notes = acf.love_theme1_is_memory
    ? list(acf.love_theme1_memory_timeline).filter((n) => n.title || n.desc)
    : [];

  const hasLetter = Boolean(
    acf.love_theme_mess_desc1 || acf.love_theme_mess_desc2,
  );
  const since = parseVnDate(acf.love_date);

  const otp = Boolean(acf.otp_number);
  const music = acf.id_music;

  const gate = (
    <>
      {/* thiệp có mã: HTML ban đầu chỉ có màn OTP, nội dung + css dựng sau (LockGate).
          Nhạc (MusicProvider) bọc ngoài LockGate: iframe tải ngay từ đầu, kịp mồi trong lần chạm mở khoá — xem shared/music.tsx */}
      {/* style theme 3: build riêng (npm run css:card → public/cards/love/css/theme3.css), chỉ tải ở theme này */}
      <LockGate locked={otp} css={[CSS]}>
        <Hero card={card} />
        {photos.length ? <Moments photos={photos} /> : null}
        {journey.length ? <Journey rows={journey} /> : null}
        {notes.length ? <Notes items={notes} /> : null}
        {hasLetter ? <Letter acf={acf} /> : null}

        <Ending
          image={acf.love_theme_mess_img_end}
          male={acf.love_male?.name}
          female={acf.love_female?.name}
          since={since?.toISOString()}
          title={card.title}
        />

        <Reveal />
        {music ? <MusicToggle /> : null}
      </LockGate>
    </>
  );

  return (
    <>
      <main className={`love theme3 ${display.variable} ${body.variable}`}>
        {music ? (
          <MusicProvider url={music} locked={otp} autoplay loop>
            {gate}
          </MusicProvider>
        ) : (
          gate
        )}
      </main>

      {otp ? <OtpLock code={String(acf.otp_number)} /> : null}
    </>
  );
}
