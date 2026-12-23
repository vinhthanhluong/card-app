import { cacheLife, cacheTag } from "next/cache";

/**
 * Lấy dữ liệu couple_card từ WordPress (headless).
 * Endpoint được khai báo trong theme: includes/headless_api.php
 */
const WP_API_URL = (process.env.WP_API_URL || "https://thuthaotieulong.site").replace(/\/$/, "");

export * from "./acf";
import { THEME_ALBUM_LAYOUT, type CardSummary, type CardTheme, type CoupleCard } from "./acf";

/* ============================== Fetchers ============================== */
export async function getCoupleCard(slug: string): Promise<CoupleCard | null> {
  "use cache";
  cacheLife("minutes"); // sửa trong WP admin → khoảng 1 phút sau sẽ cập nhật
  cacheTag("couple_card", `couple_card:${slug}`);

  const res = await fetch(`${WP_API_URL}/wp-json/card/v1/couple/${encodeURIComponent(slug)}`);
  if (res.status === 404) {
    const err = (await res.json().catch(() => ({}))) as { code?: string };
    if (err.code === "rest_no_route") {
      throw new Error("WP chưa có endpoint card/v1 — hãy upload theme-card/includes/headless_api.php và functions.php lên server.");
    }
    return null;
  }
  if (!res.ok) throw new Error(`WP API lỗi ${res.status} khi lấy couple_card "${slug}"`);

  const data = (await res.json()) as CoupleCard;
  // get_fields() trả {} khi không có field
  data.acf = data.acf && !Array.isArray(data.acf) ? data.acf : {};
  const cate = data.terms?.cate ?? "";
  data.terms = { cate, ...(THEME_ALBUM_LAYOUT[cate] ?? { background_album: "", album: "" }) };
  return data;
}

/** Dùng cho link QR /c/<id> */
export async function getCoupleCardSlugById(id: string): Promise<string | null> {
  "use cache";
  cacheLife("hours");

  const res = await fetch(`${WP_API_URL}/wp-json/card/v1/couple-id/${encodeURIComponent(id)}`);
  if (!res.ok) return null;
  const data = (await res.json()) as { slug?: string };
  return data.slug || null;
}

/* ============================== Archive ============================== */
type WpPost = {
  id: number;
  slug: string;
  title: { rendered: string };
  date: string;
  modified: string;
  _embedded?: { "wp:term"?: { taxonomy: string; slug: string }[][] };
};

/** Giải mã entity HTML mà WP trả trong title.rendered (&#8211; &amp; ...) */
function decodeEntities(text: string): string {
  const named: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0" };
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, code: string) => {
    if (code[0] === "#") {
      const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return named[code.toLowerCase()] ?? m;
  });
}

/** Tất cả couple_card đã đăng (REST chuẩn của WP, lấy hết các trang 100 bài) */
export async function getCoupleCards(): Promise<CardSummary[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("couple_card");

  const fields = "id,slug,title,date,modified,_links,_embedded";
  const cards: CardSummary[] = [];
  for (let page = 1, pages = 1; page <= pages; page++) {
    const res = await fetch(
      `${WP_API_URL}/wp-json/wp/v2/couple_card?per_page=100&page=${page}&orderby=date&order=desc&_embed=wp:term&_fields=${fields}`,
    );
    if (!res.ok) throw new Error(`WP API lỗi ${res.status} khi lấy danh sách couple_card`);
    pages = Number(res.headers.get("x-wp-totalpages")) || 1;

    for (const p of (await res.json()) as WpPost[]) {
      const terms = (p._embedded?.["wp:term"] ?? []).flat();
      cards.push({
        id: p.id,
        slug: p.slug,
        title: decodeEntities(p.title.rendered) || p.slug,
        date: p.date,
        modified: p.modified,
        theme: terms.find((t) => t.taxonomy === "couple_cate")?.slug ?? "",
      });
    }
  }
  return cards;
}

/** Danh sách theme (taxonomy couple_cate), kể cả theme chưa có bài */
export async function getCoupleThemes(): Promise<CardTheme[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("couple_cate");

  const res = await fetch(`${WP_API_URL}/wp-json/wp/v2/couple_cate?per_page=100&hide_empty=false&_fields=slug,name`);
  if (!res.ok) return [];
  const terms = (await res.json()) as CardTheme[];
  return terms.map((t) => ({ slug: t.slug, name: decodeEntities(t.name) })).sort((a, b) => a.slug.localeCompare(b.slug));
}

/** URL wp-admin để sửa bài */
export const wpEditUrl = (id: number) => `${WP_API_URL}/wp-admin/post.php?post=${id}&action=edit`;
export const wpNewUrl = () => `${WP_API_URL}/wp-admin/post-new.php?post_type=couple_card`;
