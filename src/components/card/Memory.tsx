import type { CSSProperties } from "react";
import type { CoupleCard } from "@/lib/wp";
import { imgUrl, list } from "@/lib/wp";

/** lib/component/memory_card.php — logic ở /card-cp/js/page/top.js */
export default function Memory({ card }: { card: CoupleCard }) {
  const { acf } = card;
  if (!acf.is_memory) return null;

  const wall = list(acf.gallery_images);
  // Giữ nguyên thứ tự ảnh như template PHP (ảnh [1] được dùng 2 lần)
  const polaroids = [
    { image: wall[0], rotate: "-3deg", alt: "Memory 1", caption: "Ngày đầu tiên" },
    { image: wall[1], rotate: "2deg", alt: "Memory 2", caption: "Chuyến đi đáng nhớ" },
    { image: wall[1], rotate: "-2deg", alt: "Memory 3", caption: "Khoảnh khắc hạnh phúc" },
    { image: wall[2], rotate: "3deg", alt: "Memory 1", caption: "Ngày kỉ niệm" },
  ];

  const timeline = list(acf.memory_rt).filter((itm) => itm.title || itm.desc);
  const stats = acf.memory_r || {};

  return (
    <div className="memory-overlay" id="modalMemory">
      <div className="memory-wrap">
        {/* Close Button */}
        <div className="memory-close" id="closeMemory">
          ✕
        </div>
        <div className="container">
          {/* Floating hearts */}
          <ul className="heart-float">
            <li>💕</li>
            <li>💖</li>
            <li>💗</li>
            <li>💕</li>
            <li>💖</li>
          </ul>

          {/* Header */}
          <div className="mheader">
            <h1>Our Love Story</h1>
            <p>&quot;Mỗi khoảnh khắc bên nhau đều là kỷ niệm đáng trân trọng&quot;</p>
          </div>

          {/* Memory Wall */}
          <div className="memory-wall section-loading">
            <div className="polaroid-grid">
              {polaroids.map((p, i) =>
                p.image ? (
                  <div className="polaroid" style={{ "--rotate": p.rotate } as CSSProperties} key={i}>
                    <img src={imgUrl(p.image)} alt={p.alt} />
                    <div className="polaroid-caption">{p.caption}</div>
                  </div>
                ) : null,
              )}
            </div>
          </div>

          <div className="mhead">
            <div className="mdate-display">
              <span id="currentDateMemory">{acf["date-love"]}</span>
              <span className="ic">💕</span>
              <span>Hôm nay</span>
            </div>
            <div className="mquote">Chúng Ta Đã Bên Nhau</div>
          </div>

          {/* Counter */}
          <div className="mcounter">
            <div className="num" id="daysCounterMemory">
              0
            </div>
            <div className="lb">Ngày</div>
          </div>

          {/* Stats Section - Elegant Horizontal */}
          <div className="mstats">
            <div className="mstats-row">
              <div className="item">
                <span className="ic">🌸</span>
                <span className="vale" id="seasonsCounterMemory">
                  0
                </span>
                <span className="lb">Mùa</span>
              </div>
              <div className="item">
                <span className="ic">🎄</span>
                <span className="vale" id="christmasCounterMemory">
                  0
                </span>
                <span className="lb">Giáng Sinh</span>
              </div>
              <div className="item">
                <span className="ic">🎆</span>
                <span className="vale" id="tetCounterMemory">
                  0
                </span>
                <span className="lb">Tết</span>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="mtimeline">
            <div className="head">
              <div className="ttl">
                <span>💕</span>
                <span>Hành Trình Yêu Thương</span>
                <span>💕</span>
              </div>
              <div className="subttl">Những mốc đáng nhớ của chúng ta</div>
            </div>

            <div className="item-wrap">
              {timeline.map((itm, i) => (
                <div className="item" key={i}>
                  <div className="dot"></div>
                  <div className="cnt">
                    <div className="date">
                      <span dangerouslySetInnerHTML={{ __html: itm.title || "" }} />
                    </div>
                    <div className="txt" dangerouslySetInnerHTML={{ __html: itm.desc || "" }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Love Statistics */}
          <div className="love-stats section-loading">
            <h2>Thống Kê Tình Yêu</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">💌</div>
                <span className="stat-number" id="messagesCount">
                  {stats.number1}
                </span>
                <span className="stat-label">Tin Nhắn</span>
              </div>
              <div className="stat-card">
                <div className="stat-icon">📸</div>
                <span className="stat-number" id="photosCount">
                  {stats.number2}
                </span>
                <span className="stat-label">Ảnh Chung</span>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🎬</div>
                <span className="stat-number" id="datesCount">
                  {stats.number3}
                </span>
                <span className="stat-label">Buổi Hẹn</span>
              </div>
              <div className="stat-card">
                <div className="stat-icon">😊</div>
                <span className="stat-number">{stats.number4}</span>
                <span className="stat-label">Nụ Cười</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* End Memory */}
    </div>
  );
}
