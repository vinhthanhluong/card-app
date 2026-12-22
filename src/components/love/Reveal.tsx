"use client";

import { useEffect } from "react";

// Các khối hiện dần khi cuộn tới (chỉ bật khi có JS và người xem không chọn giảm chuyển động)
const TARGETS = [
  "section .head",
  ".moments .reel",
  ".journey .list",
  ".journey .item",
  ".notes .item",
  ".voices .item",
  ".letter .post",
].map((s) => `.love ${s}`);

export default function Reveal() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".love");
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const els = root.querySelectorAll(TARGETS.join(","));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-shown", "");
          io.unobserve(e.target);
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    els.forEach((el) => io.observe(el));
    root.setAttribute("data-fx", "");
    return () => io.disconnect();
  }, []);

  return null;
}
