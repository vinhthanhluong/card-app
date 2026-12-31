/**
 * Dữ liệu theme 4 ("Mùa sóng").
 *
 * GIAI ĐOẠN FRONTEND: chưa đọc WP — toàn bộ nội dung + ảnh lấy đúng theo thiết kế Figma (DEMO bên dưới,
 * ảnh mẫu ở public/cards/love/theme4/demo). Khi layout được duyệt mới làm backend: chỉ cần thay
 * getTheme4Data() bằng hàm đọc ACF trả về cùng kiểu Theme4Data, các màn hình giữ nguyên.
 */

export type Photo = { src: string; alt: string } | null;
export type Milestone = { date: string; title: string; photo: Photo };
export type Letter = { date: string; to: string; from: string; body: string; photo: Photo };
export type Track = { title: string; sub: string; duration: string; index: number; total: number };

export type Theme4Data = {
  /** nữ / nam (thiết kế: "An & Khôi") */
  her: string;
  him: string;
  /** ngày yêu: ISO (đếm ngày ở trình duyệt) + từng phần đã định dạng */
  since: { iso: string; d: string; m: string; y: string } | null;
  /** 6 ảnh chính, dùng ở trang chính / bìa / dấu mốc / thư / nhạc (thiết kế: Ảnh 1 → Ảnh 6) */
  photos: Photo[];
  /** 16 khung ảnh album, theo thứ tự từ trên xuống */
  album: Photo[];
  milestones: Milestone[];
  letter: Letter | null;
  reply: Letter | null;
  /** nơi của chuyến đi (đầu album) + chữ trên con tem */
  place: string;
  stamp: string;
  /** ghi chú trên bưu thiếp trong album (HTML) */
  postcard: string;
  /** link nhạc (SoundCloud); trống = màn nhạc chỉ hiện giao diện theo `track` */
  music: string;
  track: Track;
};

/** Album có 16 khung ảnh */
export const ALBUM_SIZE = 16;

const DIR = "/cards/love/theme4/demo";
const img = (name: string, alt: string): Photo => ({ src: `${DIR}/${name}.jpg`, alt });

const A1 = img("anh-1", "An và Khôi bên bờ biển lúc hoàng hôn");
const A2 = img("anh-2", "Chạy theo con sóng");
const A3 = img("anh-3", "Cứ nắm tay nhau");
const A4 = img("anh-4", "Màu của tháng Sáu");
const A5 = img("anh-5", "Cà phê cuối chiều");
const A6 = img("anh-6", "Đường về nhà");

const DEMO: Theme4Data = {
  her: "An",
  him: "Khôi",
  since: { iso: "2023-06-17T00:00:00+07:00", d: "17", m: "06", y: "2023" },
  photos: [A1, A2, A3, A4, A5, A6],
  album: [
    A1,
    A2,
    img("album-03", "Cung đường ven biển"),
    img("album-04", "Thuyền thúng xanh"),
    img("album-05", "Gió trên đồi cát"),
    img("album-06", "Biển và hai đứa"),
    img("album-07", "Dấu chân trên cát"),
    A3,
    img("album-09", "Quà từ biển"),
    img("album-10", "Hai ly cà phê"),
    A5,
    img("album-12", "Phía bên kia ban công"),
    A4,
    img("album-14", "Chung một khung hình"),
    img("album-15", "Khi mặt trời lặn"),
    A6,
  ],
  milestones: [
    { date: "17.06.2023", title: "Lần đầu đi ngắm biển", photo: A3 },
    { date: "17.06.2024", title: "Một năm, hai chiếc vé tàu", photo: A5 },
    // 2 mốc thêm (thiết kế có 3) để xem danh sách cuộn khi nhiều hơn 3 mốc
    { date: "24.12.2024", title: "Giáng sinh đầu tiên xa nhà", photo: img("album-10", "Hai ly cà phê") },
    { date: "14.02.2025", title: "Chuyến tàu đêm ra biển", photo: img("album-14", "Chung một khung hình") },
    { date: "17.06.2026", title: "Lại về con đường cũ", photo: A6 },
  ],
  letter: {
    date: "17.06.2026",
    to: "An",
    from: "Khôi",
    body: "<p>Anh giữ lại tấm hình bị nhòe hôm ấy.<br>Vì mỗi lần nhìn, anh lại nghe tiếng em<br>cười khi sóng đánh ướt cả hai đứa.</p><p>Hè tới mình lại ra biển nhé. Anh sẽ<br>mang máy ảnh, còn em chọn đường đi.</p>",
    photo: A1,
  },
  reply: {
    date: "18.06.2026",
    to: "Khôi",
    from: "An",
    body: "<p>Em chọn con đường qua đồi cát.<br>Nhớ dừng ở quán nước có cái võng<br>xanh, chỗ anh ngủ quên cả buổi trưa.</p><p>Lần này để em chụp anh. Em muốn có<br>một tấm hình anh đang cười thật to.</p>",
    photo: A2,
  },
  place: "Ninh Thuận",
  stamp: "JUN 26",
  postcard: "Hè sau, mình lại đi<br>chuyến tàu sớm nhất<br>ra biển nhé.",
  music: "",
  track: { title: "Ngày đầy gió", sub: "Nhạc phim Mùa sóng", duration: "0:36", index: 1, total: 3 },
};

export function getTheme4Data(): Theme4Data {
  return DEMO;
}
