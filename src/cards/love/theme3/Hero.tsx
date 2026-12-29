import { Fragment } from "react";
import { parseVnDate } from "@/cards/shared/acf";
import type { LoveCard, Person } from "../types";
import Img from "./Img";
import Together from "./Together";

/** Tách tên thành từng chữ (giữ nguyên từ để không ngắt giữa chữ) cho hiệu ứng hiện lần lượt */
function Letters({ text, from }: { text: string; from: number }) {
  let i = from;
  return (
    <span className="line" aria-hidden>
      {text
        .normalize("NFC")
        .split(" ")
        .map((word, w) => (
          <Fragment key={w}>
            {w ? " " : null}
            <span className="word">
              {Array.from(word).map((ch, c) => (
                <span className="ch" key={c} style={{ "--i": i++ } as React.CSSProperties}>
                  {ch}
                </span>
              ))}
            </span>
          </Fragment>
        ))}
    </span>
  );
}

/** `locked`: thiệp có OTP — không preload ảnh đại diện để lúc đầu chỉ tải màn OTP */
function Portrait({ person, zodiac, locked }: { person?: Person; zodiac: string; locked: boolean }) {
  const facts = [person?.age ? `${person.age} tuổi` : "", zodiac].filter(Boolean).join(", ");
  return (
    <div className="item">
      <div className="img">{person?.avatar ? <Img image={person.avatar} eager={!locked} /> : null}</div>
      <p className="meta">
        <strong>{person?.name}</strong>
        {facts}
      </p>
    </div>
  );
}

export default function Hero({ card }: { card: LoveCard }) {
  const { love_male: male, love_female: female } = card.acf;
  const since = parseVnDate(card.acf.love_date);
  const locked = Boolean(card.acf.otp_number);
  const first = male?.name || card.title;

  return (
    <section className="hero" id="top" tabIndex={-1}>
      <div className="wrap">
        <h1 className="names" aria-label={[first, female?.name].filter(Boolean).join(" và ")}>
          <Letters text={first} from={0} />
          {female?.name ? (
            <>
              <span className="amp" aria-hidden>
                &amp;
              </span>
              <Letters text={female.name} from={first.length + 2} />
            </>
          ) : null}
        </h1>

        <div className="portraits">
          <Portrait person={male} zodiac={card.zodiac_labels.male} locked={locked} />
          <Portrait person={female} zodiac={card.zodiac_labels.female} locked={locked} />
        </div>

        {since ? <Together since={since.toISOString()} text={card.acf.love_date || ""} /> : null}
      </div>
    </section>
  );
}
