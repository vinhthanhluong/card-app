import { cacheLife, cacheTag } from "next/cache";
import type { CardSummary, CardTheme } from "@/cards/shared/acf";
import { fetchCard, fetchCardList, fetchThemes } from "@/cards/shared/wp";
import type { LoveCard } from "./types";

/** Dữ liệu thiệp love từ WP: post type `love`, taxonomy theme `love_theme` */
export const POST_TYPE = "love";
export const THEME_TAXONOMY = "love_theme";

/* Tên cũ trước khi đổi (couple_card / couple_cate) — chỉ để chạy được khi WP chưa upload bản mới. Xoá khi WP đã cập nhật. */
const LEGACY = { endpoint: "couple", postType: "couple_card", taxonomy: "couple_cate" };

export async function getLoveCard(slug: string): Promise<LoveCard | null> {
  "use cache";
  cacheLife("minutes"); // sửa trong WP admin → khoảng 1 phút sau sẽ cập nhật
  cacheTag("love", `love:${slug}`);

  const data = await fetchCard<LoveCard & { terms?: { cate?: string } }>(POST_TYPE, slug, LEGACY.endpoint);
  if (!data) return null;
  return {
    ...data,
    type: "love",
    theme: data.theme ?? data.terms?.cate ?? "",
    zodiac_labels: data.zodiac_labels ?? { male: "", female: "" },
  };
}

/** Tất cả thiệp love đã đăng (trang quản lý /love) */
export async function getLoveCards(): Promise<CardSummary[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("love");

  return (
    (await fetchCardList(POST_TYPE, THEME_TAXONOMY)) ?? (await fetchCardList(LEGACY.postType, LEGACY.taxonomy)) ?? []
  );
}

/** Danh sách theme love (kể cả theme chưa có bài) */
export async function getLoveThemes(): Promise<CardTheme[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("love_theme");

  // love_theme rỗng = WP chưa chạy migration (term còn ở couple_cate) → lấy tên cũ
  const themes = await fetchThemes(THEME_TAXONOMY);
  if (themes?.length) return themes;
  return (await fetchThemes(LEGACY.taxonomy)) ?? themes ?? [];
}
