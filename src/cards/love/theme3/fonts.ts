import { Be_Vietnam_Pro, Cormorant } from "next/font/google";

/**
 * Font theme 3 (đều có bộ chữ tiếng Việt).
 * preload: false — cả 3 theme chung route /love/[slug], preload thì theme 1/2 cũng tải font này vô ích;
 * không preload thì trình duyệt chỉ tải khi chữ theme 3 thật sự hiện ra.
 */
export const display = Cormorant({ subsets: ["vietnamese", "latin"], style: ["normal", "italic"], variable: "--f-display", preload: false });
export const body = Be_Vietnam_Pro({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600"], variable: "--f-body", preload: false });
