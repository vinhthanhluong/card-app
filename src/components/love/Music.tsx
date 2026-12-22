"use client";

import { useEffect, useRef, useState } from "react";
import { IconNote } from "./icons";

/* SoundCloud Widget API (https://w.soundcloud.com/player/api.js) — chỉ khai báo phần đang dùng */
type ScWidget = {
  bind: (event: string, cb: () => void) => void;
  unbind: (event: string) => void;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  seekTo: (ms: number) => void;
};
type ScApi = { Widget: ((el: HTMLIFrameElement) => ScWidget) & { Events: Record<string, string> } };
declare global {
  interface Window {
    SC?: ScApi;
  }
}

const API = "https://w.soundcloud.com/player/api.js";
let loading: Promise<ScApi> | null = null;
function loadApi(): Promise<ScApi> {
  if (window.SC) return Promise.resolve(window.SC);
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = API;
    s.async = true;
    s.onload = () => (window.SC ? resolve(window.SC) : reject(new Error("SC missing")));
    s.onerror = reject;
    document.head.appendChild(s);
  });
  return loading;
}

/**
 * Nhạc nền SoundCloud (nút đĩa than, quay khi đang phát).
 * Mở thiệp là thử phát ngay; trình duyệt nào chặn tự phát có tiếng thì nhạc bắt đầu ở lần chạm/bấm đầu tiên trên trang.
 */
export default function Music({ url }: { url: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const widget = useRef<ScWidget | null>(null);
  const [on, setOn] = useState(false);
  const src = `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&auto_play=false&visual=false&show_artwork=false`;

  useEffect(() => {
    let alive = true;
    let started = false;
    const events = ["pointerdown", "keydown", "touchend"] as const;

    // Lần tương tác đầu tiên (trừ bấm chính nút nhạc) thì bật nhạc nếu chưa phát được
    const kick = (e: Event) => {
      if ((e.target as Element | null)?.closest?.(".music")) return;
      if (!started) widget.current?.play();
      stopKick();
    };
    const stopKick = () => events.forEach((t) => document.removeEventListener(t, kick, true));
    events.forEach((t) => document.addEventListener(t, kick, true));

    loadApi()
      .then((SC) => {
        if (!alive || !frame.current) return;
        const w = SC.Widget(frame.current);
        widget.current = w;
        const E = SC.Widget.Events;
        w.bind(E.READY, () => w.play());
        w.bind(E.PLAY, () => {
          started = true;
          setOn(true);
        });
        w.bind(E.PAUSE, () => setOn(false));
        w.bind(E.FINISH, () => {
          w.seekTo(0);
          w.play();
        });
      })
      .catch(() => {});

    return () => {
      alive = false;
      stopKick();
      const w = widget.current;
      const E = window.SC?.Widget.Events;
      if (w && E) [E.READY, E.PLAY, E.PAUSE, E.FINISH].forEach((ev) => w.unbind(ev));
      widget.current = null;
    };
  }, [src]);

  return (
    <div className="music" data-on={on}>
      <button
        type="button"
        className="toggle"
        aria-pressed={on}
        aria-label={on ? "Tắt nhạc" : "Bật nhạc"}
        title={on ? "Tắt nhạc" : "Bật nhạc"}
        onClick={() => widget.current?.toggle()}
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
