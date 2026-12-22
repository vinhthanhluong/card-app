import { Fragment, type ReactNode } from "react";
import type { CoupleCard, WpImage } from "@/lib/wp";
import { imgAlt, imgUrl, list } from "@/lib/wp";

/**
 * lib/component/album_card.php
 * Mỗi ô ảnh (Slot) được mô tả bằng config thay vì lặp lại markup như bản PHP.
 * Hiệu ứng: AOS (data-aos), parallax (.abm-parallax) trong common.js, vẽ path SVG trong svg.js.
 */

type Slot = {
  i: number; // vị trí ảnh trong repeater/gallery ACF
  cls: string; // class abmN
  aos: string;
  delay?: number;
  before?: string[]; // các div hiệu ứng nằm trước ảnh
  after?: string[]; // các div hiệu ứng nằm sau ảnh
  afterText?: string; // nội dung text của div after đầu tiên (album3 - abm5)
  parallax?: boolean; // bọc ảnh trong .abm-parallax
};

/** Rút gọn: s(0, "abm1", "fade-up", ["eff1"], ["eff2"]) → class "abm1-eff1"... */
function s(i: number, cls: string, aos: string, before: string[] = [], after: string[] = [], extra: Partial<Slot> = {}): Slot {
  const full = (x: string) => (x.startsWith("abm") ? x : `${cls}-${x}`);
  return { i, cls, aos, before: before.map(full), after: after.map(full), ...extra };
}

function SlotView({ slot, images }: { slot: Slot; images: WpImage[] }) {
  const image = images[slot.i];
  if (!image) return null;
  const img = <img src={imgUrl(image)} alt="ablum" />;

  return (
    <div className={`abm-img ${slot.cls}`} data-aos={slot.aos} data-aos-delay={slot.delay}>
      {slot.before?.map((c) => <div className={c} key={c}></div>)}
      {slot.parallax ? <div className="abm-parallax">{img}</div> : img}
      {slot.after?.map((c, idx) => (
        <div className={c} key={c}>
          {idx === 0 ? slot.afterText : null}
        </div>
      ))}
    </div>
  );
}

function Box({ className, slots, images }: { className: string; slots: Slot[]; images: WpImage[] }) {
  if (!slots.some((sl) => images[sl.i])) return null;
  return (
    <div className={className}>
      {slots.map((sl) => (
        <SlotView slot={sl} images={images} key={sl.cls} />
      ))}
    </div>
  );
}

/* ============================== Config các album ============================== */
const px = { parallax: true };

const ALBUM1 = {
  box1: [
    s(0, "abm1", "fade-up", ["eff1"], ["eff2"], px),
    s(1, "abm2", "fade-up", ["eff1"], ["eff2"], px),
    s(2, "abm3", "fade-up", ["eff1"], [], px),
    s(3, "abm4", "fade-up", ["eff1"], ["eff2"], px),
  ],
  box2: [
    s(4, "abm5", "fade-up-left", ["eff1"], ["eff2"], px),
    s(5, "abm6", "fade-up-right", ["eff1"], ["eff2"], px),
    s(6, "abm7", "fade-up-left", ["eff1"], [], px),
    s(7, "abm8", "fade-up-right", ["eff1"], [], px),
  ],
  box3: [
    s(8, "abm9", "fade-up-right", ["eff1"], [], px),
    s(9, "abm10", "fade-up-left", ["eff1"], [], px),
    s(10, "abm11", "fade-up-right", ["eff1"], [], px),
    s(11, "abm12", "fade-up-left", ["eff1"], ["eff2"], px),
    s(12, "abm13", "fade-up", ["eff1"], ["eff2"], px),
    s(13, "abm14", "fade-up", ["eff1"], ["eff2"], px),
    s(14, "abm15", "fade-right", ["eff1"], ["eff2"], px),
    s(15, "abm16", "fade-left", ["eff1"], ["eff2"], px),
  ],
};

const ALBUM2 = {
  box1: [
    s(0, "abm1", "fade-up", ["eff1"], ["eff2"], px),
    s(1, "abm2", "fade-up", ["eff1"], ["eff2"], { ...px, delay: 500 }),
    s(2, "abm3", "fade-up", ["eff1"], ["eff2"], { ...px, delay: 800 }),
    s(3, "abm4", "fade-up", ["eff1"], [], { ...px, delay: 1100 }),
  ],
  box3: [
    s(4, "abm8", "fade-up", ["eff1"], ["eff2"], px),
    s(5, "abm9", "fade-up", ["abm9-eff", "eff1"], ["eff2"], px),
    s(6, "abm10", "fade-left", ["eff1"], [], px),
    s(7, "abm11", "fade-up", ["eff1"], [], px),
  ],
  box4: [
    s(8, "abm12", "fade-up", ["eff1"], ["eff2"], px),
    s(9, "abm13", "fade-up", ["eff1"], ["eff2"], px),
    s(10, "abm14", "fade-up", ["eff1"], [], px),
    s(11, "abm15", "fade-right", ["eff1"], ["eff2"], px),
    s(12, "abm16", "fade-up", ["eff1"], ["eff2"]), // ảnh cuối không parallax
  ],
};

const ALBUM3 = {
  box1: [
    s(0, "abm1", "fade-up", ["eff1"], ["eff2"]),
    s(1, "abm2", "fade-up-right", ["eff1"], [], { delay: 600 }),
    s(2, "abm3", "fade-left", ["eff1"], ["eff2"], { delay: 900 }),
    s(3, "abm4", "fade-up", ["eff1"], [], { delay: 1400 }),
    s(4, "abm5", "fade-up", [], ["eff2"], { delay: 1000, afterText: "11/08/2025" }),
  ],
  box3: [
    s(6, "abm8", "fade-right", ["eff1"]),
    s(7, "abm9", "fade-down-left", ["eff1"], [], { delay: 600 }),
    s(8, "abm10", "zoom-in", ["eff1", "eff2"], ["eff3"], { delay: 1700 }),
    s(9, "abm11", "fade-down-right", ["eff1"], [], { delay: 600 }),
    s(10, "abm12", "fade-up-left", ["eff1"], ["eff2"], { delay: 900 }),
  ],
  box2a: s(11, "abm6", "zoom-out-down"),
  box2b: s(12, "abm7", "zoom-out-up"),
  box4: [
    s(13, "abm13", "fade-left"),
    s(14, "abm14", "fade-up", [], [], { delay: 300 }),
    s(15, "abm15", "fade-right", [], [], { delay: 600 }),
    s(16, "abm16", "fade-up", [], [], { delay: 900 }),
  ],
};

/* ============================== Component ============================== */
function TrackSvg({ color }: { color: string }) {
  return (
    <div className="svg-container">
      <svg id="trackSVG" width="326" height="2985" viewBox="0 0 326 2985" fill="none" preserveAspectRatio="xMidYMin meet">
        <path
          id="progressPath"
          stroke={color}
          strokeWidth="2"
          className="progress"
          d="M102.987 0.429438C102.987 0.429438 277.433 103.351 315.987 214.929C386.59 419.267 11.8486 459.752 9.48657 675.929C7.13381 891.257 365.797 936.301 303.487 1142.43C269.374 1255.28 225.486 1379.43 104.487 1369.43C43.7415 1364.41 5.35494 1283.47 34.4866 1229.93C52.9863 1195.93 100.486 1134.93 185.486 1197.93C191.412 1202.32 230.32 1240.76 254.986 1282.43C273.289 1313.35 253.195 1396.38 247.987 1431.93C229.159 1560.44 49.8416 1557.96 34.4866 1686.93C15.1827 1849.06 242.38 1864.54 283.987 2022.43C346.92 2261.25 82.4863 2858.93 72.4866 2618.43C70.9399 2581.23 -6.31505 2616.94 0.986576 2580.43C10.4866 2532.93 126.038 2505.67 168.487 2526.43C209.796 2546.63 222.303 2576.87 241.987 2618.43C313.977 2770.43 14.9866 2984.43 14.9866 2984.43"
        />
      </svg>
    </div>
  );
}

function AlbumShell({ name, color, children }: { name: string; color: string; children: ReactNode }) {
  return (
    <div className={`album ${name}`}>
      <div className="abm-wrap">
        <TrackSvg color={color} />
        <div className="abm-close">quay lại</div>
        <div className="abm-wimg">{children}</div>
      </div>
    </div>
  );
}

export default function Album({ card }: { card: CoupleCard }) {
  const { acf } = card;
  const t1 = card.terms.albums_theme1;
  const t2 = card.terms.albums_theme2;

  let color = "#fea7af";
  if (t1 === "album3") color = "#eee";
  if (t2 === "album4") color = "#fea7af";

  return (
    <>
      {t1 === "album1" ? <Album1 images={list(acf.alb1_loop)} color={color} /> : null}
      {t1 === "album2" ? <Album2 images={list(acf.alb2_loop)} gallery={list(acf.gallery_img_alb2)} color={color} /> : null}
      {t1 === "album3" ? <Album3 images={list(acf.alb3_loop)} color={color} /> : null}
      {t2 === "album4" ? <Album4 card={card} color={color} /> : null}
    </>
  );
}

function Album1({ images, color }: { images: WpImage[]; color: string }) {
  return (
    <AlbumShell name="album1" color={color}>
      <Box className="abm-box1" slots={ALBUM1.box1} images={images} />
      <Box className="abm-box2" slots={ALBUM1.box2} images={images} />
      <Box className="abm-box3" slots={ALBUM1.box3} images={images} />
    </AlbumShell>
  );
}

function Album2({ images, gallery, color }: { images: WpImage[]; gallery: WpImage[]; color: string }) {
  return (
    <AlbumShell name="album2" color={color}>
      <Box className="abm-box1" slots={ALBUM2.box1} images={images} />
      {gallery.length > 0 ? (
        <div className="abm-box2" data-aos="fade-up">
          <div className="abm-box2-loop">
            {gallery.map((image, i) => (
              <div className="abm-img" key={i}>
                <img src={imgUrl(image)} alt={imgAlt(image)} />
              </div>
            ))}
          </div>
        </div>
      ) : null}
      <Box className="abm-box3" slots={ALBUM2.box3} images={images} />
      <Box className="abm-box4" slots={ALBUM2.box4} images={images} />
    </AlbumShell>
  );
}

function Album3({ images, color }: { images: WpImage[]; color: string }) {
  return (
    <AlbumShell name="album3" color={color}>
      <Box className="abm-box1" slots={ALBUM3.box1} images={images} />
      {images[5] ? (
        <div className="abm-px">
          <div className="abm-px-bg">
            <img src={imgUrl(images[5])} alt="ablum" />
          </div>
        </div>
      ) : null}
      <Box className="abm-box3" slots={ALBUM3.box3} images={images} />
      {images[11] || images[12] ? (
        <div className="abm-box2">
          <SlotView slot={ALBUM3.box2a} images={images} />
          <p>
            <span>Kỉ niệm</span>
          </p>
          <SlotView slot={ALBUM3.box2b} images={images} />
        </div>
      ) : null}
      <Box className="abm-box4" slots={ALBUM3.box4} images={images} />
    </AlbumShell>
  );
}

/** Album4 (theme2): timeline theo năm — logic ở /card-cp/js/page/timeline.js */
function Album4({ card, color }: { card: CoupleCard; color: string }) {
  const rows = list(card.acf.alb4_loop);

  return (
    <AlbumShell name="album4" color={color}>
      <div className="timeline-container">
        <div className="timeline-line"></div>
        <div className="year-sticky">
          <div className="year-number" id="yearNumber"></div>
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
    </AlbumShell>
  );
}
