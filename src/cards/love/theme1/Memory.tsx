import type { CSSProperties } from "react";
import TextLines from "@/cards/shared/TextLines";
import type { LoveCard } from "../types";
import { imgUrl, list } from "@/cards/shared/acf";
import { MemoryOverlay, MemoryStats } from "./MemoryParts";

/** Memory (theme 1): modal "Our Love Story" — ảnh polaroid, số ngày bên nhau, hành trình, hoá đơn yêu thương */
export default function Memory({ card }: { card: LoveCard }) {
  const { acf } = card;
  if (!acf.love_theme1_is_memory) return null;

  const wall = list(acf.love_theme1_main);
  const polaroids = [
    { image: wall[0], rotate: "-4deg", caption: "Ngày đầu tiên" },
    { image: wall[1], rotate: "3deg", caption: "Chuyến đi đáng nhớ" },
    { image: wall[2], rotate: "2deg", caption: "Khoảnh khắc hạnh phúc" },
    { image: wall[3], rotate: "-3deg", caption: "Ngày kỉ niệm" },
  ];

  const timeline = list(acf.love_theme1_memory_timeline).filter((itm) => itm.title || itm.desc);
  const stats = acf.love_theme1_memory_info || {};
  const receipt = [
    { label: "Tin nhắn", value: stats.number1, id: "messagesCount" },
    { label: "Ảnh chung", value: stats.number2, id: "photosCount" },
    { label: "Buổi hẹn", value: stats.number3, id: "datesCount" },
    { label: "Nụ cười", value: stats.number4 },
  ].filter((r) => r.value !== undefined && r.value !== null && r.value !== "");
  const names = [acf.love_male?.name, acf.love_female?.name].filter(Boolean).join(" & ");

  return (
    <MemoryOverlay>
      <div className="container">
        <div className="mheader">
          <h1>Our Love Story</h1>
          <p>Mỗi khoảnh khắc bên nhau đều là kỷ niệm đáng trân trọng</p>
        </div>

        <div className="memory-wall">
          <div className="polaroid-grid">
            {polaroids.map((p, i) =>
              p.image ? (
                <figure className="polaroid" style={{ "--rotate": p.rotate } as CSSProperties} key={i}>
                  <img fetchPriority="low" src={imgUrl(p.image)} alt={p.caption} />
                  <figcaption className="polaroid-caption">{p.caption}</figcaption>
                </figure>
              ) : null,
            )}
          </div>
        </div>

        <MemoryStats since={acf.love_date} />

        {timeline.length > 0 ? (
          <div className="mtimeline">
            <h2 className="ttl">Hành trình yêu thương</h2>
            <ol className="item-wrap">
              {timeline.map((itm, i) => (
                <li className="item" key={i}>
                  <div className="date" dangerouslySetInnerHTML={{ __html: itm.title || "" }} />
                  <div className="txt">
                    <TextLines value={itm.desc} />
                  </div>
                </li>
              ))}
            </ol>
          </div>
        ) : null}

        {/* Hoá đơn tình yêu (love_theme1_memory_info) */}
        {receipt.length > 0 ? (
          <div className="love-stats">
            <div className="receipt">
              <p className="rc-shop">Hoá đơn yêu thương</p>
              {names ? <p className="rc-sub">{names}</p> : null}
              <dl className="rc-rows">
                {receipt.map((r) => (
                  <div className="rc-row" key={r.label}>
                    <dt>{r.label}</dt>
                    <dd id={r.id}>{r.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="rc-total">
                <span>Tổng cộng</span>
                <span>vô giá</span>
              </div>
              <p className="rc-thanks">Cảm ơn vì đã luôn ở bên nhau</p>
              <div className="rc-barcode" aria-hidden="true"></div>
            </div>
          </div>
        ) : null}
      </div>
    </MemoryOverlay>
  );
}
