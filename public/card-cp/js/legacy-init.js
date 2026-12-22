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
