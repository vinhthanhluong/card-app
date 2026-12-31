"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import type { Theme4Data } from "../data";
import { Icon, Photo, TopBar } from "../ui";

type At = (i: number) => Theme4Data["photos"][number];

/** Thứ tự ảnh trên mỗi dải phim (1 chu kỳ = 6 khung, lặp 4 lần để luôn phủ kín màn khi chạy) */
const ORDER = { a: [2, 1, 4, 0, 5, 3], b: [0, 5, 3, 2, 1, 4] } as const;
const LOOPS = 4;

/** Kéo bìa lên quá chừng này (px) — hoặc hất nhanh — thì bìa trượt đi hẳn; chưa tới thì bật về */
const DROP_AT = 60;
const FLICK = -0.5; // px/ms
const EASE = "cubic-bezier(0.25, 0.46, 0.45, 0.94)";
const LEAVE_MS = 550;

/** Dải phim nghiêng chạy vô tận: is-a trôi từ trái sang phải, is-b từ phải sang trái */
function Film({ variant, photoAt }: { variant: "a" | "b"; photoAt: At }) {
  const shots = Array.from({ length: LOOPS }, () => ORDER[variant]).flat();
  return (
    <div className={`t4-cover__film is-${variant}`} aria-hidden>
      <div className="t4-cover__track">
        {shots.map((n, i) => (
          <Photo key={i} photo={photoAt(n)} className="t4-cover__shot" priority={i < 12} />
        ))}
      </div>
    </div>
  );
}

/**
 * Bìa album, phủ lên album: hai dải phim chạy ngang, tên cuộn phim. Kéo bìa lên (theo ngón tay / chuột)
 * hoặc bấm "Vuốt lên để mở album" → bìa trượt lên lộ album bên dưới.
 * `onPull(p, dragging)`: tiến độ kéo 0..1 (album bên dưới rõ dần); `onOpen`: bìa đã đi hẳn.
 */
export default function Cover({ data, photoAt, onPull, onOpen }: { data: Theme4Data; photoAt: At; onPull: (p: number, dragging: boolean) => void; onOpen: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const drag = useRef<{ id: number; y0: number; t0: number; dy: number; moved: boolean } | null>(null);
  const gone = useRef(false);
  const timer = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  const move = (y: number, animate: boolean) => {
    const el = ref.current;
    if (!el) return;
    el.style.transition = animate ? `transform ${LEAVE_MS}ms ${EASE}` : "none";
    el.style.transform = y ? `translate3d(0, ${y}px, 0)` : "";
    onPull(Math.min(1, -y / el.offsetHeight), !animate);
  };

  const leave = () => {
    const el = ref.current;
    if (!el || gone.current) return;
    gone.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return onOpen();
    move(-el.offsetHeight, true);
    timer.current = window.setTimeout(onOpen, LEAVE_MS);
  };

  const onDown = (e: PointerEvent<HTMLElement>) => {
    if (gone.current || drag.current || (e.target as Element).closest(".t4-top")) return;
    drag.current = { id: e.pointerId, y0: e.clientY, t0: e.timeStamp, dy: 0, moved: false };
  };
  const onMove = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    // chỉ bắt đầu kéo khi đã nhích quá 6px (chạm nhẹ vào nút vẫn là bấm)
    if (!d.moved && Math.abs(e.clientY - d.y0) < 6) return;
    if (!d.moved) {
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    d.dy = Math.min(0, e.clientY - d.y0); // chỉ kéo lên
    move(d.dy, false);
  };
  const onUp = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.moved) return;
    const speed = d.dy / Math.max(1, e.timeStamp - d.t0);
    if (d.dy < -DROP_AT || speed < FLICK) leave();
    else move(0, true);
  };

  return (
    <section
      ref={ref}
      className="t4-screen t4-cover is-fit"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={() => {
        drag.current = null;
        move(0, true);
      }}
      onDragStart={(e) => e.preventDefault()}
    >
      <Photo photo={photoAt(3)} className="t4-cover__bg" />
      <div className="t4-cover__shade" aria-hidden />
      <TopBar title="Cuộn phim" />

      <div className="t4-stage t4-cover__stage">
        <div className="t4-stage__in">
          <Film variant="a" photoAt={photoAt} />
          <Film variant="b" photoAt={photoAt} />
        </div>
      </div>

      <p className="t4-cover__kicker">
        Cuộn số <b>01</b>
        <i>/</i>
        Tháng {data.since?.m ?? "06"}
      </p>
      <h2 className="t4-cover__title">Mùa sóng</h2>
      <Icon name="chevrons-up" className="t4-cover__hint" />
      <button type="button" className="t4-cta t4-cover__open" onClick={leave}>
        <span>Vuốt lên để mở album</span>
        <Icon name="arrow-up" />
      </button>
    </section>
  );
}
