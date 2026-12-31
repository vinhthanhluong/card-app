import { Be_Vietnam_Pro, Caveat, Dancing_Script, Lora, Playfair_Display } from "next/font/google";

/**
 * Font theme 4 (theo thiết kế Figma "Mùa sóng").
 * preload: false — mọi theme chung route /love/[slug]: preload thì theme khác cũng tải font này vô ích.
 * Caveat không có bộ chữ tiếng Việt: chỉ dùng cho chú thích ảnh bằng chữ/số không dấu ("Km 01", "18:06").
 */
export const sans = Be_Vietnam_Pro({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600", "700", "800"], variable: "--t4-sans", preload: false });
export const display = Playfair_Display({ subsets: ["vietnamese", "latin"], weight: "500", variable: "--t4-display", preload: false });
export const serif = Lora({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600"], variable: "--t4-serif", preload: false });
export const script = Dancing_Script({ subsets: ["vietnamese", "latin"], weight: "700", variable: "--t4-script", preload: false });
export const hand = Caveat({ subsets: ["latin"], weight: "700", variable: "--t4-hand", preload: false });

export const fontVars = [sans, display, serif, script, hand].map((f) => f.variable).join(" ");
