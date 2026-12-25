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
  // Album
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

export type LoveCard = CardBase<"love", LoveAcf> & {
  zodiac_labels: { male: string; female: string };
};
