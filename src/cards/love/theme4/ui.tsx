"use client";

import { createContext, use, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Photo as PhotoData } from "./data";

/** Hình cắt từ Figma: public/cards/love/theme4/{icons,deco,img} */
export const ASSET = "/cards/love/theme4";
export const icon = (name: string) => `${ASSET}/icons/${name}.svg`;
export const deco = (name: string) => `${ASSET}/deco/${name}.svg`;
export const sticker = (name: string) => `${ASSET}/img/${name}.png`;

/* ---------- Điều hướng giữa các màn hình (trang chính luôn nằm dưới cùng) ---------- */

export type Screen = "album" | "story" | "mailbox" | "letter" | "reply" | "player";
/** Màn đang đóng (chạy hiệu ứng thoát xong mới gỡ): `at` = vị trí trong ngăn xếp lúc còn mở */
export type Closing = { screen: Screen; at: number };
type Nav = {
  stack: Screen[];
  closing: Closing[];
  /** hiệu ứng thoát của màn `at` chạy xong → gỡ hẳn */
  closed: (at: number) => void;
  open: (s: Screen) => void;
  back: () => void;
  home: () => void;
};
const NavCtx = createContext<Nav | null>(null);

export function useNav() {
  const nav = use(NavCtx);
  if (!nav) throw new Error("useNav ngoài <NavProvider>");
  return nav;
}

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Mỗi màn mở thêm một mục lịch sử trình duyệt → nút Back của điện thoại quay lại màn trước
 * (không thoát khỏi thiệp). Màn bị đóng không gỡ ngay mà chuyển sang `closing` để chạy hiệu ứng thoát.
 */
export function NavProvider({ children }: { children: ReactNode }) {
  const [stack, setStack] = useState<Screen[]>([]);
  const [closing, setClosing] = useState<Closing[]>([]);

  const stackRef = useRef(stack);
  useEffect(() => {
    stackRef.current = stack;
  }, [stack]);

  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const depth = typeof e.state?.t4 === "number" ? e.state.t4 : 0;
      const s = stackRef.current;
      if (s.length <= depth) return;
      if (!reduceMotion()) {
        const gone = s.slice(depth).map((screen, i) => ({ screen, at: depth + i }));
        setClosing((c) => [...c.filter((x) => x.at < depth), ...gone]);
      }
      stackRef.current = s.slice(0, depth);
      setStack(stackRef.current);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const nav: Nav = {
    stack,
    closing,
    closed: (at) => setClosing((c) => c.filter((x) => x.at !== at)),
    open: (s) => {
      if (stack[stack.length - 1] === s) return;
      const next = [...stack, s];
      window.history.pushState({ ...window.history.state, t4: next.length }, "");
      // màn cũ ở cùng vị trí còn đang thoát → gỡ luôn để không trùng key
      setClosing((c) => c.filter((x) => x.at < stack.length));
      setStack(next);
    },
    back: () => (stack.length ? window.history.back() : undefined),
    home: () => (stack.length ? window.history.go(-stack.length) : undefined),
  };
  return <NavCtx value={nav}>{children}</NavCtx>;
}

/* ---------- Thành phần nhỏ ---------- */

/** Kích thước gốc (px thiết kế) của icon trong public/cards/love/theme4/icons */
const ICON_SIZE: Record<string, number> = {
  "arrow-left": 21, "arrow-right": 20, "arrow-up": 20, "arrow-up-right": 42, "calendar-heart": 27, "chevron-right": 16,
  "chevrons-down": 22, "chevrons-up": 24, disc: 27, heart: 31, "house-dark": 20, "house-light": 20, "house-white": 20,
  "mail-dark": 20, "mail-gold": 27, "mail-open": 30, music: 20, next: 55, play: 78, prev: 55, "send-brown": 22.4,
  "soundwave-gold": 34, soundwave: 21, "star-brown": 34, star: 27, "waves-gold": 23.8, waves: 25,
};
/** cao khác rộng */
const ICON_H: Record<string, number> = { "soundwave-gold": 24, soundwave: 22 };

/**
 * Icon SVG cắt từ Figma. Cỡ = px thiết kế × --u (co giãn theo bề rộng màn hình như cả trang);
 * `size`: cỡ khác cỡ gốc (px thiết kế, theo chiều rộng).
 */
export function Icon({ name, className, size }: { name: string; className?: string; size?: number }) {
  const w = size ?? ICON_SIZE[name] ?? 20;
  const h = (w * (ICON_H[name] ?? ICON_SIZE[name] ?? w)) / (ICON_SIZE[name] ?? w);
  return (
    <img
      className={className}
      src={icon(name)}
      alt=""
      aria-hidden
      draggable={false}
      style={{ width: `calc(${w} * var(--u))`, height: `calc(${+h.toFixed(2)} * var(--u))` }}
    />
  );
}

/** Ảnh của cặp đôi (từ WP); trống thì hiện nền giấy thay vì icon ảnh lỗi */
export function Photo({ photo, className, style, priority = false }: { photo: PhotoData; className?: string; style?: CSSProperties; priority?: boolean }) {
  if (!photo) return <span className={`t4-photo is-empty ${className ?? ""}`} style={style} aria-hidden />;
  return (
    <img
      className={`t4-photo ${className ?? ""}`}
      style={style}
      src={photo.src}
      alt={photo.alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      draggable={false}
    />
  );
}

/** Thanh trên cùng của các màn phụ: nút trái, tiêu đề, nút phải */
export function TopBar({ title, right = "music" }: { title: string; right?: "music" | "home" }) {
  const { back, home, open } = useNav();
  return (
    <header className="t4-top">
      <button type="button" className="t4-round" onClick={back} aria-label="Quay lại">
        <Icon name="arrow-left" />
      </button>
      <p className="t4-top__title">{title}</p>
      {right === "home" ? (
        <button type="button" className="t4-round" onClick={home} aria-label="Về trang chính">
          <Icon name="house-white" />
        </button>
      ) : (
        <button type="button" className="t4-round t4-music" onClick={() => open("player")} aria-label="Nghe nhạc">
          <Icon name="music" />
        </button>
      )}
    </header>
  );
}

/** Nút chính màu vàng (chữ + icon) */
export function Cta({ children, iconName, onClick, className }: { children: ReactNode; iconName: string; onClick: () => void; className?: string }) {
  return (
    <button type="button" className={`t4-cta ${className ?? ""}`} onClick={onClick}>
      <span>{children}</span>
      <Icon name={iconName} />
    </button>
  );
}

/** Số ngày bên nhau — tính ở trình duyệt (trang được dựng sẵn, tính lúc build sẽ cũ dần) */
export function useDays(iso?: string) {
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    if (!iso) return;
    const update = () => setDays(Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000)));
    update();
    const timer = window.setInterval(update, 60_000);
    return () => clearInterval(timer);
  }, [iso]);
  return days;
}

export const fmtNumber = (n: number) => n.toLocaleString("vi-VN");

/**
 * Đếm từ 0 lên `target` (nhanh rồi chậm dần) trong `ms`, sau `delay`. Chạy một lần; về sau `target` đổi
 * (qua ngày mới) thì nhảy thẳng tới số mới. Máy bật giảm chuyển động: hiện luôn số cuối.
 */
export function useCountUp(target: number | null, ms = 1800, delay = 0) {
  const [n, setN] = useState(0);
  const done = useRef(false);
  useEffect(() => {
    if (target === null) return;
    const instant = done.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const t0 = performance.now() + (instant ? 0 : delay);
    const tick = (t: number) => {
      const p = instant ? 1 : Math.min(1, Math.max(0, (t - t0) / ms));
      setN(Math.round(target * (p === 1 ? 1 : 1 - Math.pow(2, -10 * p))));
      if (p < 1) raf = requestAnimationFrame(tick);
      else done.current = true;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms, delay]);
  return n;
}

/**
 * Con số đếm lên. Giữ sẵn chỗ bằng số cuối (ẩn) để chữ xung quanh không xô lệch khi số dài dần;
 * trình đọc màn hình chỉ đọc số cuối.
 */
export function CountUp({ value, delay = 0 }: { value: number; delay?: number }) {
  const n = useCountUp(value, 1800, delay);
  return (
    <span className="t4-count">
      <span className="t4-count__ghost" aria-hidden>
        {fmtNumber(value)}
      </span>
      <span className="t4-count__live" aria-hidden>
        {fmtNumber(n)}
      </span>
      <span className="t4-sr">{fmtNumber(value)}</span>
    </span>
  );
}
