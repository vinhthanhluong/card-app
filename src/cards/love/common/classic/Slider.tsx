"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Slider ảnh trang chính (thay slick): tự chạy mỗi `interval`, lặp vô hạn.
 * - fade: các ảnh chồng lên nhau, ảnh hiện tại rõ dần (theme 1).
 * - slide: trượt ngang, có nút trước/sau và vuốt được (theme 2). Có 1 bản sao ở mỗi đầu để vòng lặp liền mạch.
 * Ảnh đang hiện có class .is-active (cả bản sao của nó, để lúc vòng lại không bị giật).
 * Chấm chỉ báo nằm ở chỗ khác trong trang (.ilove-dots) → Slider trả trạng thái qua `dots`.
 * Style: scss/component/_content.scss.
 */
export type SliderDots = { count: number; index: number; go: (i: number) => void };

export function useSlider(count: number, { interval = 3000, paused = false } = {}) {
  const [index, setIndex] = useState(0);
  // `tick` đổi mỗi lần người dùng chuyển ảnh → đếm lại thời gian tự chạy từ đầu
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (count < 2 || paused) return;
    const t = window.setTimeout(() => setIndex((i) => i + 1), interval);
    return () => clearTimeout(t);
  }, [count, interval, paused, index, tick]);

  const go = useCallback((i: number) => {
    setIndex(i);
    setTick((t) => t + 1);
  }, []);
  return { index, setIndex, go };
}

const mod = (n: number, m: number) => ((n % m) + m) % m;

export default function Slider({
  mode,
  slides,
  speed = 300,
  arrows = false,
  index,
  setIndex,
  go,
}: {
  mode: "fade" | "slide";
  slides: ReactNode[];
  /** thời gian chuyển ảnh (ms) */
  speed?: number;
  arrows?: boolean;
  /** vị trí tăng dần không giới hạn (useSlider) — ảnh thật = index % số ảnh */
  index: number;
  setIndex: (fn: (i: number) => number) => void;
  go: (i: number) => void;
}) {
  const count = slides.length;
  const current = mod(index, count);

  if (mode === "fade") {
    return (
      <div className="love-slr slr slr-fade">
        {slides.map((s, i) => (
          <div
            className={`lover-slider-img slr-slide${i === current ? " is-active" : ""}`}
            style={{ transition: `opacity ${speed}ms linear` }}
            aria-hidden={i !== current}
            key={i}
          >
            {s}
          </div>
        ))}
      </div>
    );
  }
  return <SlideTrack slides={slides} speed={speed} arrows={arrows} index={index} setIndex={setIndex} go={go} />;
}

function SlideTrack({
  slides,
  speed,
  arrows,
  index,
  setIndex,
  go,
}: {
  slides: ReactNode[];
  speed: number;
  arrows: boolean;
  index: number;
  setIndex: (fn: (i: number) => number) => void;
  go: (i: number) => void;
}) {
  const count = slides.length;
  // vị trí trên dải [bản sao cuối, ...ảnh, bản sao đầu]; ra tới bản sao thì nhảy (không hiệu ứng) về ảnh thật tương ứng
  const [pos, setPos] = useState(1);
  const [animate, setAnimate] = useState(true);
  const [drag, setDrag] = useState(0);
  const [prevIndex, setPrevIndex] = useState(index);
  const start = useRef<{ x: number; y: number; id: number; horizontal?: boolean } | null>(null);
  const width = useRef(0);

  // index (tự chạy / bấm nút / vuốt) đổi → trượt tới ảnh kế bên (cập nhật ngay trong lúc render, không cần effect)
  if (index !== prevIndex) {
    const d = index - prevIndex;
    setPrevIndex(index);
    setAnimate(true);
    setPos((p) => (Math.abs(d) === 1 ? Math.max(0, Math.min(count + 1, p + d)) : 1 + mod(index, count)));
  }

  const onEnd = () => {
    if (pos === 0 || pos === count + 1) {
      setAnimate(false);
      setPos(pos === 0 ? count : 1);
    }
  };

  // bật lại hiệu ứng sau khi đã nhảy về ảnh thật (2 khung hình để trình duyệt áp vị trí mới trước)
  useEffect(() => {
    if (animate) return;
    let r2 = 0;
    const r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => setAnimate(true));
    });
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
    };
  }, [animate]);

  const step = (d: number) => setIndex((i) => i + d);
  const all = [slides[count - 1], ...slides, slides[0]];
  const current = mod(pos - 1, count);

  return (
    <div className="love-slr slr slr-slide">
      <div
        className="slr-list"
        // chặn kéo-thả ảnh gốc của trình duyệt (làm huỷ thao tác vuốt bằng chuột)
        onDragStart={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
          width.current = e.currentTarget.offsetWidth;
        }}
        onPointerMove={(e) => {
          const s = start.current;
          if (!s || s.id !== e.pointerId) return;
          const dx = e.clientX - s.x;
          const dy = e.clientY - s.y;
          if (s.horizontal === undefined && Math.abs(dx) + Math.abs(dy) > 6) {
            s.horizontal = Math.abs(dx) > Math.abs(dy);
            if (s.horizontal) e.currentTarget.setPointerCapture(e.pointerId);
          }
          if (s.horizontal) setDrag(dx);
        }}
        onPointerUp={() => {
          const s = start.current;
          start.current = null;
          if (!s?.horizontal) return;
          // vuốt quá 1/4 bề rộng (giống slick) → sang ảnh kế
          if (Math.abs(drag) > width.current / 4) go(index + (drag < 0 ? 1 : -1));
          setDrag(0);
        }}
        onPointerCancel={() => {
          start.current = null;
          setDrag(0);
        }}
      >
        <div
          className="slr-track"
          style={{
            transform: `translate3d(calc(${-pos * 100}% + ${drag}px), 0, 0)`,
            transition: animate && !drag ? `transform ${speed}ms ease` : "none",
          }}
          onTransitionEnd={(e) => e.target === e.currentTarget && onEnd()}
        >
          {all.map((s, i) => (
            <div className={`lover-slider-img slr-slide${mod(i - 1, count) === current ? " is-active" : ""}`} aria-hidden={i !== pos} key={i}>
              {s}
            </div>
          ))}
        </div>
      </div>
      {arrows ? (
        <>
          <button type="button" className="slr-arrow slr-prev" aria-label="Ảnh trước" onClick={() => step(-1)}></button>
          <button type="button" className="slr-arrow slr-next" aria-label="Ảnh sau" onClick={() => step(1)}></button>
        </>
      ) : null}
    </div>
  );
}

/** Chấm chỉ báo dạng trái tim */
export function Dots({ count, index, go }: SliderDots) {
  if (count < 2) return null;
  const current = mod(index, count);
  return (
    <ul className="slr-dots" role="tablist">
      {Array.from({ length: count }, (_, i) => (
        <li className={i === current ? "is-active" : undefined} key={i}>
          <button type="button" role="tab" aria-selected={i === current} aria-label={`Ảnh ${i + 1}`} onClick={() => go(index + (i - current))}></button>
        </li>
      ))}
    </ul>
  );
}
