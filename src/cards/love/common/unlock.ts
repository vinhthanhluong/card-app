/**
 * Tín hiệu "thiệp đã mở khóa" giữa màn OTP và các phần khác (vd nhạc chỉ bật sau khi nhập đúng mã,
 * LockGate dựng trang chính ngay khi nhập đúng).
 * Dùng sự kiện trên document để các component độc lập không phải chung một context.
 */
const EVENT = "card:unlocked";
let unlocked = false;

/** OTP gọi khi hiện ra (chuyển trang trong app vẫn giữ module này) */
export function resetUnlocked() {
  unlocked = false;
}

/** OTP gọi khi nhập đúng mã */
export function markUnlocked() {
  unlocked = true;
  document.dispatchEvent(new Event(EVENT));
}

/**
 * Đăng ký nghe; trả về hàm huỷ.
 * Đăng ký sau khi đã mở khóa (component dựng muộn) thì vẫn được gọi ngay sau đó.
 */
export function onUnlocked(cb: () => void) {
  if (unlocked) {
    let live = true;
    queueMicrotask(() => live && cb());
    return () => {
      live = false;
    };
  }
  document.addEventListener(EVENT, cb);
  return () => document.removeEventListener(EVENT, cb);
}
