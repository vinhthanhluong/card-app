/**
 * Chạy `cb` khi trang đã tải xong và trình duyệt rảnh, để phần chưa cần (trang chính sau OTP, các panel ẩn)
 * không tranh băng thông/CPU với phần đang hiện.
 * `images`: chờ thêm các <img> đang tải dở trên trang (tối đa `timeout` ms) — vd chờ ảnh trang chính rồi mới tải panel.
 * Trả về hàm huỷ.
 */
export function afterPageLoad(cb: () => void, { images = false, timeout = 4000 } = {}): () => void {
  let cancelled = false;
  let timer = 0;
  let idleId = 0;
  const hasIdle = typeof window.requestIdleCallback === "function";

  const run = () => {
    if (cancelled) return;
    cancelled = true;
    cb();
  };
  const idle = () => {
    if (cancelled) return;
    if (hasIdle) idleId = window.requestIdleCallback(run, { timeout: 2000 });
    else timer = window.setTimeout(run, 200); // Safari chưa có requestIdleCallback
  };
  const waitImages = () => {
    if (cancelled) return;
    const pending = images ? Array.from(document.images).filter((img) => !img.complete && img.loading !== "lazy") : [];
    if (!pending.length) return idle();
    let left = pending.length;
    const done = () => {
      if (--left > 0) return;
      clearTimeout(timer);
      idle();
    };
    pending.forEach((img) => {
      img.addEventListener("load", done, { once: true });
      img.addEventListener("error", done, { once: true });
    });
    timer = window.setTimeout(() => {
      left = 0;
      idle();
    }, timeout);
  };

  if (document.readyState === "complete") waitImages();
  else window.addEventListener("load", waitImages, { once: true });

  return () => {
    cancelled = true;
    clearTimeout(timer);
    if (hasIdle && idleId) window.cancelIdleCallback(idleId);
    window.removeEventListener("load", waitImages);
  };
}
