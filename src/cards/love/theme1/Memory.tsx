import type { CSSProperties } from "react";
import type { LoveCard } from "../types";
import { imgUrl, list } from "@/cards/shared/acf";

/**
 * lib/component/memory_card.php — logic ở /cards/love/js/page/top.js
 * top.js dùng các id: modalMemory, closeMemory, currentDateMemory (chỉ chứa dd/mm/yyyy),
 * daysCounterMemory, seasonsCounterMemory, christmasCounterMemory, tetCounterMemory.
 */
export default function Memory({ card }: { card: LoveCard }) {
  const { acf } = card;
  if (!acf.is_memory) return null;

  const wall = list(acf.gallery_images);
  const polaroids = [
    { image: wall[0], rotate: "-4deg", caption: "Ngày đầu tiên" },
    { image: wall[1], rotate: "3deg", caption: "Chuyến đi đáng nhớ" },
    { image: wall[2], rotate: "2deg", caption: "Khoảnh khắc hạnh phúc" },
    { image: wall[3], rotate: "-3deg", caption: "Ngày kỉ niệm" },
  ];

  const timeline = list(acf.memory_rt).filter((itm) => itm.title || itm.desc);
  const stats = acf.memory_r || {};
  const receipt = [
    { label: "Tin nhắn", value: stats.number1, id: "messagesCount" },
    { label: "Ảnh chung", value: stats.number2, id: "photosCount" },
    { label: "Buổi hẹn", value: stats.number3, id: "datesCount" },
    { label: "Nụ cười", value: stats.number4 },
  ].filter((r) => r.value !== undefined && r.value !== null && r.value !== "");
  const names = [acf.male?.name, acf.female?.name].filter(Boolean).join(" & ");

  return (
    <div className="memory-overlay" id="modalMemory">
      <div className="memory-wrap">
        <button type="button" className="memory-close" id="closeMemory" aria-label="Đóng">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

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
                    <img src={imgUrl(p.image)} alt={p.caption} />
                    <figcaption className="polaroid-caption">{p.caption}</figcaption>
                  </figure>
                ) : null,
              )}
            </div>
          </div>

          {/* Số ngày: điểm nhấn của trang */}
          <div className="mcounter">
            <p className="lead">Chúng mình đã bên nhau</p>
            <div className="num" id="daysCounterMemory">
              0
            </div>
            <p className="lb">ngày</p>
            <p className="since">
              kể từ <span id="currentDateMemory">{acf["date-love"]}</span>
            </p>
          </div>

          <ul className="mstats">
            <li>
              <span className="vale" id="seasonsCounterMemory">
                0
              </span>
              <span className="lb">mùa đi qua</span>
            </li>
            <li>
              <span className="vale" id="christmasCounterMemory">
                0
              </span>
              <span className="lb">mùa Giáng Sinh</span>
            </li>
            <li>
              <span className="vale" id="tetCounterMemory">
                0
              </span>
              <span className="lb">cái Tết</span>
            </li>
          </ul>

          {timeline.length > 0 ? (
            <div className="mtimeline">
              <h2 className="ttl">Hành trình yêu thương</h2>
              <ol className="item-wrap">
                {timeline.map((itm, i) => (
                  <li className="item" key={i}>
                    <div className="date" dangerouslySetInnerHTML={{ __html: itm.title || "" }} />
                    <div className="txt" dangerouslySetInnerHTML={{ __html: itm.desc || "" }} />
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          {/* Hoá đơn tình yêu (memory_r) */}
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
      </div>
    </div>
  );
}
