/**
 * Tín hiệu "thiệp đã mở khóa" giữa màn OTP và các phần khác (vd nhạc chỉ bật sau khi nhập đúng mã).
 * Dùng sự kiện trên document để 2 component độc lập không phải chung một context.
 */
const EVENT = "card:unlocked";

/** OTP gọi khi nhập đúng mã */
export function markUnlocked() {
  document.dispatchEvent(new Event(EVENT));
}

/** Đăng ký nghe; trả về hàm huỷ */
export function onUnlocked(cb: () => void) {
  document.addEventListener(EVENT, cb);
  return () => document.removeEventListener(EVENT, cb);
}
