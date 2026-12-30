"use client";

import { useEffect, useRef, useState } from "react";
import { soundCloudEmbed, useSoundCloud } from "@/cards/shared/soundcloud";
import { onUnlocked, onUnlockTap } from "@/cards/shared/unlock";
import { IconNote } from "./icons";

/** Nhập đúng mã → chờ chừng này rồi mới bật nhạc (cho hiệu ứng mở khóa chạy xong) */
const UNLOCK_DELAY = 3000;

/**
 * Nhạc nền SoundCloud (nút đĩa than, quay khi đang phát).
 * Mở thiệp là thử phát ngay; trình duyệt nào chặn tự phát có tiếng thì nhạc bắt đầu ở lần chạm/bấm đầu tiên trên trang.
 * `locked` (thiệp có mã OTP): không phát gì cho tới khi nhập đúng mã, rồi phát sau UNLOCK_DELAY.
 */
export default function Music({ url, locked = false }: { url: string; locked?: boolean }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const { playing, play, pause, prime, isPlaying } = useSoundCloud(frame, { loop: true });
  const [canPlay, setCanPlay] = useState(!locked);
  const src = soundCloudEmbed(url, "&visual=false&show_artwork=false");

  // Thiệp khóa: chỉ cho phát sau khi nhập đúng mã. Mồi nhạc ngay trong lần chạm số cuối để iPhone
  // cho phát tự động 3 giây sau (không mồi thì phải chạm thêm lần nữa nhạc mới chạy)
  useEffect(() => {
    if (!locked) return;
    const offTap = onUnlockTap(prime);
    let timer = 0;
    const off = onUnlocked(() => {
      timer = window.setTimeout(() => setCanPlay(true), UNLOCK_DELAY);
    });
    return () => {
      offTap();
      off();
      clearTimeout(timer);
    };
  }, [locked, prime]);

  // Được phát: thử phát ngay; trình duyệt chặn tự phát thì bật ở lần tương tác đầu tiên (trừ bấm chính nút nhạc)
  useEffect(() => {
    if (!canPlay) return;
    play();
    const events = ["pointerdown", "keydown", "touchend"] as const;
    const stop = () => events.forEach((t) => document.removeEventListener(t, kick, true));
    const kick = (e: Event) => {
      if ((e.target as Element | null)?.closest?.(".music")) return;
      if (!isPlaying()) play();
      stop();
    };
    events.forEach((t) => document.addEventListener(t, kick, true));
    return stop;
  }, [canPlay, play, isPlaying]);

  const on = playing;

  return (
    <div className="music" data-on={on}>
      <button
        type="button"
        className="toggle"
        aria-pressed={on}
        aria-label={on ? "Tắt nhạc" : "Bật nhạc"}
        title={on ? "Tắt nhạc" : "Bật nhạc"}
        onClick={() => (on ? pause() : play())}
      >
        <span className="disc" aria-hidden>
          <span className="label">
            <IconNote />
          </span>
        </span>
        <span className="eq" aria-hidden>
          <i />
          <i />
          <i />
        </span>
      </button>
      <iframe ref={frame} src={src} allow="autoplay" title="Nhạc nền" tabIndex={-1} aria-hidden />
    </div>
  );
}
