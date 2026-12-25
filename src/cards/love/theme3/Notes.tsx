/** Kỷ niệm (memory_rt, theme1) — desc là HTML từ ACF */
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
              {it.desc ? <div className="desc" dangerouslySetInnerHTML={{ __html: it.desc }} /> : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
