"use client";

import { useRef } from "react";
import type { Theme4Data } from "../data";
import { deco, Icon, Photo, TopBar, useNav } from "../ui";

type At = (i: number) => Theme4Data["photos"][number];

/** Dải phim nghiêng, 3 khung ảnh (hình dải phim + lỗ phim cắt từ Figma) */
function Film({ variant, photos }: { variant: "a" | "b"; photos: Theme4Data["photos"] }) {
  return (
    <div className={`t4-cover__film is-${variant}`}>
      <img className="t4-cover__film-bg" src={deco(`cover-film-${variant}`)} alt="" aria-hidden draggable={false} />
      {photos.map((p, i) => (
        <Photo key={i} photo={p} className={`t4-cover__shot is-${i}`} priority={variant === "a"} />
      ))}
    </div>
  );
}

/** Bìa album: hai dải phim, tên cuộn phim; vuốt lên hoặc bấm "Mở album" để vào album */
export default function Cover({ data, photoAt }: { data: Theme4Data; photoAt: At }) {
  const { open } = useNav();
  const startY = useRef<number | null>(null);

  return (
    <section className="t4-screen t4-cover">
      <Photo photo={photoAt(3)} className="t4-cover__bg" />
      <div className="t4-cover__shade" aria-hidden />
      <TopBar title="Cuộn phim" />

      {/* vùng vuốt bìa lên */}
      <div
        className="t4-cover__swipe"
        onTouchStart={(e) => (startY.current = e.touches[0].clientY)}
        onTouchEnd={(e) => {
          if (startY.current !== null && startY.current - e.changedTouches[0].clientY > 60) open("album");
          startY.current = null;
        }}
      >
        <Film variant="a" photos={[photoAt(2), photoAt(1), photoAt(4)]} />
        <Film variant="b" photos={[photoAt(0), photoAt(5), photoAt(3)]} />
      </div>

      <p className="t4-cover__kicker">
        Cuộn số <b>01</b>
        <i>/</i>
        Tháng {data.since?.m ?? "06"}
      </p>
      <h2 className="t4-cover__title">Mùa sóng</h2>
      <Icon name="chevrons-up" className="t4-cover__hint" />
      <button type="button" className="t4-cta t4-cover__open" onClick={() => open("album")}>
        <span>Mở album</span>
        <Icon name="arrow-up" />
      </button>
    </section>
  );
}
