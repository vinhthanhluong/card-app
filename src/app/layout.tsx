import type { Metadata } from "next";
import "./globals.scss";

export const metadata: Metadata = {
  title: "Love Card",
  description: "thẻ tình yêu, thẻ cặp đổi, thẻ thông minh tình yêu, thẻ nfc tình yêu",
  keywords: "thẻ tình yêu, thẻ cặp đổi, thẻ thông minh tình yêu, thẻ nfc tình yêu",
  formatDetection: { telephone: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body id="index">{children}</body>
    </html>
  );
}
