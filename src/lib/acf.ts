/**
 * Kiểu dữ liệu + hàm tiện ích ACF thuần (không fetch) — dùng được cả trong Client Components.
 */

/* ============================== Types ============================== */
/** Ảnh ACF (return format: array). ACF trả `false` khi trống. */
export type WpImage = { url: string; alt?: string; width?: number; height?: number } | false | null | undefined;

export type Person = {
  name?: string;
  age?: string | number;
  zodiac?: string;
  avatar?: WpImage;
};

export type TimelineRow = {
  year?: string;
  tit?: string;
  text?: string;
  layout_style?: string | number;
  image?: string[] | false;
};

export type CardAcf = {
  is_memory?: boolean;
  gallery_images?: WpImage[] | false;
  male?: Person;
  female?: Person;
  "date-love"?: string;
  id_music?: string;
  otp_number?: string | number;
  // Album nền
  alb_bg_loop?: WpImage[] | false;
  alb_bg_year?: string;
  // Album theme1 / theme2
  alb1_loop?: WpImage[] | false;
  alb2_loop?: WpImage[] | false;
  alb3_loop?: WpImage[] | false;
  alb4_loop?: TimelineRow[] | false;
  gallery_img_alb2?: WpImage[] | false;
  // Memory
  memory_rt?: { title?: string; desc?: string }[] | false;
  memory_r?: { number1?: string; number2?: string; number3?: string; number4?: string };
  // Message
  mess_thumb?: WpImage;
  mess_loop?: WpImage[] | false;
  mess_img1?: WpImage;
  mess_img2?: WpImage;
  mess_img3?: WpImage;
  mess_img_end?: WpImage;
  mess_date1?: string;
  mess_date2?: string;
  mess_ttl1?: string;
  mess_desc1?: string;
  mess_desc2?: string;
};

export type CoupleCard = {
  id: number;
  slug: string;
  title: string;
  link: string;
  site_icon: string;
  terms: {
    cate: string;
    background_album: string; // "bg_alb1" | "bg_alb2" | "" — cố định theo theme
    album: string; // "album2" | "album4" | "" — cố định theo theme
  };
  zodiac_labels: { male: string; female: string };
  acf: CardAcf;
};

/**
 * Background album + album cố định theo theme (WP không còn taxonomy để chọn).
 * Theme không có trong bảng (theme3) không có background album / album.
 */
export const THEME_ALBUM_LAYOUT: Record<string, Omit<CoupleCard["terms"], "cate">> = {
  theme1: { background_album: "bg_alb2", album: "album2" },
  theme2: { background_album: "bg_alb1", album: "album4" },
};

/* ============================== Helpers ============================== */
/** Tương đương `esc_url($image['url'])` — trả "" nếu ảnh trống */
export function imgUrl(image: WpImage): string {
  return image && typeof image === "object" ? image.url || "" : "";
}

export function imgAlt(image: WpImage): string {
  return image && typeof image === "object" ? image.alt || "" : "";
}

/** ACF trả `false` cho mảng rỗng → luôn trả về mảng */
export function list<T>(value: T[] | false | null | undefined): T[] {
  return Array.isArray(value) ? value : [];
}

/** "dd/mm/yyyy" (ACF date-love) → Date theo giờ local, null nếu sai định dạng */
export function parseVnDate(value?: string): Date | null {
  const m = value?.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const date = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Một dòng trong trang archive /couple-card */
export type CardSummary = {
  id: number;
  slug: string;
  title: string;
  date: string;
  modified: string;
  theme: string; // slug couple_cate, "" nếu chưa gán
};

export type CardTheme = { slug: string; name: string };
