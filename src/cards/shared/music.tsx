"use client";

import { createContext, use, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { preconnect, preload } from "react-dom";
import { SC_API, soundCloudEmbed, useSoundCloud } from "./soundcloud";
import { onUnlocked, onUnlockTap } from "./unlock";

/** Nhập đúng mã → chờ chừng này rồi mới bật nhạc (cho hiệu ứng mở khóa chạy xong) */
const UNLOCK_DELAY = 3000;

/**
 * Player SoundCloud thật: kích thước bình thường nhưng đặt ngoài màn hình (khung 1px / display:none dễ bị trình duyệt chặn phát).
 * Style inline vì iframe có mặt từ HTML đầu, lúc css theme chưa tải.
 */
const FRAME_STYLE: CSSProperties = {
  position: "fixed",
  top: 0,
  left: -9999,
  width: 300,
  height: 166,
  border: 0,
  pointerEvents: "none",
};

type Music = ReturnType<typeof useSoundCloud>;
const MusicCtx = createContext<Music | null>(null);

/** Điều khiển nhạc nền (trạng thái + play/pause/seek) — dùng bên trong <MusicProvider>; ngoài provider trả null */
export function useMusic() {
  return use(MusicCtx);
}

/**
 * Nhạc nền SoundCloud dùng chung mọi theme love: giữ iframe + trạng thái, giao diện (nút/popup) lấy qua useMusic().
 *
 * Đặt NGOÀI LockGate để iframe tải ngay từ HTML đầu, song song màn OTP: iPhone chỉ cho phát âm thanh trong lần chạm,
 * nên lúc chạm số cuối widget phải sẵn sàng thì mới mồi được (nằm trong LockGate thì iframe chỉ bắt đầu tải sau css theme,
 * trên điện thoại mất 7–9 giây → không kịp, phải chạm thêm một lần nhạc mới chạy).
 *
 * - `locked` (thiệp có mã OTP): không phát gì tới khi nhập đúng mã; mồi ngay trong lần chạm số cuối, phát sau UNLOCK_DELAY.
 * - `autoplay`: thiệp không khóa thì phát ngay khi mở trang.
 * Được phát mà trình duyệt vẫn chặn tự phát có tiếng → nhạc bắt đầu ở lần chạm/bấm đầu tiên trên trang
 * (chạm vào `ignore` — chính nút/popup nhạc — thì thôi, để người xem tự điều khiển).
 */
export function MusicProvider({
  url,
  locked = false,
  autoplay = false,
  loop = false,
  progress = false,
  ignore = ".music",
  children,
}: {
  url: string;
  locked?: boolean;
  autoplay?: boolean;
  loop?: boolean;
  /** theo dõi vị trí phát (thanh tiến trình) */
  progress?: boolean;
  /** selector vùng bấm không tính là "lần chạm đầu tiên" */
  ignore?: string;
  children: ReactNode;
}) {
  // mở sẵn kết nối tới các host của widget và tải trước api.js ngay từ HTML
  preconnect("https://w.soundcloud.com");
  preconnect("https://widget.sndcdn.com");
  preconnect("https://api-widget.soundcloud.com");
  preload(SC_API, { as: "script" });

  const frame = useRef<HTMLIFrameElement>(null);
  const music = useSoundCloud(frame, { loop, progress });
  const { play, prime, isPlaying } = music;
  const [canPlay, setCanPlay] = useState(!locked && autoplay);

  // Thiệp khóa: chỉ phát sau khi nhập đúng mã. Mồi ngay trong lần chạm số cuối để iPhone cho phát tự động sau đó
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

  // Được phát: thử phát ngay; trình duyệt chặn tự phát thì bật ở lần tương tác đầu tiên
  useEffect(() => {
    if (!canPlay) return;
    play();
    const events = ["pointerdown", "keydown", "touchend"] as const;
    const stop = () => events.forEach((t) => document.removeEventListener(t, kick, true));
    const kick = (e: Event) => {
      // bấm chính nút nhạc: người xem tự điều khiển, thôi tự bật (tránh vừa tắt lại bị bật lại)
      if (!(e.target as Element | null)?.closest?.(ignore) && !isPlaying()) play();
      stop();
    };
    events.forEach((t) => document.addEventListener(t, kick, true));
    return stop;
  }, [canPlay, play, isPlaying, ignore]);

  return (
    <MusicCtx value={music}>
      {children}
      <iframe
        ref={frame}
        src={soundCloudEmbed(url, "&visual=false&show_artwork=false")}
        allow="autoplay; encrypted-media"
        title="Nhạc nền"
        tabIndex={-1}
        aria-hidden
        style={FRAME_STYLE}
      />
    </MusicCtx>
  );
}
