"use client";

import { useEffect, useRef, useState } from "react";
import type { WpImage } from "@/cards/shared/acf";
import DayCounter from "./DayCounter";
import { IconHeart } from "./icons";
import Img from "./Img";

type Burst = { id: number; x: number; y: number; r: number; s: number; c: string };
const COLORS = ["#ff8fb1", "#efc7d0", "#d8b46a", "#ffffff", "#c93f69"];

// Sao trên nền đêm: vị trí cố định theo index để server/client khớp nhau
const STARS = Array.from({ length: 42 }, (_, i) => ({
  "--x": `${(i * 53 + 11) % 100}%`,
  "--y": `${(i * 29 + 5) % 72}%`,
  "--s": `${1 + (i % 3)}px`,
  "--d": `${2.4 + ((i * 7) % 30) / 10}s`,
  "--delay": `${-((i * 13) % 40) / 10}s`,
})) as React.CSSProperties[];

/** Cuộn mượt về đầu thiệp (tôn trọng giảm chuyển động) */
const toTop = (e: React.MouseEvent<HTMLAnchorElement>) => {
  e.preventDefault();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  document.getElementById("top")?.focus({ preventScroll: true });
};

/** Phần kết: ảnh vòm (cùng dáng ảnh chân dung ở đầu thiệp) mở dần khi cuộn tới + nút thả tim */
export default function Ending({
  image,
  male,
  female,
  since,
  title,
}: {
  image?: WpImage;
  male?: string;
  female?: string;
  since?: string;
  title: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [count, setCount] = useState(0);
  const nextId = useRef(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setInView(true);
        io.disconnect();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const sendLove = () => {
    setCount((n) => n + 1);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const batch: Burst[] = Array.from({ length: 10 }, () => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1;
      const dist = 70 + Math.random() * 90;
      return {
        id: nextId.current++,
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        r: (Math.random() - 0.5) * 60,
        s: 14 + Math.random() * 16,
        c: COLORS[Math.floor(Math.random() * COLORS.length)],
      };
    });
    setBursts((b) => [...b, ...batch]);
    const ids = new Set(batch.map((b) => b.id));
    window.setTimeout(() => setBursts((b) => b.filter((x) => !ids.has(x.id))), 1300);
  };

  return (
    <footer className="ending" ref={ref} data-inview={inView}>
      <div className="sky" aria-hidden>
        {STARS.map((style, i) => (
          <i key={i} style={style} />
        ))}
      </div>

      <div className="wrap">
        <div className="frame">
          <div className="img">{image ? <Img image={image} /> : null}</div>
          <span className="badge" aria-hidden>
            <IconHeart />
          </span>
        </div>

        <p className="names">
          {male || female ? (
            <>
              <span>{male}</span>
              {male && female ? <span className="amp">&amp;</span> : null}
              <span>{female}</span>
            </>
          ) : (
            title
          )}
        </p>

        {since ? (
          <p className="days">
            Ngày thứ <DayCounter since={since} /> bên nhau, và còn nhiều ngày nữa.
          </p>
        ) : null}

        <div className="send">
          <button type="button" className="btn" onClick={sendLove}>
            <IconHeart />
            Thả tim
          </button>
          <span className="burst" aria-hidden>
            {bursts.map((b) => (
              <i
                key={b.id}
                style={
                  {
                    "--tx": `${b.x}px`,
                    "--ty": `${b.y}px`,
                    "--r": `${b.r}deg`,
                    "--s": `${b.s}px`,
                    "--c": b.c,
                  } as React.CSSProperties
                }
              >
                <IconHeart />
              </i>
            ))}
          </span>
          <p className="tally" aria-live="polite">
            {count ? `Bạn đã thả ${count} tim` : "\u00a0"}
          </p>
        </div>

        <a className="top" href="#top" onClick={toTop}>
          Xem lại từ đầu
        </a>
      </div>
    </footer>
  );
}
