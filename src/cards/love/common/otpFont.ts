import { Montserrat } from "next/font/google";

/**
 * Font màn OTP, tự host qua next/font: không phải chờ fonts.googleapis.com như link Google Fonts.
 * Chỉ 1 độ đậm (600) + bộ chữ tiếng Việt cho file nhỏ. preload: false — thiệp không khóa không cần font này;
 * chữ hiện ngay bằng font dự phòng rồi đổi sang Montserrat khi tải xong (display swap).
 */
export const otpFont = Montserrat({ subsets: ["vietnamese", "latin"], weight: "600", variable: "--f-otp", preload: false });
