"use client";

import { useEffect, useRef } from "react";

/**
 * Gọi `update` mỗi khung hình có cuộn / đổi kích thước cửa sổ (gộp bằng requestAnimationFrame), và 1 lần khi bật.
 * `enabled = false` → không nghe gì (vd panel đang đóng).
 */
export function useScrollFrame(update: () => void, enabled = true) {
  const fn = useRef(update);
  useEffect(() => {
    fn.current = update;
  });

  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        fn.current();
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [enabled]);
}
