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

/*
 * "Vừa chạm số cuối và mã đúng" — phát đồng bộ ngay trong lần chạm (trước markUnlocked ~300ms).
 * iPhone chỉ cho phát âm thanh trong chính lần chạm: nhạc dùng tín hiệu này để mồi (phát rồi dừng ngay),
 * sau đó mới được phát tự động (vd 3 giây sau khi mở khóa).
 */
const TAP = "card:unlock-tap";

/** OTP gọi đồng bộ trong handler chạm/phím khi số vừa nhập khớp mã */
export function markUnlockTap() {
  document.dispatchEvent(new Event(TAP));
}

/** Đăng ký nghe (listener chạy trong lần chạm); trả về hàm huỷ */
export function onUnlockTap(cb: () => void) {
  document.addEventListener(TAP, cb);
  return () => document.removeEventListener(TAP, cb);
}
