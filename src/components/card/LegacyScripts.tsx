"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    __cardScriptsLoaded?: boolean;
  }
}

function loadScript(src: string) {
  return new Promise<void>((resolve) => {
    const el = document.createElement("script");
    el.src = src;
    el.async = false;
    el.onload = () => resolve();
    el.onerror = () => {
      console.error(`[card] Không tải được script: ${src}`);
      resolve();
    };
    document.body.appendChild(el);
  });
}

/**
 * Nạp lần lượt (đúng thứ tự như footer-card-cp.php) các script jQuery/GSAP/slick... của theme cũ,
 * SAU khi React đã render xong markup của card.
 * Chỉ nạp 1 lần / trang: các script khai báo biến global (let/const) nên không được chạy lại.
 */
export default function LegacyScripts({ scripts }: { scripts: string[] }) {
  useEffect(() => {
    if (window.__cardScriptsLoaded) return;
    window.__cardScriptsLoaded = true;

    (async () => {
      for (const src of scripts) {
        await loadScript(src);
      }
    })();
  }, [scripts]);

  return null;
}
