/**
 * Các loại thiệp. Mỗi loại là 1 module riêng trong src/cards/<type> (dữ liệu, theme, style, script),
 * KHÔNG dùng chung code với nhau — chỉ dùng chung src/cards/shared.
 *
 * Bên WP: post type <type> + taxonomy <type>_theme (card_types() trong includes/create_posttype.php).
 * Đường dẫn thiệp: /<type>/<slug> (vd /love/long1).
 *
 * Thêm loại mới (vd school):
 *   1. WP: bỏ comment dòng 'school' trong card_types()
 *   2. Tạo src/cards/school (theo khuôn src/cards/love) + route src/app/school/[slug]
 *   3. Thêm 'school' vào CARD_TYPES dưới đây
 */
export const CARD_TYPES = {
  love: { label: "Thiệp love" },
  // school: { label: "Thiệp school" },
  // baby: { label: "Thiệp baby" },
  // personal: { label: "Thiệp personal" },
} as const;

export type CardType = keyof typeof CARD_TYPES;

export const isCardType = (type: string): type is CardType => type in CARD_TYPES;

/** Đường dẫn public của 1 thiệp */
export const cardPath = (type: CardType, slug: string) => `/${type}/${slug}`;
