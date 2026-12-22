import type { Metadata } from "next";
import { Suspense } from "react";
import { getCoupleCards, getCoupleThemes, wpEditUrl, wpNewUrl } from "@/lib/wp";
import ArchiveList, { type Row } from "@/components/archive/ArchiveList";
import { body, display } from "@/components/love/fonts";
import "@/styles/archive/styles.scss";

/** /couple-card — danh sách tất cả thiệp để quản lý (có thể khóa bằng mật khẩu, xem src/proxy.ts) */

export const metadata: Metadata = {
  title: "Quản lý thiệp couple",
  robots: { index: false, follow: false },
};

/** "2025-11-08T09:00:25" (giờ site WP) → "08/11/2025" */
const vnDate = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
};

async function Archive() {
  const [cards, themes] = await Promise.all([getCoupleCards(), getCoupleThemes()]);
  const rows: Row[] = cards.map((c) => ({
    ...c,
    dateText: vnDate(c.date),
    modifiedText: vnDate(c.modified),
    editUrl: wpEditUrl(c.id),
  }));

  return (
    <>
      <div className="head">
        <h1 className="ttl">Thiệp couple</h1>
        <p className="count">
          <strong>{cards.length}</strong> thiệp đã đăng
        </p>
        <a className="btn" href={wpNewUrl()} target="_blank" rel="noopener">
          Tạo thiệp mới trong WP
        </a>
      </div>
      <ArchiveList rows={rows} themes={themes} />
    </>
  );
}

export default function Page() {
  return (
    <main className={`archive ${display.variable} ${body.variable}`}>
      <div className="wrap">
        <Suspense fallback={<p className="loading">Đang tải danh sách thiệp…</p>}>
          <Archive />
        </Suspense>
      </div>
    </main>
  );
}
