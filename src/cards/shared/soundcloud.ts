"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

/* SoundCloud Widget API (https://developers.soundcloud.com/docs/api/html5-widget) — chỉ khai báo phần đang dùng */
export type ScSound = { title?: string; waveform_url?: string };
type ScProgress = { relativePosition: number; currentPosition: number };
type ScWidget = {
  bind: (event: string, cb: (e: ScProgress) => void) => void;
  unbind: (event: string) => void;
  play: () => void;
  pause: () => void;
  seekTo: (ms: number) => void;
  setVolume: (v: number) => void;
  getDuration: (cb: (ms: number) => void) => void;
  getCurrentSound: (cb: (sound: ScSound | null) => void) => void;
};
type ScApi = { Widget: ((el: HTMLIFrameElement) => ScWidget) & { Events: Record<string, string> } };
declare global {
  interface Window {
    SC?: ScApi;
  }
}

export const SC_API = "https://w.soundcloud.com/player/api.js";

/** Link nhúng iframe (widget ẩn, không tự phát) */
export function soundCloudEmbed(url: string, extra = "") {
  return `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&auto_play=false${extra}`;
}

let loading: Promise<ScApi> | null = null;
function loadApi(): Promise<ScApi> {
  if (window.SC) return Promise.resolve(window.SC);
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SC_API;
    s.async = true;
    s.onload = () => (window.SC ? resolve(window.SC) : reject(new Error("SC missing")));
    s.onerror = () => {
      loading = null;
      reject(new Error("SC load failed"));
    };
    document.head.appendChild(s);
  });
  return loading;
}

export type SoundState = {
  /** widget đã sẵn sàng */
  ready: boolean;
  /** người dùng muốn phát (đổi ngay khi bấm, kể cả lúc widget còn đang tải) */
  want: boolean;
  /** đang phát thật (theo sự kiện của widget) */
  playing: boolean;
  sound: ScSound | null;
  duration: number;
  /** vị trí đang phát (ms) và tỉ lệ 0..1 — chỉ cập nhật khi bật `progress` */
  position: number;
  relative: number;
  error: boolean;
};

const INITIAL: SoundState = { ready: false, want: false, playing: false, sound: null, duration: 0, position: 0, relative: 0, error: false };

/**
 * Điều khiển một iframe SoundCloud (dùng chung mọi theme love).
 *
 * Trạng thái phát chỉ do người dùng/theme quyết định (`want`): SoundCloud hay tự bắn PLAY ngay sau READY
 * dù auto_play=false, nên mọi PLAY không được yêu cầu đều bị pause lại.
 * Gọi play() khi widget chưa READY: ghi nhớ, READY xong sẽ tự phát.
 * READY chỉ bắn 1 lần: nếu iframe đã sẵn sàng trước khi api.js tải xong thì bị lỡ, nên còn hỏi thẳng widget
 * (getCurrentSound) — iframe đã sẵn sàng thì nó trả lời ngay.
 *
 * `loop`: hết bài thì phát lại; ngược lại dừng và về đầu bài.
 * `progress`: theo dõi vị trí phát (cho thanh tiến trình).
 */
export function useSoundCloud(frame: RefObject<HTMLIFrameElement | null>, { loop = false, progress = false } = {}) {
  const [state, setState] = useState<SoundState>(INITIAL);
  const widget = useRef<ScWidget | null>(null);
  const ready = useRef(false);
  const want = useRef(false);
  const playing = useRef(false);
  /** đang mồi (xem prime): PLAY tới thì dừng, về đầu bài, trả âm lượng */
  const priming = useRef(false);

  useEffect(() => {
    let alive = true;
    const set = (patch: Partial<SoundState>) => alive && setState((s) => ({ ...s, ...patch }));

    loadApi()
      .then((SC) => {
        if (!alive || !frame.current) return;
        const w = SC.Widget(frame.current);
        widget.current = w;
        const E = SC.Widget.Events;

        const markReady = (sound: ScSound | null) => {
          if (ready.current || !alive) return;
          ready.current = true;
          set({ ready: true, sound });
          w.getDuration((d) => set({ duration: d }));
          if (want.current) w.play();
          else w.pause();
        };
        w.bind(E.READY, () => w.getCurrentSound(markReady));
        w.getCurrentSound((sound) => sound && markReady(sound));

        w.bind(E.PLAY, () => {
          if (!want.current) {
            w.pause();
            if (priming.current) {
              priming.current = false;
              w.seekTo(0);
              w.setVolume(100);
            }
            return;
          }
          playing.current = true;
          set({ playing: true });
        });
        w.bind(E.PAUSE, () => {
          playing.current = false;
          set({ playing: false });
        });
        w.bind(E.FINISH, () => {
          w.seekTo(0);
          if (loop) {
            w.play();
            return;
          }
          want.current = playing.current = false;
          set({ want: false, playing: false, position: 0, relative: 0 });
        });
        if (progress) {
          w.bind(E.PLAY_PROGRESS, (e) => {
            if (want.current) set({ position: e.currentPosition, relative: e.relativePosition });
          });
        }
        w.bind(E.ERROR, () => {
          want.current = playing.current = false;
          set({ want: false, playing: false, error: true });
        });
      })
      .catch(() => set({ error: true }));

    return () => {
      alive = false;
      const w = widget.current;
      const E = window.SC?.Widget.Events;
      if (w && E) [E.READY, E.PLAY, E.PAUSE, E.FINISH, E.PLAY_PROGRESS, E.ERROR].forEach((ev) => w.unbind(ev));
      widget.current = null;
      ready.current = false;
    };
  }, [frame, loop, progress]);

  const play = useCallback(() => {
    want.current = true;
    setState((s) => (s.want ? s : { ...s, want: true }));
    if (priming.current) {
      priming.current = false;
      widget.current?.setVolume(100);
    }
    if (ready.current) widget.current?.play();
  }, []);

  /**
   * Mồi nhạc: gọi trong lúc người dùng chạm (iPhone chỉ cho phát âm thanh trong lần chạm) — phát nhỏ tiếng
   * rồi dừng ngay khi widget báo PLAY; sau đó play() gọi lúc nào cũng phát được. Widget chưa sẵn sàng thì bỏ qua.
   */
  const prime = useCallback(() => {
    const w = widget.current;
    if (!ready.current || !w || want.current || playing.current) return;
    priming.current = true;
    w.setVolume(0);
    w.play();
  }, []);

  const pause = useCallback(() => {
    want.current = false;
    setState((s) => (s.want ? { ...s, want: false } : s));
    if (ready.current) widget.current?.pause();
  }, []);

  const seek = useCallback((ms: number) => {
    if (!ready.current) return;
    widget.current?.seekTo(ms);
    setState((s) => ({ ...s, position: ms, relative: s.duration ? ms / s.duration : 0 }));
  }, []);

  /** đang phát thật — đọc trong event handler (không cần re-render) */
  const isPlaying = useCallback(() => playing.current, []);

  return { ...state, play, pause, seek, prime, isPlaying };
}
