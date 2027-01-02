"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import type { Theme4Data } from "../data";
import { deco, Icon, Photo, TopBar, useNav } from "../ui";

/** Hộp thư: phong bì niêm sáp — chạm con dấu (hoặc "Mở thư") → phong bì mở rồi sang thư tay */
export default function Mailbox({ data, photoAt }: { data: Theme4Data; photoAt: (i: number) => Theme4Data["photos"][number] }) {
  const { open } = useNav();
  const [opening, setOpening] = useState(false);
  const timer = useRef(0);
  const letter = data.letter;
  const title = `Thư gửi ${letter?.to || data.her}`;

  useEffect(() => () => clearTimeout(timer.current), []);

  const openLetter = () => {
    if (!letter || opening) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return open("letter");
    setOpening(true);
    timer.current = window.setTimeout(() => {
      open("letter");
      setOpening(false);
    }, 700);
  };

  return (
    <section className="t4-screen t4-mailbox is-fit" data-opening={opening || undefined}>
      <Photo photo={photoAt(5)} className="t4-mailbox__bg" />
      <div className="t4-mailbox__shade" aria-hidden />
      <TopBar title="Hộp thư" />

      {/* người nhận theo "Người viết thư" ở ACF (nam viết cho nữ / nữ viết cho nam); chưa có thư thì gửi nữ */}
      <h2 className="t4-mailbox__title" style={{ "--len": title.length } as CSSProperties}>
        {title}
      </h2>
      {letter ? (
        <p className="t4-mailbox__meta">
          Từ {letter.from}
          {letter.date ? (
            <>
              <i>•</i>
              {letter.date}
            </>
          ) : null}
        </p>
      ) : null}

      {/* sao + phong bì co lại cho vừa màn thấp (iPhone có thanh địa chỉ) */}
      <div className="t4-stage t4-mailbox__stage">
        <div className="t4-stage__in">
          <Icon name="star" className="t4-mailbox__star is-a" />
          <div className="t4-mailbox__envelope">
            {/* lớp lắc trái phải (tách riêng để không đè góc nghiêng của phong bì) */}
            <div className="t4-mailbox__shake">
              <img src={deco("envelope")} alt="" aria-hidden draggable={false} />
              <button type="button" className="t4-mailbox__seal" onClick={openLetter} disabled={!letter} aria-label="Mở thư">
                <Icon name="heart" />
              </button>
            </div>
          </div>
          <Icon name="star" className="t4-mailbox__star is-b" />
        </div>
      </div>

      <p className="t4-mailbox__hint">{letter ? "Chạm vào con dấu để mở thư" : "Thư đang được viết, quay lại sau nhé"}</p>
      {letter ? (
        <button type="button" className="t4-cta t4-mailbox__open" onClick={openLetter}>
          <span>Mở thư</span>
          <Icon name="mail-open" size={20} />
        </button>
      ) : null}
    </section>
  );
}
