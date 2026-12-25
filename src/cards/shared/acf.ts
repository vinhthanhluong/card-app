/**
 * Kiểu dữ liệu + hàm tiện ích ACF dùng chung cho MỌI loại thiệp (love, school, baby...).
 * Không fetch → dùng được cả trong Client Components.
 */

/** Ảnh ACF (return format: array). ACF trả `false` khi trống. */
export type WpImage = { url: string; alt?: string; width?: number; height?: number } | false | null | undefined;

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

/** "dd/mm/yyyy" (field ngày của ACF) → Date theo giờ local, null nếu sai định dạng */
export function parseVnDate(value?: string): Date | null {
  const m = value?.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const date = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Dữ liệu chung mà mọi thiệp đều có (theo includes/headless_api.php) */
export type CardBase<Type extends string, Acf> = {
  id: number;
  type: Type;
  slug: string;
  title: string;
  link: string;
  site_icon: string;
  /** slug term của taxonomy <type>_theme, "" nếu chưa gán */
  theme: string;
  acf: Acf;
};

/** Một dòng trong trang quản lý danh sách thiệp */
export type CardSummary = {
  id: number;
  slug: string;
  title: string;
  date: string;
  modified: string;
  theme: string;
};

export type CardTheme = { slug: string; name: string };
