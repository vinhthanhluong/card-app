"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    __cardScriptsLoaded?: boolean;
  }
}

function loadScript(src: string, ordered: boolean) {
  return new Promise<void>((resolve) => {
    const el = document.createElement("script");
    el.src = src;
    // async=false: trình duyệt chạy theo đúng thứ tự chèn (giữa TẤT CẢ script async=false) →
    // luồng song song phải dùng async=true để không bị xếp hàng sau jQuery/GSAP
    el.async = !ordered;
    el.onload = () => resolve();
    el.onerror = () => {
      console.error(`[card] Không tải được script: ${src}`);
      resolve();
    };
    document.body.appendChild(el);
  });
}

/**
 * `parallel`: một nhóm script khác, cũng nạp lần lượt nhưng chạy song song với nhóm chính
 * (dùng cho nhạc: không cần chờ jQuery/GSAP...).
 *
 * Nạp các script jQuery/GSAP/slick... của theme cũ (chạy đúng thứ tự như footer-card-cp.php),
 * SAU khi React đã render xong markup của card.
 * Chỉ nạp 1 lần / trang: các script khai báo biến global (let/const) nên không được chạy lại.
 */
export default function LegacyScripts({ scripts, parallel = [] }: { scripts: string[]; parallel?: string[] }) {
  useEffect(() => {
    if (window.__cardScriptsLoaded) return;
    window.__cardScriptsLoaded = true;

    // Nhóm chính: chèn hết một lượt với async=false → trình duyệt TẢI SONG SONG
    // nhưng vẫn CHẠY đúng thứ tự chèn (trước đây chờ từng file tải xong mới chèn file sau).
    scripts.forEach((src) => void loadScript(src, true));

    // Nhóm phụ (nhạc): file sau phụ thuộc file trước, chạy song song với nhóm chính.
    void (async () => {
      for (const src of parallel) await loadScript(src, false);
    })();
  }, [scripts, parallel]);

  return null;
}
