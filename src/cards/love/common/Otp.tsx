/**
 * Màn khóa OTP dùng chung mọi theme love (otp_card.php).
 * Logic: /cards/love/js/otp.js (cần gsap) — nhập đúng sẽ phát sự kiện "card:unlocked" trên document.
 * Style: common/legacy/scss/component/_otp.scss (theme 1/2 có sẵn trong css theme, theme 3 dùng otp.css).
 */
export default function Otp({ code }: { code: string }) {

  const rows = [
    ["1", "2", "3"],
    ["4", "5", "6"],
    ["7", "8", "9"],
  ];

  return (
    <>
      <div id="otp-overlay" className="show" data-otp={code}>
        <div className="otp-card">
          <div className="heart-container">
            <div className="heart" id="heart"></div>
            <div className="heart-lock" id="heartLock">
              <div className="lock-shackle"></div>
              <div className="lock-body">
                <div className="keyhole"></div>
              </div>
            </div>
          </div>
          <p id="myText" className="tit">
            Mở khóa trái tim
          </p>

          <div className="otp-inputs">
            {[1, 2, 3, 4].map((n) => (
              <div className="otp-input-wrapper" key={n}>
                <input type="password" maxLength={1} disabled id={`otp-${n}`} />
              </div>
            ))}
          </div>

          <div className="otp-keypad">
            {rows.map((row) => (
              <div className="row" key={row.join("")}>
                {row.map((n) => (
                  <button className="num" key={n}>
                    <span>{n}</span>
                  </button>
                ))}
              </div>
            ))}
            <div className="row">
              <div style={{ width: "70px" }}></div>
              <button className="num">0</button>
              <div className="del"></div>
            </div>
          </div>
        </div>
      </div>
      <div className="otp-blur"></div>
      <div className="fireworks-container" id="fireworks"></div>
    </>
  );
}
