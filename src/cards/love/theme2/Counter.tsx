"use client";

import { useEffect, useState } from "react";
import { imgAlt, imgUrl, parseVnDate, type WpImage } from "@/cards/shared/acf";
import type { Person } from "../types";
import { usePanels } from "../common/classic/panels";
import { Hearts } from "../common/classic/icons";

const DAY_LABELS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const pad = (n: number, len = 2) => String(n).padStart(len, "0");

/** Số ngày / giờ / phút từ ngày bắt đầu yêu tới giờ */
function elapsed(since: Date) {
  const diff = Date.now() - since.getTime();
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
  };
}

/** Lịch tháng của ngày bắt đầu yêu (tuần bắt đầu từ thứ 2), ô trống đầu tháng = null */
function monthCells(since: Date) {
  const y = since.getFullYear();
  const m = since.getMonth();
  const lead = (new Date(y, m, 1).getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  return [...Array<null>(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
}

/**
 * Theme 2: nút "Đếm ngày yêu" + tấm thiệp đếm ngày (ảnh, ngày/giờ/phút bên nhau, lịch tháng bắt đầu).
 * Đồng hồ chỉ chạy khi thiệp đang mở.
 */
export default function Counter({ since: sinceText, images, male, female }: { since?: string; images: WpImage[]; male?: Person; female?: Person }) {
  const { panel, open, close } = usePanels();
  const active = panel === "counter";
  const since = parseVnDate(sinceText);
  const [time, setTime] = useState<ReturnType<typeof elapsed> | null>(null);

  const sinceMs = since?.getTime();

  useEffect(() => {
    if (!active || sinceMs === undefined) return;
    const tick = () => setTime(elapsed(new Date(sinceMs)));
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [active, sinceMs]);

  return (
    <>
      <div className={`counter-screen${active ? " active" : ""}`} id="counterScreen">
        <div className="abm-close" id="counter2_close_btn" role="button" tabIndex={0} onClick={close}>
          quay lại
        </div>
        <div className="wrap-postcard">
          <div className="postcard">
            <div className="stamp" aria-hidden="true"></div>
            {/* Photo section */}
            <div className="photo-section">
              <div className="photo-frame">
                <div className="photo-placeholder">
                  {images.length > 0 ? (
                    <div className="slider">
                      {images.map((image, i) => (
                        <div className="slider-img" key={i}>
                          <img src={imgUrl(image)} alt={imgAlt(image)} />
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
              <div className="save-date-text">Save the Date</div>
            </div>
            <div className="counter-info">
              <div className="counter-title">Chúng mình đã yêu nhau</div>
              <div className="time-display">
                <div className="time-unit">
                  <div className="time-number" id="days">
                    {pad(time?.days ?? 0, 3)}
                  </div>
                  <div className="time-label">ngày</div>
                </div>
                <div className="time-unit">
                  <div className="time-number" id="hours">
                    {pad(time?.hours ?? 0)}
                  </div>
                  <div className="time-label">giờ</div>
                </div>
                <div className="time-unit">
                  <div className="time-number" id="minutes">
                    {pad(time?.minutes ?? 0)}
                  </div>
                  <div className="time-label">phút</div>
                </div>
              </div>
            </div>
            {/* Info section */}
            <div className="info-section">
              <div className="names">
                <span>{male?.name}</span>
                <span className="and">&amp;</span>
                <span>{female?.name}</span>
              </div>
              <div className="month-title" id="monthTitle">
                {since ? `Tháng ${since.getMonth() + 1}` : ""}
              </div>
              <div className="calendar">
                <div className="calendar-grid" id="calendar">
                  {since ? (
                    <>
                      {DAY_LABELS.map((d) => (
                        <div className="calendar-day-label" key={d}>
                          {d}
                        </div>
                      ))}
                      {monthCells(since).map((day, i) =>
                        day ? (
                          <div className={`calendar-day${day === since.getDate() ? " special" : ""}`} key={i}>
                            {day}
                          </div>
                        ) : (
                          <div key={i}></div>
                        ),
                      )}
                    </>
                  ) : null}
                </div>
              </div>
              <div className="location">Mỗi khoảnh khắc bên nhau</div>
              <div className="tagline">đều là một kỷ niệm đang thành hình</div>
            </div>
          </div>
        </div>
      </div>
      <p className="counter2-btn" id="counter2_btn" role="button" tabIndex={0} onClick={() => open("counter")}>
        {" "}
        <Hearts />
        Đếm ngày yêu
      </p>
    </>
  );
}
