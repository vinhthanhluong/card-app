"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import type { WpImage } from "@/lib/acf";
import Img from "./Img";

/**
 * Dải ảnh mess_loop trong lá thư: cuộn ngang (scroll-snap), ảnh kế tiếp ló ra ở mép,
 * nút ‹ › + chấm vị trí, kéo bằng chuột trên máy tính, vuốt trên điện thoại.
 */
export default function Strip({ images }: { images: WpImage[] }) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const [index, setIndex] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const item = el.firstElementChild as HTMLElement | null;
    const step = item ? item.offsetWidth + 8 : el.clientWidth;
    const max = el.scrollWidth - el.clientWidth;
    setIndex(el.scrollLeft >= max - 2 ? images.length - 1 : Math.round(el.scrollLeft / step));
    setEdges({ start: el.scrollLeft <= 2, end: el.scrollLeft >= max - 2 });
  }, [images.length]);

  useEffect(() => {
    // đo lại khi lá thư mở ra (lúc đầu đang hidden → kích thước 0) và khi đổi cỡ màn hình
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update]);

  const go = (to: number) => {
    const el = track.current;
    const item = el?.children[Math.max(0, Math.min(images.length - 1, to))] as HTMLElement | undefined;
    if (el && item) el.scrollTo({ left: item.offsetLeft - el.offsetLeft, behavior: "smooth" });
  };

  // Kéo bằng chuột (cảm ứng đã có cuộn gốc)
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !track.current) return;
    drag.current = { x: e.clientX, left: track.current.scrollLeft, moved: false };
    track.current.dataset.dragging = "";
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || !track.current) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 4) d.moved = true;
    track.current.scrollLeft = d.left - dx;
  };
  const onUp = () => {
    const el = track.current;
    if (!drag.current || !el) return;
    drag.current = null;
    delete el.dataset.dragging;
    go(Math.round(el.scrollLeft / ((el.firstElementChild as HTMLElement).offsetWidth + 8)));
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
        onPointerLeave={onUp}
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
          <button type="button" className="nav prev" onClick={() => go(index - 1)} disabled={edges.start} aria-label="Ảnh trước">
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button type="button" className="nav next" onClick={() => go(index + 1)} disabled={edges.end} aria-label="Ảnh sau">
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
