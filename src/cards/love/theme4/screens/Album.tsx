"use client";

import { useEffect, useRef } from "react";
import type { Theme4Data } from "../data";
import { ALBUM_SIZE } from "../data";
import { deco, icon, Icon, Photo, sticker, useNav } from "../ui";

type At = (i: number) => Theme4Data["photos"][number];
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

/** Hình trang trí cắt từ Figma; vị trí/góc xoay nằm ở styles (.t4-album .x-<tên>) */
const Deco = ({ name, src }: { name: string; src: string }) => <img className={`x-${name}`} src={src} alt="" aria-hidden loading="lazy" draggable={false} />;

/**
 * Hiệu ứng album: từng món (ảnh, sticker, chữ) hiện dần khi cuộn tới — các món cùng lúc lọt vào màn thì
 * lần lượt cách nhau 90ms. Ảnh "rửa phim" từ trắng mờ ra màu (styles: [data-in]).
 */
function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const items = ref.current?.querySelectorAll<HTMLElement>(".t4-album__s > *");
    if (!items) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      items.forEach((el) => (el.dataset.in = ""));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        let k = 0;
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.style.setProperty("--d", `${k++ * 90}ms`);
          el.dataset.in = "";
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.12 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return ref;
}

/** Ảnh có viền trắng kiểu ảnh in (khung + chú thích viết tay + băng dính); không có ảnh thì ẩn cả khung */
function Print({ name, photo, caption, tape }: { name: string; photo: Theme4Data["photos"][number]; caption?: string; tape?: string }) {
  if (!photo) return null;
  return (
    <figure className={`t4-print x-${name}`}>
      <Photo photo={photo} />
      {caption ? <figcaption>{caption}</figcaption> : null}
      {tape ? <img className="t4-print__tape" src={deco(tape)} alt="" aria-hidden loading="lazy" /> : null}
    </figure>
  );
}

/**
 * Dải phim nghiêng chạy vô tận: 1 chu kỳ = 6 ô, lặp 4 lần để luôn phủ kín bề ngang (hướng chạy: styles).
 * Ít hơn 6 ảnh thì lặp lại chính các ảnh đó cho đủ 6 ô; không có ảnh nào thì ẩn dải phim.
 */
function Strip({ name, photos }: { name: string; photos: Theme4Data["photos"] }) {
  const real = photos.filter(Boolean);
  if (!real.length) return null;
  const cycle = Array.from({ length: 6 }, (_, k) => real[k % real.length]);
  const shots = Array.from({ length: 4 }, () => cycle).flat();
  return (
    <div className={`t4-strip x-${name}`}>
      <div className="t4-strip__track">
        {shots.map((p, i) => (
          <Photo key={i} photo={p} />
        ))}
      </div>
    </div>
  );
}

/**
 * Album cuộn kiểu sổ lưu niệm: 5 phần, 16 khung ảnh (ảnh album xếp lần lượt vào các khung,
 * khung nào không có ảnh thì ẩn). Bố cục giữ đúng toạ độ thiết kế 402px, co giãn theo bề rộng màn hình.
 */
export default function Album({ data, photoAt }: { data: Theme4Data; photoAt: At }) {
  const { back, home, open } = useNav();
  const { her, him, since } = data;
  const count = Math.min(data.album.filter(Boolean).length, ALBUM_SIZE);
  const page = useReveal();
  const at = (i: number) => photoAt(i);
  const stamp = data.stamp || (since ? `${MONTHS[Number(since.m) - 1]} ${since.y.slice(2)}` : "");

  return (
    <section className="t4-screen t4-album">
      <header className="t4-album__bar">
        <button type="button" className="t4-round is-solid" onClick={back} aria-label="Quay lại">
          <Icon name="arrow-left" />
        </button>
        <p>
          Cuộn phim<i>/</i>
          {count}
        </p>
        <button type="button" className="t4-round is-solid t4-music" onClick={() => open("player")} aria-label="Nghe nhạc">
          <Icon name="music" />
        </button>
      </header>

      <div ref={page} className="t4-album__page" data-reveal>
        {/* nền giấy + viền xé giữa các phần */}
        <span className="t4-album__sand" aria-hidden />
        <span className="t4-album__sage" aria-hidden />
        <Deco name="torn-1" src={deco("torn-sand-top")} />
        <Deco name="torn-2" src={deco("torn-sand-bottom")} />
        <Deco name="torn-3" src={deco("torn-sage-top")} />
        <Deco name="torn-4" src={deco("torn-sage-bottom")} />

        {/* 1 · Một chuyến đi biển */}
        <div className="t4-album__s s1">
          <p className="x-kicker">
            {her}
            <i>+</i>
            {him}
            <i>•</i>
            {data.place || since?.y}
          </p>
          <h2 className="x-title">Mùa sóng</h2>
          <p className="x-sub">những ngày xanh</p>
          <Deco name="seagull" src={sticker("seagull")} />
          <Print name="p1" photo={photoAt(0)} caption="us" tape="tape-1" />
          <Print name="p2" photo={photoAt(1)} />
          <div className="t4-stamp x-stamp1">
            <img src={deco("stamp-gold")} alt="" aria-hidden loading="lazy" />
            <span>{stamp}</span>
          </div>
          <Deco name="shell" src={sticker("shell")} />
          <Deco name="heart1" src={deco("heart-hand-light")} />
          <Deco name="star1" src={icon("star")} />
          <Deco name="starfish1" src={sticker("starfish")} />
          <p className="x-note">
            Mình đi
            <br />
            trốn nhé?
          </p>
          <Deco name="arrow1" src={deco("arrow-loop-gold")} />
          <p className="x-scroll">Cuộn xuống</p>
          <Deco name="down" src={icon("chevrons-down")} />
        </div>

        {/* 2 · Đường ra biển */}
        <div className="t4-album__s s2">
          <p className="x-kicker">
            01<i>/</i>Đường ra biển
          </p>
          <Deco name="compass" src={sticker("compass")} />
          <h3 className="x-title">Qua đèo, thấy biển.</h3>
          <Print name="p3" photo={photoAt(2)} caption="Km 01" tape="tape-2" />
          <Print name="p4" photo={photoAt(3)} />
          <Deco name="route" src={deco("route")} />
          <Deco name="sailboat" src={sticker("sailboat")} />
          <p className="x-date">{since ? `${Number(since.d)} tháng ${Number(since.m)}` : "17 tháng 6"}</p>
          {at(4) ? <Photo photo={at(4)} className="x-pill1" /> : null}
          {at(5) ? <Photo photo={at(5)} className="x-pill2" /> : null}
          <Deco name="star2" src={icon("star-brown")} />
          <Deco name="lighthouse" src={sticker("lighthouse")} />
          <p className="x-caption">Gió lùa qua tóc, cát len vào giày.</p>
        </div>

        {/* 3 · Những thước phim */}
        <div className="t4-album__s s3">
          <Deco name="starfish2" src={sticker("starfish")} />
          <p className="x-kicker">
            02<i>/</i>Ảnh từ máy phim
          </p>
          <Strip name="film1" photos={[photoAt(6), photoAt(7), photoAt(8), photoAt(9), photoAt(10), photoAt(11)]} />
          <Deco name="camera" src={sticker("camera")} />
          <p className="x-note">Nhặt một chút nắng</p>
          <Strip name="film2" photos={[photoAt(9), photoAt(10), photoAt(11), photoAt(6), photoAt(7), photoAt(8)]} />
          <Deco name="heart2" src={deco("heart-hand-gold")} />
        </div>

        {/* 4 · Gửi lại biển */}
        <div className="t4-album__s s4">
          <p className="x-kicker">
            03<i>/</i>Bưu thiếp
          </p>
          <div className="t4-stamp x-stamp2">
            <img src={deco("stamp-brown")} alt="" aria-hidden loading="lazy" />
            <span>BIỂN</span>
          </div>
          <h3 className="x-title">Gửi ngày hôm ấy</h3>
          <div className="x-postcard">
            {at(12) ? <Photo photo={at(12)} /> : null}
            <span className="x-postcard-line" aria-hidden />
            {/* cùng chiều với thư tay (ACF "Người viết thư"); chưa có thư: nam gửi nữ */}
            <p className="x-postcard-hi">{data.letter?.to || her} ơi,</p>
            <div className="x-postcard-text" dangerouslySetInnerHTML={{ __html: data.postcard }} />
            <p className="x-postcard-sign">{data.letter?.from || him}</p>
          </div>
          <Deco name="bottle" src={sticker("bottle")} />
          <Print name="p14" photo={photoAt(13)} caption="summer, again" tape="tape-3" />
          <Deco name="arrow2" src={deco("arrow-loop-brown")} />
          <Deco name="heart3" src={deco("heart-hand-brown")} />
        </div>

        {/* 5 · Đường về */}
        <div className="t4-album__s s5">
          <p className="x-kicker">Khi mặt trời xuống</p>
          {at(14) ? <Photo photo={at(14)} className="x-sunset" /> : null}
          <Print name="p16" photo={photoAt(15)} caption="18:06" />
          <Deco name="seagull2" src={sticker("seagull")} />
          <p className="x-note">Đường về nhà</p>
        </div>

        {/* Kết album */}
        <div className="t4-album__s s6">
          <h3 className="x-title">Hẹn mùa sau</h3>
          {data.letter ? (
            <>
              <p className="x-text">Còn một lá thư ở cuối chuyến đi.</p>
              <button type="button" className="t4-cta x-cta" onClick={() => open("mailbox")}>
                <span>Đọc thư của {data.letter.from}</span>
                <Icon name="mail-dark" />
              </button>
            </>
          ) : null}
          <button type="button" className="x-home" onClick={home}>
            <Icon name="house-light" />
            Về trang chính
          </button>
        </div>
      </div>
    </section>
  );
}
