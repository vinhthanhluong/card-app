"use client";

import type { CSSProperties } from "react";
import { useMusic } from "@/cards/shared/music";
import { ALBUM_SIZE, type Theme4Data } from "../data";
import { CountUp, Icon, Photo, useDays, useNav } from "../ui";

/** Trang chính: ảnh lớn, tên hai người, số ngày bên nhau, cuộn phim (album) và 3 lối vào */
export default function Main({ data, photoAt }: { data: Theme4Data; photoAt: (i: number) => Theme4Data["photos"][number] }) {
  const { open } = useNav();
  const music = useMusic();
  const days = useDays(data.since?.iso);
  const names = `${data.her} & ${data.him}`;
  // số ảnh album thật; không có ảnh album thì ẩn lối vào album (ô cuộn phim + chạm ảnh lớn)
  const count = Math.min(data.album.filter(Boolean).length, ALBUM_SIZE);

  return (
    <section className="t4-screen t4-main is-fit">
      <Photo photo={photoAt(0)} className="t4-main__hero" priority />
      <div className="t4-main__shade" aria-hidden />
      <div className="t4-paper" aria-hidden />

      <p className="t4-main__brand">
        <Icon name="waves" />
        <span>Nhật ký biển</span>
      </p>
      {/* mở màn nhạc (muốn tắt nhạc thì bấm pause ở đó); đang phát thì sóng âm nhún nhẹ */}
      <button type="button" className="t4-main__music t4-music" data-on={music?.playing ?? false} onClick={() => open("player")}>
        <Icon name="soundwave" />
        <span>Nhạc</span>
      </button>

      {/* chạm vào ảnh lớn cũng mở album */}
      {count ? <button type="button" className="t4-main__frame" onClick={() => open("album")} aria-label="Mở album" /> : null}

      <div className="t4-main__memory">
        {data.since ? (
          <p className="t4-main__date">
            {data.since.d}
            <i>/</i>
            {data.since.m}
            <i>/</i>
            {data.since.y}
          </p>
        ) : null}
        <h1 className="t4-main__names" style={{ "--len": names.length } as CSSProperties}>
          {names}
        </h1>
        <div className="t4-main__rule" aria-hidden>
          <span />
          <Icon name="star" />
          <span />
        </div>
        {data.since ? (
          <button type="button" className="t4-main__days" onClick={() => open("story")}>
            {days === null ? (
              "\u00a0"
            ) : (
              <>
                <CountUp value={days} delay={500} /> ngày bên nhau
              </>
            )}
            <Icon name="chevron-right" />
          </button>
        ) : null}
      </div>

      {count ? (
        <button type="button" className="t4-main__roll" onClick={() => open("album")}>
          <Photo photo={photoAt(1)} className="t4-main__thumb" />
          <span className="t4-main__roll-text">
            <b>Cuộn phim mùa hạ</b>
            <small>{count} khoảnh khắc</small>
          </span>
          <span className="t4-main__roll-go" aria-hidden>
            <Icon name="arrow-up-right" />
          </span>
        </button>
      ) : null}

      <nav className="t4-main__nav">
        <button type="button" onClick={() => open("story")}>
          <Icon name="calendar-heart" />
          <span>Dấu mốc</span>
        </button>
        <button type="button" onClick={() => open("mailbox")}>
          <Icon name="mail-gold" />
          <span>Thư tình</span>
        </button>
        <button type="button" className="t4-music" onClick={() => open("player")}>
          <Icon name="disc" />
          <span>Nhạc phim</span>
        </button>
      </nav>
    </section>
  );
}
