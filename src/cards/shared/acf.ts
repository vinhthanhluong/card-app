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
 * Text Area của ACF → các dòng chữ (không HTML).
 * Chấp nhận cả HTML (dữ liệu cũ từ WYSIWYG, hoặc Text Area đặt "New Lines" = tự thêm <p>/<br>):
 * <br>, </p> thành xuống dòng, bỏ các thẻ khác, giải mã entity.
 */
export function textLines(value?: string | null): string[] {
  if (!value) return [];
  const text = decodeEntities(
    value
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|li|h[1-6])>/gi, "\n")
      .replace(/<[^>]*>/g, ""),
  ).replace(/\r\n?/g, "\n");
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter((line, i, all) => line || (i > 0 && all[i - 1])) // gộp nhiều dòng trống liền nhau
    .join("\n")
    .trim()
    .split("\n");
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
