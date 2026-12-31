"use client";

import type { Theme4Data } from "../data";
import { CountUp, Cta, Photo, TopBar, useDays, useNav } from "../ui";

/** Dấu mốc: số ngày bên nhau + dòng thời gian các kỷ niệm */
export default function Story({ data, photoAt }: { data: Theme4Data; photoAt: (i: number) => Theme4Data["photos"][number] }) {
  const { open } = useNav();
  const days = useDays(data.since?.iso);

  return (
    <section className="t4-screen t4-story is-fit">
      <Photo photo={photoAt(1)} className="t4-story__bg" />
      <div className="t4-story__shade" aria-hidden />
      <TopBar title="Chuyện mình" />

      <div className="t4-story__count">
        <p className="t4-kicker">Chúng mình đã có</p>
        <p className="t4-story__days">{days === null ? "\u00a0" : <CountUp value={days} delay={350} />}</p>
        <p className="t4-story__unit">ngày bên nhau</p>
      </div>

      {data.milestones.length ? (
        <ol className="t4-story__list" data-scroll={data.milestones.length > 3 || undefined} tabIndex={data.milestones.length > 3 ? 0 : undefined}>
          {data.milestones.map((m, i) => (
            <li key={i}>
              <span className="t4-story__dot" aria-hidden />
              <div>
                {m.date ? <p className="t4-story__date">{m.date}</p> : null}
                <p className="t4-story__title">{m.title}</p>
              </div>
              {m.photo ? <Photo photo={m.photo} className="t4-story__photo" /> : null}
            </li>
          ))}
        </ol>
      ) : null}

      {data.letter ? (
        <Cta className="t4-story__cta" iconName="mail-dark" onClick={() => open("mailbox")}>
          Đọc thư tay
        </Cta>
      ) : null}
    </section>
  );
}
