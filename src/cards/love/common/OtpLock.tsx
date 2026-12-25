/* eslint-disable @next/next/no-page-custom-font */
import Otp from "./Otp";
import ScriptLoader from "./ScriptLoader";

const ASSETS = "/cards/love";
const SCRIPTS = [`${ASSETS}/js/lib/gsap.min.js`, `${ASSETS}/js/otp.js`];

/**
 * Màn khóa OTP đầy đủ (markup + css + font + script) cho theme KHÔNG dùng khung legacy (theme 3, theme mới).
 * Theme 1/2 đã có sẵn css/script OTP trong LegacyPage nên dùng thẳng <Otp>.
 * Nhập đúng mã → document phát sự kiện "card:unlocked" (vd để bật nhạc).
 */
export default function OtpLock({ code }: { code: string }) {
  return (
    <>
      <link rel="stylesheet" precedence="default" href={`${ASSETS}/css/otp.css`} />
      <link rel="stylesheet" precedence="default" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600&display=swap" />
      <Otp code={code} />
      <ScriptLoader scripts={SCRIPTS} />
    </>
  );
}
