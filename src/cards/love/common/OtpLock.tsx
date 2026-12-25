/* eslint-disable @next/next/no-page-custom-font */
import Otp from "./Otp";

/**
 * Màn khóa OTP kèm css + font, cho theme KHÔNG dùng khung classic (theme 3, theme mới).
 * Theme 1/2 đã có sẵn css OTP trong css theme nên dùng thẳng <Otp>.
 */
export default function OtpLock({ code }: { code: string }) {
  return (
    <>
      {/* css build riêng (npm run css:card), chỉ tải ở theme cần */}
      {/* eslint-disable-next-line @next/next/no-css-tags */}
      <link rel="stylesheet" precedence="default" href="/cards/love/css/otp.css" />
      <link rel="stylesheet" precedence="default" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600&display=swap" />
      <Otp code={code} />
    </>
  );
}
