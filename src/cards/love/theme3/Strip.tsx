"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import type { WpImage } from "@/cards/shared/acf";
import Img from "./Img";

/**
 * Dải ảnh love_theme_mess_loop trong lá thư: cuộn ngang (scroll-snap), ảnh kế tiếp ló ra ở mép,
 * nút ‹ › + chấm vị trí, kéo bằng chuột trên máy tính, vuốt trên điện thoại.
 */
export default function Strip({ images }: { images: WpImage[] }) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; t: number; v: number } | null>(null);
  const frame = useRef(0);
  const settle = useRef(0);
  const [index, setIndex] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const step = () => {
    const el = track.current;
    const item = el?.firstElementChild as HTMLElement | null;
    return item ? item.offsetWidth + 8 : el?.clientWidth || 1;
  };

  // Đo vị trí tối đa 1 lần / khung hình; state chỉ đổi khi giá trị thật sự đổi → không render lại mỗi sự kiện scroll
  const update = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const el = track.current;
      if (!el) return;
      const max = el.scrollWidth - el.clientWidth;
      const item = el.firstElementChild as HTMLElement | null;
      const w = item ? item.offsetWidth + 8 : el.clientWidth || 1;
      setIndex(el.scrollLeft >= max - 2 ? images.length - 1 : Math.round(el.scrollLeft / w));
      setAtStart(el.scrollLeft <= 2);
      setAtEnd(el.scrollLeft >= max - 2);
    });
  }, [images.length]);

  useEffect(() => {
    // đo lại khi lá thư mở ra (lúc đầu đang hidden → kích thước 0) và khi đổi cỡ màn hình
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame.current);
      clearTimeout(settle.current);
    };
  }, [update]);

  const go = (to: number) => {
    const el = track.current;
    const item = el?.children[Math.max(0, Math.min(images.length - 1, to))] as HTMLElement | undefined;
    if (el && item) el.scrollTo({ left: item.offsetLeft - el.offsetLeft, behavior: "smooth" });
  };

  // Kéo bằng chuột (cảm ứng dùng cuộn gốc của trình duyệt, vốn đã mượt)
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    const el = track.current;
    if (e.pointerType !== "mouse" || e.button !== 0 || !el) return;
    clearTimeout(settle.current);
    el.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, left: el.scrollLeft, t: e.timeStamp, v: 0 };
    el.dataset.dragging = "";
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = track.current;
    if (!d || !el) return;
    const next = d.left - (e.clientX - d.x);
    const dt = e.timeStamp - d.t;
    if (dt > 0) d.v = 0.8 * ((next - el.scrollLeft) / dt) + 0.2 * d.v; // px/ms, làm mượt
    d.t = e.timeStamp;
    el.scrollLeft = next;
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = track.current;
    if (!d || !el) return;
    drag.current = null;
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    // quán tính: vuốt nhanh thì trôi thêm, rồi dừng đúng ở 1 ảnh
    const target = Math.round((el.scrollLeft + d.v * 220) / step());
    go(target);
    // giữ tắt snap tới khi cuộn mượt xong, tránh trình duyệt "giật" về ảnh gần nhất
    const done = () => {
      clearTimeout(settle.current);
      el.removeEventListener("scrollend", done);
      delete el.dataset.dragging;
    };
    el.addEventListener("scrollend", done, { once: true });
    settle.current = window.setTimeout(done, 700);
  };

  const scrollable = images.length > 1;

  return (
    <div className="strip" data-scrollable={scrollable || undefined}>
      <div
        className="track"
        ref={track}
        onScroll={update}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onDragStart={(e) => e.preventDefault()}
      >
        {images.map((img, i) => (
          <div className="img" key={i}>
            <Img image={img} />
          </div>
        ))}
      </div>

      {scrollable ? (
        <>
          <button type="button" className="nav prev" onClick={() => go(index - 1)} disabled={atStart} aria-label="Ảnh trước">
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button type="button" className="nav next" onClick={() => go(index + 1)} disabled={atEnd} aria-label="Ảnh sau">
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
          <div className="dots" aria-hidden>
            {images.map((_, i) => (
              <span key={i} data-on={i === index || undefined} />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
