"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { lockBody } from "@/cards/shared/scrollLock";
import { markUnlocked, markUnlockTap, resetUnlocked } from "@/cards/shared/unlock";

/**
 * Màn khóa OTP dùng chung mọi theme love: nhập đủ 4 số → đúng thì mở khoá trái tim + pháo hoa rồi mờ dần,
 * sai thì rung và xoá. Nhập đúng phát tín hiệu markUnlocked() (vd để bật nhạc).
 * Style: common/classic/scss/component/_otp.scss → otp.css. Dùng qua OtpLock (kèm css + font).
 */

const ROWS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
];
const LENGTH = 4;
const TITLE = "Mở khóa trái tim";
const WRONG = "Sai mật mã, hãy thử lại!";
/** easing tương đương power2.out / power2.inOut của GSAP (bản trước dùng GSAP) */
const EASE_OUT = "cubic-bezier(0.33, 1, 0.68, 1)";
const EASE_IN_OUT = "cubic-bezier(0.65, 0, 0.35, 1)";

/* Pháo hoa: 7 chùm quanh trái tim (trái, phải, phía dưới), mỗi chùm 40 hạt */
const BURSTS = [
  [-120, 0],
  [120, 0],
  [-80, 100],
  [80, 100],
  [0, 120],
  [-150, 60],
  [150, 60],
];
const PARTICLES = 40;
type Burst = { id: number; x: number; y: number; parts: { tx: number; ty: number }[] };

type Phase = "input" | "checking" | "unlocking" | "hidden" | "done";

export default function Otp({ code }: { code: string }) {
  const [entered, setEntered] = useState("");
  const [message, setMessage] = useState(TITLE);
  const [shake, setShake] = useState(false);
  const [phase, setPhase] = useState<Phase>("input");
  const [lockOpen, setLockOpen] = useState(false);
  const [freed, setFreed] = useState(false);
  const [fireworks, setFireworks] = useState(false);
  const [bursts, setBursts] = useState<Burst[]>([]);

  const overlay = useRef<HTMLDivElement>(null);
  const blur = useRef<HTMLDivElement>(null);
  const heart = useRef<HTMLDivElement>(null);
  // nguồn sự thật cho handler (tránh đọc state cũ trong listener bàn phím)
  const value = useRef("");
  const step = useRef<Phase>("input");
  const unlock = useRef<(() => void) | null>(null);
  const timers = useRef<number[]>([]);
  const burstId = useRef(0);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  const go = useCallback((p: Phase) => {
    step.current = p;
    setPhase(p);
  }, []);

  // Khoá trang + làm mờ nền ngay khi hiện (layout effect: trước khi trình duyệt vẽ)
  useLayoutEffect(() => {
    resetUnlocked();
    unlock.current = lockBody();
    blur.current?.animate(
      [
        { backdropFilter: "blur(0px)", opacity: 0 },
        { backdropFilter: "blur(50px)", opacity: 1 },
      ],
      { duration: 1200, easing: EASE_OUT, fill: "forwards" },
    );
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
      unlock.current?.();
      unlock.current = null;
    };
  }, []);

  const addBurst = useCallback(
    (x: number, y: number) => {
      const id = ++burstId.current;
      const parts = Array.from({ length: PARTICLES }, (_, i) => {
        const angle = (Math.PI * 2 * i) / PARTICLES;
        const v = 80 + Math.random() * 60;
        return { tx: Math.cos(angle) * v, ty: Math.sin(angle) * v };
      });
      setBursts((b) => [...b, { id, x, y, parts }]);
      later(() => setBursts((b) => b.filter((it) => it.id !== id)), 1000);
    },
    [later],
  );

  const launchFireworks = useCallback(() => {
    const r = heart.current?.getBoundingClientRect();
    if (!r) return;
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    setFireworks(true);
    BURSTS.forEach(([dx, dy], i) =>
      later(() => addBurst(cx + dx + (Math.random() - 0.5) * 30, cy + dy + (Math.random() - 0.5) * 30), i * 150),
    );
    later(() => setFireworks(false), 2500);
  }, [addBurst, later]);

  /** trái tim phóng to xong → overlay mờ đi, 1 giây sau lớp mờ nền tan dần rồi trả lại cuộn trang */
  const fadeOut = useCallback(() => {
    if (step.current !== "unlocking") return;
    go("hidden");
    const fade = overlay.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 800, easing: EASE_IN_OUT, fill: "forwards" });
    const clearBlur = () => {
      const anim = blur.current?.animate(
        [
          { backdropFilter: "blur(50px)", opacity: 1 },
          { backdropFilter: "blur(0px)", opacity: 0 },
        ],
        { duration: 1000, delay: 1000, easing: EASE_OUT, fill: "forwards" },
      );
      const finish = () => {
        go("done");
        unlock.current?.();
        unlock.current = null;
      };
      if (anim) anim.onfinish = finish;
      else finish();
    };
    if (fade) fade.onfinish = clearBlur;
    else clearBlur();
  }, [go]);

  const verify = useCallback(() => {
    if (value.current === code) {
      go("unlocking");
      markUnlocked();
      launchFireworks();
      setLockOpen(true);
      later(() => setFreed(true), 500);
      return;
    }
    setShake(true);
    setMessage(WRONG);
    value.current = "";
    setEntered("");
    go("input");
    later(() => setShake(false), 300);
  }, [code, go, later, launchFireworks]);

  const press = useCallback(
    (d: string) => {
      if (step.current !== "input" || value.current.length >= LENGTH) return;
      value.current += d;
      setEntered(value.current);
      if (value.current.length === LENGTH) {
        // còn trong lần chạm: báo ngay để nhạc mồi được trên iPhone (xem unlock.ts)
        if (value.current === code) markUnlockTap();
        go("checking");
        later(verify, 300);
      }
    },
    [code, go, later, verify],
  );

  const erase = useCallback(() => {
    if (step.current !== "input" || !value.current) return;
    value.current = value.current.slice(0, -1);
    setEntered(value.current);
  }, []);

  // Bàn phím: số và xoá, chỉ khi màn OTP còn hiện
  useEffect(() => {
    if (phase === "hidden" || phase === "done") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") press(e.key);
      else if (e.key === "Backspace" || e.key === "Delete") erase();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [phase, press, erase]);

  const shown = phase !== "hidden" && phase !== "done";

  return (
    <>
      <div
        ref={overlay}
        id="otp-overlay"
        className={shown ? "show" : undefined}
        style={shown ? undefined : { visibility: "hidden" }}
        aria-hidden={!shown}
      >
        <div className={`otp-card${shake ? " shake" : ""}`}>
          <div className="heart-container">
            <div
              ref={heart}
              className={`heart${freed ? " freed" : ""}`}
              id="heart"
              // animation/transition phóng to đầu tiên kết thúc → ẩn màn OTP
              onAnimationEnd={freed ? fadeOut : undefined}
              onTransitionEnd={freed ? fadeOut : undefined}
            ></div>
            <div className={`heart-lock${lockOpen ? " unlocked" : ""}`} id="heartLock">
              <div className="lock-shackle"></div>
              <div className="lock-body">
                <div className="keyhole"></div>
              </div>
            </div>
          </div>
          <p id="myText" className="tit" aria-live="polite">
            {message}
          </p>

          <div className="otp-inputs">
            {Array.from({ length: LENGTH }, (_, i) => (
              <div className={`otp-input-wrapper${entered[i] ? " show-label" : ""}`} key={i}>
                <input type="password" maxLength={1} disabled readOnly id={`otp-${i + 1}`} value={entered[i] ?? ""} />
              </div>
            ))}
          </div>

          <div className="otp-keypad">
            {ROWS.map((row) => (
              <div className="row" key={row.join("")}>
                {row.map((n) => (
                  <button type="button" className="num" key={n} onClick={() => press(n)}>
                    <span>{n}</span>
                  </button>
                ))}
              </div>
            ))}
            <div className="row">
              <div style={{ width: "70px" }}></div>
              <button type="button" className="num" onClick={() => press("0")}>
                0
              </button>
              <div className="del" role="button" tabIndex={0} aria-label="Xoá" onClick={erase}></div>
            </div>
          </div>
        </div>
      </div>
      <div ref={blur} className="otp-blur" style={phase === "done" ? { display: "none" } : undefined}></div>
      <div className={`fireworks-container${fireworks ? " active" : ""}`} id="fireworks">
        {bursts.flatMap((b) =>
          b.parts.map((p, i) => (
            <div
              className="firework"
              key={`${b.id}-${i}`}
              style={{ left: b.x, top: b.y, backgroundColor: "#ff004c", "--tx": `${p.tx}px`, "--ty": `${p.ty}px` } as CSSProperties}
            />
          )),
        )}
      </div>
    </>
  );
}
