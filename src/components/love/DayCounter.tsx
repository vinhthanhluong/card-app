"use client";

import { useEffect, useRef, useState } from "react";

const DAY = 86_400_000;

/** Số ngày bên nhau, tính theo giờ máy người xem. Đếm dần từ 0 khi số xuất hiện trên màn hình. */
export default function DayCounter({ since }: { since: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const start = new Date(since);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const days = Math.max(0, Math.round((today.getTime() - start.getTime()) / DAY));
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1600;

    let frame = 0;
    const run = () => {
      const began = performance.now();
      const tick = (now: number) => {
        const t = duration ? Math.min(1, (now - began) / duration) : 1;
        setValue(Math.round(days * (1 - Math.pow(1 - t, 4))));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        run();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [since]);

  return (
    <span className="num" ref={ref}>
      {value === null ? "\u00a0" : value.toLocaleString("vi-VN")}
    </span>
  );
}
