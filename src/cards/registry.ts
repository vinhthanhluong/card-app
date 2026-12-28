/**
 * Các loại thiệp. Mỗi loại là 1 thư mục riêng src/cards/<type> (dữ liệu, theme, style),
 * KHÔNG import code của nhau — phần dùng được cho mọi loại nằm trong src/cards/shared
 * (fetch WP, ACF, trang quản lý, OTP-gate LockGate, nhạc SoundCloud, Marquee...).
 *
 * Bên WP: post type <type> + taxonomy <type>_theme (card_types() trong includes/create_posttype.php).
 * Đường dẫn thiệp: /<type>/<slug> (vd /love/long1).
 *
 * Thêm loại mới (vd school):
 *   1. WP: bỏ comment dòng 'school' trong card_types(), tạo field group ACF có Location "Post Type is school",
 *      thêm term theme1... trong School Card → Theme
 *   2. Next: tạo src/cards/school theo khuôn src/cards/love: api.ts (đổi POST_TYPE), types.ts (field ACF),
 *      themes.tsx, theme1/ (index.tsx + styles.scss)
 *   3. Route: chép src/app/love → src/app/school (đổi import love → school)
 *   4. Thêm 'school' vào CARD_TYPES dưới đây và vào matcher trong src/proxy.ts
 *   CSS: npm run css:card tự build src/cards/school/<theme>/styles.scss → public/cards/school/css/<theme>.css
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
