"use client";

import { useMemo, useState, type CSSProperties } from "react";
import type { CardSummary, CardTheme } from "@/cards/shared/acf";
import { cardPath, type CardType } from "@/cards/registry";

/** Màu chấm của từng theme, theo thứ tự theme (theme1, theme2, theme3, ...) */
const DOTS = ["#d9a441", "#4f7cac", "#c93f69", "#5e9e6e", "#8a63b8", "#d9774a"];

export type Row = CardSummary & { dateText: string; modifiedText: string; editUrl: string };

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase();

/** Bộ lọc theo theme + ô tìm kiếm + bảng thiệp */
export default function ArchiveList({ type, rows, themes }: { type: CardType; rows: Row[]; themes: CardTheme[] }) {
  const [theme, setTheme] = useState("");
  const [query, setQuery] = useState("");

  const themeName = (slug: string) => themes.find((t) => t.slug === slug)?.name || "Chưa gán theme";
  const dot = (slug: string): CSSProperties | undefined => {
    const i = themes.findIndex((t) => t.slug === slug);
    return i < 0 ? undefined : ({ "--dot": DOTS[i % DOTS.length] } as CSSProperties);
  };
  const countOf = (slug: string) => rows.filter((r) => r.theme === slug).length;
  const unassigned = countOf("");

  const shown = useMemo(() => {
    const q = fold(query.trim());
    return rows.filter((r) => (!theme || r.theme === theme) && (!q || fold(`${r.title} ${r.slug}`).includes(q)));
  }, [rows, theme, query]);

  const tabs = [
    { slug: "", name: "Tất cả", count: rows.length },
    ...themes.map((t) => ({ slug: t.slug, name: t.name, count: countOf(t.slug) })),
  ];

  return (
    <div className="cnt">
      <div className="tools">
        <div className="tabs" role="group" aria-label="Lọc theo theme">
          {tabs.map((t) => (
            <button type="button" key={t.slug || "all"} aria-pressed={theme === t.slug} onClick={() => setTheme(t.slug)}>
              {t.name}
              <span className="num">{t.count}</span>
            </button>
          ))}
        </div>
        <label className="search">
          <span className="sr">Tìm thiệp</span>
          <input type="search" placeholder="Tìm theo tên hoặc slug" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>

      {unassigned ? (
        <p className="note">{unassigned} thiệp chưa gán theme. Hãy chọn theme cho các thiệp này trong WP.</p>
      ) : null}

      {shown.length ? (
        <table className="list">
          <thead>
            <tr>
              <th scope="col">Tên thiệp</th>
              <th scope="col">Theme</th>
              <th scope="col">Ngày tạo</th>
              <th scope="col">Sửa lần cuối</th>
              <th scope="col">
                <span className="sr">Thao tác</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr className="item" key={r.id}>
                <td className="name">
                  <a href={cardPath(type, r.slug)} target="_blank" rel="noopener">
                    {r.title}
                  </a>
                  <span className="slug">/{r.slug}</span>
                </td>
                <td className="theme" data-theme={r.theme || "none"} style={dot(r.theme)}>
                  {themeName(r.theme)}
                </td>
                <td className="date" data-label="Tạo">{r.dateText}</td>
                <td className="date" data-label="Sửa">{r.modifiedText}</td>
                <td className="act">
                  <a href={cardPath(type, r.slug)} target="_blank" rel="noopener">
                    Xem thiệp
                  </a>
                  <a href={r.editUrl} target="_blank" rel="noopener">
                    Sửa trong WP
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="empty">
          <p>Không có thiệp nào khớp bộ lọc.</p>
          <button
            type="button"
            onClick={() => {
              setTheme("");
              setQuery("");
            }}
          >
            Xóa bộ lọc
          </button>
        </div>
      )}
    </div>
  );
}
