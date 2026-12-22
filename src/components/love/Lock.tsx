"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

const noop = () => () => {};
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];

/**
 * Khóa thiệp bằng mã (otp_number) — giống otp_card.php: so sánh phía trình duyệt.
 * Đã mở thì nhớ trong phiên (sessionStorage) để tải lại không phải nhập lại.
 */
export default function Lock({ code, cardKey }: { code: string; cardKey: string }) {
  const storeKey = `love-unlock:${cardKey}`;
  const stored = useSyncExternalStore(
    noop,
    () => sessionStorage.getItem(storeKey) === "1",
    () => false,
  );
  const [unlocked, setOpen] = useState(false);
  const open = stored || unlocked;
  const [input, setInput] = useState("");
  const [state, setState] = useState<"idle" | "error">("idle");
  const length = code.length;

  useEffect(() => {
    document.body.style.overflow = open ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const press = (k: string) => {
    if (k === "del") {
      setInput((v) => v.slice(0, -1));
      setState("idle");
      return;
    }
    const next = (input + k).slice(0, length);
    setInput(next);
    setState("idle");
    if (next.length === length) {
      if (next === code) {
        sessionStorage.setItem(storeKey, "1");
        setOpen(true);
      } else {
        setState("error");
        setTimeout(() => setInput(""), 400);
      }
    }
  };

  useEffect(() => {
    if (open) return;
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      if (e.key === "Backspace") press("del");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (open) return null;

  return (
    <div className="lock" role="dialog" aria-modal="true" aria-labelledby="lock-ttl" data-state={state}>
      <div className="cnt">
        <h2 className="ttl" id="lock-ttl">
          Thiệp đang khóa
        </h2>
        <p className="desc" aria-live="polite">
          {state === "error" ? "Mã chưa đúng, thử lại nhé." : `Nhập mã ${length} số để mở.`}
        </p>
        <div className="dots" aria-hidden>
          {Array.from({ length }, (_, i) => (
            <span key={i} className={i < input.length ? "on" : undefined} />
          ))}
        </div>
        <div className="keys">
          {KEYS.map((k, i) =>
            k === "" ? (
              <button type="button" className="blank" key={i} tabIndex={-1} aria-hidden />
            ) : (
              <button
                type="button"
                key={i}
                className={k === "del" ? "del" : undefined}
                aria-label={k === "del" ? "Xóa số vừa nhập" : undefined}
                onClick={() => press(k)}
              >
                {k === "del" ? "Xóa" : k}
              </button>
            ),
          )}
        </div>
      </div>
    </div>
  );
}
