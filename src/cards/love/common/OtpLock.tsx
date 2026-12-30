import Otp from "./Otp";
import { otpFont } from "./otpFont";

/**
 * Màn khóa OTP kèm css + font riêng (otp.css ~9KB), dùng cho mọi theme love.
 * Css/font của theme không cần cho màn này nên được tải sau (xem LockGate) → màn OTP hiện sớm nhất có thể.
 */
export default function OtpLock({ code }: { code: string }) {
  return (
    <>
      {/* css build riêng (npm run css:card) */}
      {/* eslint-disable-next-line @next/next/no-css-tags */}
      <link rel="stylesheet" precedence="default" href="/cards/love/css/otp.css" />
      <div className={otpFont.variable}>
        <Otp code={code} />
      </div>
    </>
  );
}
