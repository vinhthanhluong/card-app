import type { CoupleCard } from "@/lib/wp";

/** otp_card.php — logic ở /card-cp/js/otp.js, style ở styles/card/component/_otp.scss */
export default function Otp({ card }: { card: CoupleCard }) {
  const otp = card.acf.otp_number;
  if (!otp) return null;

  const rows = [
    ["1", "2", "3"],
    ["4", "5", "6"],
    ["7", "8", "9"],
  ];

  return (
    <>
      <div id="otp-overlay" className="show" data-otp={String(otp)}>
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
