import { Suspense } from "react";
import type { CardType } from "@/cards/registry";
import type { CardSummary, CardTheme } from "../acf";
import { wpEditUrl, wpNewUrl } from "../wp";
import ArchiveList, { type Row } from "./ArchiveList";
import { body, display } from "./fonts";
import "./styles.scss";

/**
 * Trang quản lý danh sách thiệp, dùng chung mọi loại thiệp (/love, /school...).
 * Mỗi loại chỉ cần route src/app/<type>/page.tsx truyền vào hàm lấy dữ liệu của loại đó.
 */

/** "2025-11-08T09:00:25" (giờ site WP) → "08/11/2025" */
const vnDate = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
};

type Props = {
  /** loại thiệp = post type trên WP */
  type: CardType;
  title: string;
  load: () => Promise<[CardSummary[], CardTheme[]]>;
};

async function Archive({ type, title, load }: Props) {
  const [cards, themes] = await load();
  const rows: Row[] = cards.map((c) => ({
    ...c,
    dateText: vnDate(c.date),
    modifiedText: vnDate(c.modified),
    editUrl: wpEditUrl(c.id),
  }));

  return (
    <>
      <div className="head">
        <h1 className="ttl">{title}</h1>
        <p className="count">
          <strong>{cards.length}</strong> thiệp đã đăng
        </p>
        <a className="btn" href={wpNewUrl(type)} target="_blank" rel="noopener">
          Tạo thiệp mới trong WP
        </a>
      </div>
      <ArchiveList type={type} rows={rows} themes={themes} />
    </>
  );
}

export default function ArchivePage(props: Props) {
  return (
    <main className={`archive ${display.variable} ${body.variable}`}>
      <div className="wrap">
        <Suspense fallback={<p className="loading">Đang tải danh sách thiệp…</p>}>
          <Archive {...props} />
        </Suspense>
      </div>
    </main>
  );
}
