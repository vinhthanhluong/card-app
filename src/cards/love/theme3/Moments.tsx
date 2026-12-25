"use client";

import { useEffect, useRef, useState } from "react";
import { imgUrl, type WpImage } from "@/cards/shared/acf";
import Img from "./Img";
import { IconClose, IconNext, IconPrev } from "./icons";

/** Album ảnh 2 cột so le + xem ảnh lớn (chạm ảnh, vuốt hoặc phím ← →) */
export default function Moments({ photos }: { photos: WpImage[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const [index, setIndex] = useState(0);
  const total = photos.length;

  const open = (i: number) => {
    setIndex(i);
    dialog.current?.showModal();
  };
  const go = (step: number) => setIndex((i) => (i + step + total) % total);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total]);

  // Thước phim: 2 bản giống nhau nối tiếp để chạy vòng liền mạch (bản 2 ẩn với trình đọc màn hình)
  const speed = { "--dur": `${Math.max(24, total * 4)}s` } as React.CSSProperties;

  return (
    <section className="moments">
      <div className="wrap">
        <div className="head">
          <h2 className="ttl">Khoảnh khắc</h2>
          <p className="desc">Chạm vào khung hình để xem lớn.</p>
        </div>
      </div>

      <div className="reel">
        <div className="film">
          <div className="track" style={speed}>
            {[0, 1].map((copy) => (
              <div className="set" key={copy} aria-hidden={copy === 1 || undefined}>
                {photos.map((p, i) => (
                  <button
                    type="button"
                    className="item"
                    key={i}
                    tabIndex={copy === 1 ? -1 : undefined}
                    onClick={() => open(i)}
                    aria-label={`Xem ảnh ${i + 1}`}
                  >
                    <Img image={p} />
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <dialog
        ref={dialog}
        className="viewer"
        aria-label="Xem ảnh"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        <p className="count">
          {index + 1} / {total}
        </p>
        <div className="stage" onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}>
          {total ? <img src={imgUrl(photos[index])} alt="" /> : null}
        </div>
        <button type="button" className="btn close" aria-label="Đóng" onClick={() => dialog.current?.close()}>
          <IconClose />
        </button>
        {total > 1 ? (
          <>
            <button type="button" className="btn prev" aria-label="Ảnh trước" onClick={() => go(-1)}>
              <IconPrev />
            </button>
            <button type="button" className="btn next" aria-label="Ảnh sau" onClick={() => go(1)}>
              <IconNext />
            </button>
          </>
        ) : null}
      </dialog>
    </section>
  );
}
