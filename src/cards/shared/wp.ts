import { cacheLife } from "next/cache";
import type { CardSummary, CardTheme } from "./acf";

/**
 * Gọi WordPress (headless) — phần dùng chung cho mọi loại thiệp.
 * Endpoint khai báo trong theme WP: includes/headless_api.php
 */
export const WP_API_URL = (process.env.WP_API_URL || "https://thuthaotieulong.site").replace(/\/$/, "");

/** Origin của WP (preconnect ảnh) */
export const WP_ORIGIN = (() => {
  try {
    return new URL(WP_API_URL).origin;
  } catch {
    return "";
  }
})();

/** Giải mã entity HTML mà WP trả trong title.rendered (&#8211; &amp; ...) */
export function decodeEntities(text: string): string {
  const named: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0" };
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, code: string) => {
    if (code[0] === "#") {
      const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return named[code.toLowerCase()] ?? m;
  });
}

/**
 * 1 thiệp theo slug: GET /wp-json/card/v1/<type>/<slug>.
 * `legacyPath`: endpoint cũ, chỉ dùng khi WP chưa được upload bản mới (rest_no_route) — xoá khi WP đã cập nhật.
 */
export async function fetchCard<T>(type: string, slug: string, legacyPath?: string): Promise<T | null> {
  const get = (path: string) => fetch(`${WP_API_URL}/wp-json/card/v1/${path}/${encodeURIComponent(slug)}`);
  let res = await get(type);
  if (res.status === 404 && legacyPath) {
    const err = (await res.clone().json().catch(() => ({}))) as { code?: string };
    if (err.code === "rest_no_route") res = await get(legacyPath);
  }
  if (res.status === 404) {
    const err = (await res.json().catch(() => ({}))) as { code?: string };
    if (err.code === "rest_no_route") {
      throw new Error("WP chưa có endpoint card/v1 — hãy upload theme-card/includes/headless_api.php và functions.php lên server.");
    }
    return null;
  }
  if (!res.ok) throw new Error(`WP API lỗi ${res.status} khi lấy thiệp ${type} "${slug}"`);

  const data = (await res.json()) as T & { acf?: unknown };
  // get_fields() trả [] / {} khi không có field
  data.acf = data.acf && !Array.isArray(data.acf) ? data.acf : {};
  return data;
}

/** Link QR /c/<id> → loại thiệp + slug */
export async function getCardRefById(id: string): Promise<{ type: string; slug: string } | null> {
  "use cache";
  cacheLife("hours");

  for (const path of ["id", "couple-id"]) {
    const res = await fetch(`${WP_API_URL}/wp-json/card/v1/${path}/${encodeURIComponent(id)}`);
    if (res.ok) {
      const data = (await res.json()) as { type?: string; slug?: string };
      // endpoint cũ (couple-id) không trả type → là thiệp love
      return data.slug ? { type: data.type === "couple_card" || !data.type ? "love" : data.type, slug: data.slug } : null;
    }
    const err = (await res.json().catch(() => ({}))) as { code?: string };
    if (err.code !== "rest_no_route") return null;
  }
  return null;
}

type WpPost = {
  id: number;
  slug: string;
  title: { rendered: string };
  date: string;
  modified: string;
  _embedded?: { "wp:term"?: { taxonomy: string; slug: string }[][] };
};

/** Tất cả bài đã đăng của 1 post type (REST chuẩn của WP, lấy hết các trang 100 bài) */
export async function fetchCardList(postType: string, themeTaxonomy: string): Promise<CardSummary[] | null> {
  const fields = "id,slug,title,date,modified,_links,_embedded";
  const cards: CardSummary[] = [];
  for (let page = 1, pages = 1; page <= pages; page++) {
    const res = await fetch(
      `${WP_API_URL}/wp-json/wp/v2/${postType}?per_page=100&page=${page}&orderby=date&order=desc&_embed=wp:term&_fields=${fields}`,
    );
    if (res.status === 404 && page === 1) return null; // post type chưa có trên WP
    if (!res.ok) throw new Error(`WP API lỗi ${res.status} khi lấy danh sách ${postType}`);
    pages = Number(res.headers.get("x-wp-totalpages")) || 1;

    for (const p of (await res.json()) as WpPost[]) {
      const terms = (p._embedded?.["wp:term"] ?? []).flat();
      cards.push({
        id: p.id,
        slug: p.slug,
        title: decodeEntities(p.title.rendered) || p.slug,
        date: p.date,
        modified: p.modified,
        theme: terms.find((t) => t.taxonomy === themeTaxonomy)?.slug ?? "",
      });
    }
  }
  return cards;
}

/** Các term theme (taxonomy <type>_theme), kể cả theme chưa có bài; null nếu taxonomy chưa có */
export async function fetchThemes(taxonomy: string): Promise<CardTheme[] | null> {
  const res = await fetch(`${WP_API_URL}/wp-json/wp/v2/${taxonomy}?per_page=100&hide_empty=false&_fields=slug,name`);
  if (res.status === 404) return null;
  if (!res.ok) return [];
  const terms = (await res.json()) as CardTheme[];
  return terms.map((t) => ({ slug: t.slug, name: decodeEntities(t.name) })).sort((a, b) => a.slug.localeCompare(b.slug));
}

/** URL wp-admin */
export const wpEditUrl = (id: number) => `${WP_API_URL}/wp-admin/post.php?post=${id}&action=edit`;
export const wpNewUrl = (postType: string) => `${WP_API_URL}/wp-admin/post-new.php?post_type=${postType}`;

