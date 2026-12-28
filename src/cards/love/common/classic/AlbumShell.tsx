"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { pinnedStyle } from "@/cards/shared/scrollLock";
import { usePanels } from "./panels";
import { useScrollFrame } from "./useScrollFrame";

/**
 * Khung album dùng chung theme 1/2: đường SVG vẽ dần theo cuộn + nút đóng + hiệu ứng khi cuộn:
 * - [data-reveal]: hiện dần khi cuộn tới (class .is-in), cuộn qua thì ẩn lại — scss/component/_reveal.scss
 * - .abm-parallax img: trượt chậm hơn trang (parallax)
 * Chỉ chạy khi album đang mở.
 */
/** Màu đường SVG của album */
export const ALBUM_LINE_COLOR = "#fea7af";

const LINE =
  "M102.987 0.429438C102.987 0.429438 277.433 103.351 315.987 214.929C386.59 419.267 11.8486 459.752 9.48657 675.929C7.13381 891.257 365.797 936.301 303.487 1142.43C269.374 1255.28 225.486 1379.43 104.487 1369.43C43.7415 1364.41 5.35494 1283.47 34.4866 1229.93C52.9863 1195.93 100.486 1134.93 185.486 1197.93C191.412 1202.32 230.32 1240.76 254.986 1282.43C273.289 1313.35 253.195 1396.38 247.987 1431.93C229.159 1560.44 49.8416 1557.96 34.4866 1686.93C15.1827 1849.06 242.38 1864.54 283.987 2022.43C346.92 2261.25 82.4863 2858.93 72.4866 2618.43C70.9399 2581.23 -6.31505 2616.94 0.986576 2580.43C10.4866 2532.93 126.038 2505.67 168.487 2526.43C209.796 2546.63 222.303 2576.87 241.987 2618.43C313.977 2770.43 14.9866 2984.43 14.9866 2984.43";

/** Hiện dần: lệch 100px khi ẩn; vào khi mép trên cách đáy màn hình 100px, ra khi đã cuộn qua hẳn */
const REVEAL_SHIFT = 100;
const REVEAL_OFFSET = 100;
/** Parallax: lệch ban đầu (px) và tốc độ (% quãng đã cuộn qua) */
const PLX_START = -20;
const PLX_SPEED = 2;
/** Đường SVG đuổi theo vị trí cuộn trong khoảng này (giây) — mượt như scrub của GSAP */
const LINE_LAG = 0.25;

function TrackSvg({ color, active }: { color: string; active: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const state = useRef({ length: 0, target: 0, current: 0, raf: 0, last: 0 });

  // độ dài đường → dasharray; ẩn toàn bộ lúc đầu
  useEffect(() => {
    const p = path.current;
    if (!p) return;
    const s = state.current;
    s.length = p.getTotalLength();
    p.style.strokeDasharray = String(s.length);
    p.style.strokeDashoffset = String(s.length * (1 - s.current));
    return () => cancelAnimationFrame(s.raf);
  }, []);

  // tiến độ = vị trí cuộn từ lúc đỉnh khung chạm đỉnh màn hình tới lúc đáy khung chạm đáy màn hình
  useScrollFrame(() => {
    const el = box.current;
    const s = state.current;
    if (!el || !path.current) return;
    const r = el.getBoundingClientRect();
    const range = r.height - window.innerHeight;
    s.target = range > 0 ? Math.min(1, Math.max(0, -r.top / range)) : 0;
    if (s.raf) return;
    s.last = performance.now();
    const step = (now: number) => {
      const dt = (now - s.last) / 1000;
      s.last = now;
      s.current += (s.target - s.current) * (1 - Math.exp(-dt / LINE_LAG));
      if (Math.abs(s.target - s.current) < 0.0005) s.current = s.target;
      path.current?.style.setProperty("stroke-dashoffset", String(s.length * (1 - s.current)));
      s.raf = s.current === s.target ? 0 : requestAnimationFrame(step);
    };
    s.raf = requestAnimationFrame(step);
  }, active);

  return (
    <div className="svg-container" ref={box}>
      <svg id="trackSVG" width="326" height="2985" viewBox="0 0 326 2985" fill="none" preserveAspectRatio="xMidYMin meet">
        <path ref={path} id="progressPath" stroke={color} strokeWidth="2" className="progress" d={LINE} />
      </svg>
    </div>
  );
}

export default function AlbumShell({ name, color = ALBUM_LINE_COLOR, children }: { name: string; color?: string; children: ReactNode }) {
  const { panel, close, pinnedAt } = usePanels();
  const active = panel === "album";
  const root = useRef<HTMLDivElement>(null);

  useScrollFrame(() => {
    const el = root.current;
    if (!el) return;
    const vh = window.innerHeight;
    el.querySelectorAll<HTMLElement>("[data-reveal]").forEach((it) => {
      const r = it.getBoundingClientRect();
      const shift = it.classList.contains("is-in") ? 0 : REVEAL_SHIFT;
      const top = r.top - shift;
      it.classList.toggle("is-in", top < vh - REVEAL_OFFSET && r.bottom - shift > 0);
    });
    el.querySelectorAll<HTMLElement>(".abm-parallax").forEach((box) => {
      const img = box.querySelector("img");
      if (!img) return;
      const seen = vh - box.getBoundingClientRect().top;
      img.style.transform = `translateY(${seen > 0 ? PLX_START + (seen * PLX_SPEED) / 100 : PLX_START}px)`;
    });
  }, active);

  // đóng album → mọi thứ về trạng thái chưa hiện, mở lại sẽ chạy hiệu ứng từ đầu
  useEffect(() => {
    const el = root.current;
    if (active || !el) return;
    el.querySelectorAll("[data-reveal].is-in").forEach((it) => it.classList.remove("is-in"));
  }, [active]);

  return (
    <div ref={root} className={`album ${name}${active ? " active" : ""}`} style={pinnedStyle(pinnedAt)}>
      <div className="abm-wrap">
        <TrackSvg color={color} active={active} />
        <div className="abm-close" role="button" tabIndex={0} onClick={close}>
          quay lại
        </div>
        <div className="abm-wimg">{children}</div>
      </div>
    </div>
  );
}
