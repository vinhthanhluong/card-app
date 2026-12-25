"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { list } from "@/cards/shared/acf";
import type { TimelineRow } from "../types";
import { usePanels } from "../common/classic/panels";
import { useScrollFrame } from "../common/classic/useScrollFrame";

/** Chiều cao 1 chữ số của năm (khớp .year-digit / .digit-column span trong _theme2.scss) */
const DIGIT_H = 80;

/**
 * Timeline theo năm của album theme 2:
 * - số năm to nằm dính giữa màn hình trong lúc cuộn qua timeline, chạm đáy thì dừng lại;
 * - cuộn tới đoạn nào (giữa 40%–60% màn hình) thì các chữ số lăn sang năm của đoạn đó;
 * - ảnh hiện dần khi mép trên tới 85% màn hình (class .animated-img).
 * Chỉ chạy khi album đang mở.
 */
export default function Timeline({ rows }: { rows: TimelineRow[] }) {
  const { panel } = usePanels();
  const container = useRef<HTMLDivElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const number = useRef<HTMLDivElement>(null);
  const baseTop = useRef(0);
  const firstYear = rows.map((r) => parseInt(r.year ?? "", 10)).find((y) => !Number.isNaN(y)) ?? new Date().getFullYear();
  const [year, setYear] = useState(firstYear);

  // vị trí top gốc của số năm (theo CSS), đọc 1 lần trước khi bị ghi đè bằng style
  useEffect(() => {
    if (sticky.current) baseTop.current = parseInt(getComputedStyle(sticky.current).top, 10) || 0;
  }, []);

  useScrollFrame(() => {
    const box = container.current;
    const yr = sticky.current;
    if (!box || !yr) return;
    const vh = window.innerHeight;
    const rect = box.getBoundingClientRect();
    const fixedTop = vh / 2 - DIGIT_H / 2;

    // số năm: theo khung → dính giữa màn hình → dừng ở đáy khung
    const isFixed = rect.top + baseTop.current <= fixedTop;
    const atBottom = rect.bottom <= fixedTop + DIGIT_H;
    yr.classList.toggle("fixed", isFixed && !atBottom);
    yr.classList.toggle("bottom", isFixed && atBottom);
    yr.style.top = `${!isFixed ? baseTop.current : atBottom ? rect.height - DIGIT_H : fixedTop}px`;
    if (isFixed && !atBottom && number.current) {
      const progress = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height - vh)));
      number.current.style.opacity = String(1 - progress * 0.3);
    }

    // năm của đoạn đang nằm giữa màn hình
    box.querySelectorAll<HTMLElement>(".timeline-section[data-year]").forEach((sec) => {
      const y = parseInt(sec.dataset.year ?? "", 10);
      const r = sec.getBoundingClientRect();
      if (!Number.isNaN(y) && r.top <= vh * 0.6 && r.bottom >= vh * 0.4) setYear(y);
    });

    // ảnh hiện dần
    box.querySelectorAll<HTMLElement>(".section-images .image").forEach((img) => {
      img.classList.toggle("animated-img", img.getBoundingClientRect().top <= vh * 0.85);
    });
  }, panel === "album");

  const digits = String(year).split("");

  return (
    <div className="timeline-container" ref={container}>
      <div className="timeline-line"></div>
      <div className="year-sticky" ref={sticky}>
        <div className="year-number" id="yearNumber" ref={number} aria-label={String(year)}>
          {digits.map((d, i) => (
            <span className="year-digit" key={i} aria-hidden="true">
              {/* các chữ số lăn lần lượt, cách nhau 80ms */}
              <span className="digit-column" style={{ transform: `translateY(-${Number(d) * DIGIT_H}px)`, transitionDelay: `${i * 80}ms` }}>
                {Array.from({ length: 10 }, (_, n) => (
                  <span key={n}>{n}</span>
                ))}
              </span>
            </span>
          ))}
        </div>
      </div>

      {rows.length > 0 ? (
        rows.map((row, idx) => {
          const layout = String(row.layout_style ?? "");
          const maxImages = parseInt(layout, 10) || 0;
          const images = list(row.image).slice(0, maxImages);
          const text = row.text || "";

          return (
            <div className="timeline-section" data-year={row.year || ""} key={idx}>
              <div className="section-content">
                <p className="section-year">{row.year}</p>

                {list(row.image).length > 0 ? (
                  <div className={`section-images layout-${layout}`}>
                    {images.map((url, i) => (
                      <div className="image" key={i}>
                        <img src={url} alt={row.tit || ""} />
                      </div>
                    ))}
                  </div>
                ) : null}

                <div className="desc">
                  {row.tit ? <p className="section-title">{row.tit}</p> : null}
                  {text ? (
                    <div className="section-text">
                      <p className="txt">
                        {/* tương đương nl2br(esc_html($text)) */}
                        {text.split(/\r?\n/).map((line, i, arr) => (
                          <Fragment key={i}>
                            {line}
                            {i < arr.length - 1 ? <br /> : null}
                          </Fragment>
                        ))}
                      </p>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })
      ) : (
        <p>Chưa có nội dung timeline.</p>
      )}
    </div>
  );
}
