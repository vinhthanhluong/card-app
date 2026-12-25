"use client";

import { useEffect, useState, type ReactNode } from "react";
import { parseVnDate } from "@/cards/shared/acf";
import { usePanels } from "../common/classic/panels";
import { Hearts } from "../common/classic/icons";

/** Phần tương tác của Memory (theme 1): nút mở, khung modal, các con số đếm. */

export function MemoryButton() {
  const { open } = usePanels();
  return (
    <p className="memory-button" id="openMemory" role="button" tabIndex={0} onClick={() => open("memory")}>
      <Hearts />
      Xem kỉ niệm
    </p>
  );
}

/** Modal toàn màn hình: đóng bằng nút X, bấm ra nền tối hoặc phím Esc; khoá cuộn trang khi mở */
export function MemoryOverlay({ children }: { children: ReactNode }) {
  const { panel, close } = usePanels();
  const active = panel === "memory";

  useEffect(() => {
    if (!active) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.removeProperty("overflow");
      document.removeEventListener("keydown", onKey);
    };
  }, [active, close]);

  return (
    <div className={`memory-overlay${active ? " active" : ""}`} id="modalMemory" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="memory-wrap">
        <button type="button" className="memory-close" id="closeMemory" aria-label="Đóng" onClick={close}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        {children}
      </div>
    </div>
  );
}

/** Đếm từ 0 lên `to` trong `duration` ms, bắt đầu sau `delay` ms kể từ khi `run` bật */
function CountUp({
  as: Tag = "span",
  to,
  duration,
  delay = 0,
  run,
  id,
  className,
}: {
  as?: "span" | "div";
  to: number;
  duration: number;
  delay?: number;
  run: boolean;
  id?: string;
  className: string;
}) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!run) return;
    let raf = 0;
    let t0 = 0;
    const tick = (now: number) => {
      t0 ||= now;
      const p = Math.min(1, (now - t0) / duration);
      setValue(Math.floor(to * p));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    const timer = window.setTimeout(() => (raf = requestAnimationFrame(tick)), delay);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [run, to, duration, delay]);
  return (
    <Tag className={className} id={id}>
      {value}
    </Tag>
  );
}

/** Số lần một ngày (tháng/ngày cố định) đã đi qua trong khoảng [from, to] */
function countDay(from: Date, to: Date, month: number, day: number) {
  let n = 0;
  for (let y = from.getFullYear(); y <= to.getFullYear(); y++) {
    const d = new Date(y, month, day);
    if (d >= from && d <= to) n++;
  }
  return n;
}

type Stats = { days: number; seasons: number; christmas: number; tet: number };

function computeStats(since: Date): Stats {
  const today = new Date();
  const days = Math.floor((today.getTime() - since.getTime()) / 86_400_000);
  return {
    days,
    seasons: Math.floor(days / 91.25), // 1 mùa ≈ 3 tháng
    christmas: countDay(since, today, 11, 25),
    tet: countDay(since, today, 1, 1), // Tết âm lịch: lấy gần đúng 1/2
  };
}

/**
 * Số ngày bên nhau + mùa / Giáng Sinh / Tết đã qua — tính theo ngày hôm nay lúc mở,
 * chạy hiệu ứng đếm 1 lần ở lần mở đầu tiên (sau 400ms cho modal hiện xong).
 */
export function MemoryStats({ since }: { since?: string }) {
  const { panel } = usePanels();
  const [stats, setStats] = useState<Stats | null>(null);
  const date = parseVnDate(since);

  if (panel === "memory" && !stats && date) setStats(computeStats(date));
  const run = Boolean(stats);
  const s = stats ?? { days: 0, seasons: 0, christmas: 0, tet: 0 };

  return (
    <>
      {/* Số ngày: điểm nhấn của trang */}
      <div className="mcounter">
        <p className="lead">Chúng mình đã bên nhau</p>
        <CountUp as="div" className="num" id="daysCounterMemory" to={s.days} duration={2000} delay={400} run={run} />
        <p className="lb">ngày</p>
        <p className="since">
          kể từ <span id="currentDateMemory">{since}</span>
        </p>
      </div>

      <ul className="mstats">
        <li>
          <CountUp className="vale" id="seasonsCounterMemory" to={s.seasons} duration={2200} delay={800} run={run} />
          <span className="lb">mùa đi qua</span>
        </li>
        <li>
          <CountUp className="vale" id="christmasCounterMemory" to={s.christmas} duration={1800} delay={1000} run={run} />
          <span className="lb">mùa Giáng Sinh</span>
        </li>
        <li>
          <CountUp className="vale" id="tetCounterMemory" to={s.tet} duration={1500} delay={1200} run={run} />
          <span className="lb">cái Tết</span>
        </li>
      </ul>
    </>
  );
}
