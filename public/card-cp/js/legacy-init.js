/**
 * Next.js nạp các script cũ SAU khi trang đã load xong,
 * nên các sự kiện "load"/"DOMContentLoaded" đã qua.
 * onWindowLoad(fn): chạy fn ngay nếu trang đã load, ngược lại chờ sự kiện load.
 */
window.onWindowLoad = function (fn) {
  if (document.readyState === "complete") {
    setTimeout(fn, 0);
  } else {
    window.addEventListener("load", fn);
  }
};

/*
 * infiniteslidev2 chỉ chạy slider khi window.loaded = true (đặt trong sự kiện load),
 * mà sự kiện load đã qua trước khi thư viện được nạp → slider không bao giờ khởi động.
 */
if (document.readyState === "complete") {
  window.loaded = true;
} else {
  window.addEventListener("load", function () {
    window.loaded = true;
  });
}
