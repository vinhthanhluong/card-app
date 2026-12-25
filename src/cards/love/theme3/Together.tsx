"use client";

import { useSyncExternalStore } from "react";
import DayCounter from "./DayCounter";
import { IconHeart } from "./icons";

const noop = () => () => {};
// Ngày hôm nay theo máy người xem (server trả "" để không lệch khi hydrate)
const useToday = () => useSyncExternalStore(noop, () => new Date().toDateString(), () => "");

/** Đổi số ngày thành "x năm, y tháng, z ngày" */
function breakdown(since: Date, today: Date) {
  let y = today.getFullYear() - since.getFullYear();
  let m = today.getMonth() - since.getMonth();
  let d = today.getDate() - since.getDate();
  if (d < 0) {
    m -= 1;
    d += new Date(today.getFullYear(), today.getMonth(), 0).getDate();
  }
  if (m < 0) {
    y -= 1;
    m += 12;
  }
  return [y ? `${y} năm` : "", m ? `${m} tháng` : "", d ? `${d} ngày` : ""].filter(Boolean);
}

/** Con dấu tròn: chữ chạy vòng quanh, số ngày ở giữa */
export default function Together({ since, text }: { since: string; text: string }) {
  const today = useToday();
  const parts = today ? breakdown(new Date(since), new Date(today)) : [];
  const phrase = `ngày bên nhau ♥ kể từ ${text} ♥ `;

  return (
    <div className="together">
      <div className="ring">
        <svg className="orbit" viewBox="0 0 320 320" aria-hidden>
          <defs>
            <path id="love-orbit" d="M160,160 m-136,0 a136,136 0 1,1 272,0 a136,136 0 1,1 -272,0" />
          </defs>
          <text>
            <textPath href="#love-orbit" textLength="852" lengthAdjust="spacing">
              {phrase + phrase}
            </textPath>
          </text>
        </svg>
        <div className="core">
          <span className="beat">
            <IconHeart />
          </span>
          <DayCounter since={since} />
          <span className="label">ngày bên nhau</span>
        </div>
      </div>
      <p className="since">
        Kể từ {text}
        {parts.length ? <span>tròn {parts.join(", ")}</span> : null}
      </p>
    </div>
  );
}
