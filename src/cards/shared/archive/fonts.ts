import { Be_Vietnam_Pro, Cormorant } from "next/font/google";

/** Font trang quản lý danh sách thiệp (riêng, không phụ thuộc font của theme nào) */
export const display = Cormorant({ subsets: ["vietnamese", "latin"], style: ["normal", "italic"], variable: "--f-display" });
export const body = Be_Vietnam_Pro({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600"], variable: "--f-body" });
