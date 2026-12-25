"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * Dải ảnh chạy ngang liên tục (thay infiniteslide): nội dung lặp `clones` lần, cả dải trượt sang trái đúng 1 bản
 * rồi quay vòng — CSS animation trên GPU, không chạy JS mỗi khung hình.
 * Tốc độ `speed` (px/giây) giữ đều dù nhiều hay ít ảnh: thời gian 1 vòng tính từ bề rộng thật của 1 bản.
 * Style: .marquee / .marquee-track (common/classic/scss/component/_marquee.scss).
 */
export default function Marquee({
  className,
  speed = 25,
  clones = 3,
  children,
}: {
  /** class của dải (vd abm-box2-loop) */
  className: string;
  speed?: number;
  clones?: number;
  children: ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  // bề rộng 1 bản (tính cả khoảng cách gap/margin giữa 2 bản) — chưa đo thì tạm dùng tỉ lệ %
  const [shift, setShift] = useState(0);
  const copies = clones + 1;

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => {
      const items = el.children;
      const per = items.length / copies;
      const a = items[0] as HTMLElement | undefined;
      const b = items[per] as HTMLElement | undefined;
      setShift(a && b ? b.offsetLeft - a.offsetLeft : el.scrollWidth / copies);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [copies]);

  const style = {
    "--marquee-shift": shift ? `${-shift}px` : `${-100 / copies}%`,
    "--marquee-dur": shift ? `${shift / speed}s` : undefined,
  } as CSSProperties;

  return (
    <div className="marquee">
      <div ref={track} className={`marquee-track ${className}`} style={style}>
        {Array.from({ length: copies }, (_, k) => (
          <Fragment key={k}>{children}</Fragment>
        ))}
      </div>
    </div>
  );
}
