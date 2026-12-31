"use client";

import type { Letter as LetterData, Photo as PhotoData } from "../data";
import { deco, Cta, Icon, Photo, TopBar, useNav } from "../ui";

/**
 * Lá thư tay (dùng cho thư và hồi âm): ngày, lời chào, nội dung, ảnh lấy liền + chữ ký.
 * Thư dài thì lá thư dài ra, màn hình cuộn.
 */
export default function Letter({ letter, kind, hasReply, bg }: { letter: LetterData; kind: "letter" | "reply"; hasReply: boolean; bg: PhotoData }) {
  const { open, home } = useNav();
  const greeting = kind === "letter" ? `Gửi ${letter.to},` : `${letter.to} ơi,`;

  return (
    <section className="t4-screen t4-letter">
      <Photo photo={bg} className="t4-letter__bg" />
      <div className="t4-letter__shade" aria-hidden />
      <TopBar title={kind === "letter" ? "Thư tay" : "Hồi âm"} right="home" />

      <article className="t4-letter__paper">
        <span className="t4-letter__tape" aria-hidden />
        <header className="t4-letter__head">
          <p className="t4-letter__date">{letter.date}</p>
          <Icon name="mail-open" className="t4-letter__mail" size={30} />
        </header>
        <p className="t4-letter__hello">{greeting}</p>
        {/* nội dung thư là HTML từ ACF (wysiwyg), như các theme khác */}
        <div className="t4-letter__body" dangerouslySetInnerHTML={{ __html: letter.body }} />
        <footer className="t4-letter__foot">
          {letter.photo ? (
            <figure className="t4-letter__snap">
              <Photo photo={letter.photo} />
              <span className="t4-letter__snap-tape" aria-hidden />
            </figure>
          ) : (
            <span />
          )}
          <p className="t4-letter__sign">
            <img src={deco("heart-hand-red")} alt="" aria-hidden className="t4-letter__heart" />
            {letter.from}
          </p>
        </footer>
      </article>

      {kind === "letter" && hasReply ? (
        <Cta className="t4-letter__cta" iconName="arrow-right" onClick={() => open("reply")}>
          Xem hồi âm
        </Cta>
      ) : (
        <Cta className="t4-letter__cta" iconName="house-dark" onClick={home}>
          Về trang chính
        </Cta>
      )}
    </section>
  );
}
