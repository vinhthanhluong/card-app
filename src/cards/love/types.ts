import type { CardBase, WpImage } from "@/cards/shared/acf";

/** Kiểu dữ liệu ACF của thiệp love (field group "Love Card" trên WP) */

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

export type LoveAcf = {
  love_theme1_is_memory?: boolean;
  /** ảnh trang chính + memory theme 1 (trước dùng chung gallery_images) */
  love_theme1_main?: WpImage[] | false;
  /** ảnh trang chính + đếm ngày theme 2 (trước dùng chung gallery_images) */
  love_theme2_main?: WpImage[] | false;
  love_male?: Person;
  love_female?: Person;
  love_date?: string;
  id_music?: string;
  otp_number?: string | number;
  // Album nền
  /** bìa album theme 1 (trước tên alb_bg_loop) */
  love_theme1_background?: WpImage[] | false;
  alb_bg_year?: string;
  // Album
  alb1_loop?: WpImage[] | false;
  /** album theme 1: 8 ảnh khung (trước tên alb2_loop) */
  love_theme1_img?: WpImage[] | false;
  love_theme3_alb?: WpImage[] | false;
  love_theme2_alb?: TimelineRow[] | false;
  /** album theme 1: dải film chạy ngang (trước tên gallery_img_alb2) */
  love_theme1_slide?: WpImage[] | false;
  // Memory
  /** desc: Text Area (chữ thường, xuống dòng giữ nguyên) */
  love_theme1_memory_timeline?: { title?: string; desc?: string }[] | false;
  love_theme1_memory_info?: { number1?: string; number2?: string; number3?: string; number4?: string };
  // Message
  love_theme_mess_thumb?: WpImage;
  love_theme_mess_loop?: WpImage[] | false;
  love_theme_mess_img1?: WpImage;
  love_theme_mess_img2?: WpImage;
  love_theme_mess_img3?: WpImage;
  love_theme_mess_img_end?: WpImage;
  love_theme_mess_date1?: string;
  love_theme_mess_date2?: string;
  love_theme_mess_ttl1?: string;
  love_theme_mess_desc1?: string;
  love_theme_mess_desc2?: string;
};

export type LoveCard = CardBase<"love", LoveAcf> & {
  zodiac_labels: { male: string; female: string };
};
