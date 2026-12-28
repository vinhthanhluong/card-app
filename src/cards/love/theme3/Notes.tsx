import TextLines from "@/cards/shared/TextLines";

/** Kỷ niệm (love_theme1_memory_timeline, theme1) — desc là Text Area của ACF */
export default function Notes({ items }: { items: { title?: string; desc?: string }[] }) {
  return (
    <section className="notes">
      <div className="wrap">
        <div className="head">
          <h2 className="ttl">Kỷ niệm</h2>
        </div>
        <ul className="list">
          {items.map((it, i) => (
            <li className="item" key={i}>
              {it.title ? <h3 className="ttl" dangerouslySetInnerHTML={{ __html: it.title }} /> : null}
              {it.desc ? (
                <div className="desc">
                  <TextLines value={it.desc} />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
