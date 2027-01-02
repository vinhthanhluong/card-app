/**
 * Dữ liệu theme 4 ("Mùa sóng"): đọc ACF của thiệp → Theme4Data cho các màn hình.
 *
 * Field group "Love Theme4 – Mùa sóng" khai báo ở WP: theme-card/includes/acf_love_theme4.php (đổi tên field
 * thì sửa cả hai bên). Chỉ dùng chung 3 field của nhóm "Love Card": love_date (Date Picker, d/m/Y),
 * id_music (link SoundCloud), otp_number. Còn lại (kể cả tên hai người) là field riêng love_theme4_...
 */

import { imgAlt, list, parseVnDate, type WpImage } from "@/cards/shared/acf";
import type { LoveAcf, LoveCard } from "../types";

export type Photo = { src: string; alt: string } | null;
export type Milestone = { date: string; title: string; photo: Photo };
export type Letter = { date: string; to: string; from: string; body: string; photo: Photo };
export type Track = { title: string; sub: string };

export type Theme4Data = {
  /** nữ / nam (thiết kế: "An & Khôi") */
  her: string;
  him: string;
  /** ngày yêu: ISO (đếm ngày ở trình duyệt) + từng phần đã định dạng */
  since: { iso: string; d: string; m: string; y: string } | null;
  /** 6 ảnh chính, dùng ở trang chính / bìa / dấu mốc / thư / nhạc (thiết kế: Ảnh 1 → Ảnh 6) */
  photos: Photo[];
  /** 16 khung ảnh album, theo thứ tự từ trên xuống (thiếu thì lấy ảnh chính bù) */
  album: Photo[];
  milestones: Milestone[];
  letter: Letter | null;
  reply: Letter | null;
  /** nơi của chuyến đi (đầu album) + chữ trên con tem — trống thì màn album tự lấy theo ngày yêu */
  place: string;
  stamp: string;
  /** ghi chú trên bưu thiếp trong album (HTML, xuống dòng = <br>) */
  postcard: string;
  /** link nhạc (SoundCloud); trống = màn nhạc chỉ hiện giao diện */
  music: string;
  /** tên bài trống = lấy tên bài trên SoundCloud */
  track: Track;
};

/** Album có 16 khung ảnh */
export const ALBUM_SIZE = 16;

/* ---------- ACF của theme 4 (xem acf_love_theme4.php) ---------- */

type LetterAcf = { date?: string; body?: string; photo?: WpImage };

type Theme4Acf = Pick<LoveAcf, "love_date" | "id_music" | "otp_number"> & {
  love_theme4_her?: string;
  love_theme4_him?: string;
  love_theme4_photos?: WpImage[] | false;
  love_theme4_track?: { title?: string; sub?: string } | null;
  love_theme4_milestones?: { date?: string; title?: string; photo?: WpImage }[] | false;
  love_theme4_album?: WpImage[] | false;
  love_theme4_place?: string;
  love_theme4_stamp?: string;
  love_theme4_postcard?: string;
  love_theme4_letter?: (LetterAcf & { author?: "male" | "female" }) | null;
  love_theme4_reply?: (LetterAcf & { enable?: boolean }) | null;
};

/** Ảnh ACF (mảng) → Photo. Dùng bản `large` (~1024px) nếu WP có, đủ nét trên điện thoại mà nhẹ hơn ảnh gốc */
function toPhoto(image: WpImage, alt: string): Photo {
  if (!image || typeof image !== "object") return null;
  const sizes = (image as { sizes?: Record<string, unknown> }).sizes;
  const large = typeof sizes?.large === "string" ? sizes.large : "";
  const src = large || image.url;
  return src ? { src, alt: imgAlt(image) || alt } : null;
}

const text = (value?: string | null) => (typeof value === "string" ? value.trim() : "");

const pad = (n: number) => String(n).padStart(2, "0");

/** love_date "d/m/Y" (vd 20/10/2010) → ISO giờ VN (đếm ngày ở trình duyệt) + ngày / tháng / năm hiển thị; sai định dạng → null */
function toSince(value?: string): Theme4Data["since"] {
  const date = parseVnDate(value);
  if (!date) return null;
  const d = pad(date.getDate());
  const m = pad(date.getMonth() + 1);
  const y = String(date.getFullYear());
  return { iso: `${y}-${m}-${d}T00:00:00+07:00`, d, m, y };
}

/** Thư / hồi âm: không có nội dung thì coi như không có thư */
function toLetter(acf: LetterAcf | null | undefined, to: string, from: string): Letter | null {
  const body = text(acf?.body);
  if (!acf || !body) return null;
  return { date: text(acf.date), to, from, body, photo: toPhoto(acf.photo, `Ảnh ${from} gửi ${to}`) };
}

export function getTheme4Data(card: LoveCard): Theme4Data {
  const acf = card.acf as Theme4Acf;
  const her = text(acf.love_theme4_her) || "Em";
  const him = text(acf.love_theme4_him) || "Anh";
  const couple = `${her} và ${him}`;

  const photos = list(acf.love_theme4_photos).map((p, i) => toPhoto(p, `${couple} — ảnh ${i + 1}`)).filter(Boolean);
  const album = list(acf.love_theme4_album).slice(0, ALBUM_SIZE).map((p, i) => toPhoto(p, `Album ${couple} — ảnh ${i + 1}`));

  const milestones = list(acf.love_theme4_milestones)
    .map((m) => ({ date: text(m.date), title: text(m.title), photo: toPhoto(m.photo, text(m.title) || couple) }))
    .filter((m) => m.title || m.date || m.photo);

  // thư: nam viết cho nữ (mặc định) hoặc ngược lại; hồi âm là người còn lại
  const letterAcf = acf.love_theme4_letter;
  const [writer, reader] = letterAcf?.author === "female" ? [her, him] : [him, her];
  const letter = toLetter(letterAcf, reader, writer);
  const reply = letter && acf.love_theme4_reply?.enable ? toLetter(acf.love_theme4_reply, writer, reader) : null;

  return {
    her,
    him,
    since: toSince(acf.love_date),
    photos,
    album,
    milestones,
    letter,
    reply,
    place: text(acf.love_theme4_place),
    stamp: text(acf.love_theme4_stamp),
    postcard: text(acf.love_theme4_postcard),
    music: text(acf.id_music),
    track: { title: text(acf.love_theme4_track?.title), sub: text(acf.love_theme4_track?.sub) },
  };
}
