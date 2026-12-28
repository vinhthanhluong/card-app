"use client";

import { useCallback, useEffect, useRef, type MouseEvent } from "react";
import { preconnect, preload } from "react-dom";
import { SC_API, soundCloudEmbed, useSoundCloud } from "@/cards/shared/soundcloud";
import { DecorativeHearts, MusicNote } from "./icons";

/**
 * Popup "Our Song" của theme 1/2: điều khiển widget SoundCloud ẩn.
 * Mở popup là phát luôn; chỉ nút Pause mới dừng (đóng popup nhạc vẫn chạy). Hết bài thì dừng, về đầu bài.
 * Style: scss/component/_mp3.scss (.music-wrapper.show / .is-playing / .is-loading).
 */
const BARS = 64;

function fmtTime(ms: number) {
  const s = Math.max(0, Math.floor((ms || 0) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Sóng giả khi không lấy được waveform thật */
function fallbackWave() {
  return Array.from({ length: BARS }, (_, i) => {
    const v = 0.4 + Math.sin(i * 0.15) * 0.3 + Math.sin(i * 0.4) * 0.2 + Math.sin(i * 0.8) * 0.15 + (Math.random() - 0.5) * 0.3 + Math.sin(i * 0.05) * 0.2;
    return Math.max(0.1, Math.min(1, v));
  });
}

async function fetchWave(url?: string): Promise<number[]> {
  if (!url) return fallbackWave();
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    const samples: number[] = data.samples || data.height || [];
    if (!samples.length) throw new Error("empty");
    const step = Math.max(1, Math.floor(samples.length / BARS));
    const max = Math.max(...samples) || 1;
    const out: number[] = [];
    for (let i = 0; i < samples.length && out.length < BARS; i += step) out.push(samples[i] / max);
    return out;
  } catch {
    return fallbackWave();
  }
}

function drawWave(canvas: HTMLCanvasElement, wave: number[], percent: number) {
  const ctx = canvas.getContext("2d");
  const rect = canvas.getBoundingClientRect();
  // popup đang ẩn → canvas chưa có kích thước, vẽ lại khi mở
  if (!ctx || !rect.width || !rect.height) return;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const { width, height } = rect;
  const gap = 2;
  const barWidth = width / wave.length - gap;
  const radius = Math.min(barWidth / 2, 2);
  ctx.clearRect(0, 0, width, height);

  wave.forEach((value, i) => {
    const h = Math.max(0.05, value) * height * 0.9;
    const x = i * (barWidth + gap);
    const y = (height - h) / 2;
    if ((i / wave.length) * 100 <= percent) {
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, "#F5A3A5");
      g.addColorStop(1, "#F75673");
      ctx.fillStyle = g;
    } else {
      ctx.fillStyle = "rgba(247, 86, 115, 0.16)";
    }
    ctx.beginPath();
    ctx.roundRect(x, y, barWidth, h, radius);
    ctx.fill();
  });
}

export default function MusicPlayer({ url, artwork, open, onClose }: { url: string; artwork?: string; open: boolean; onClose: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const wave = useRef<number[] | null>(null);
  const sc = useSoundCloud(frame, { progress: true });
  const { ready, want, playing, sound, duration, position, relative, error, play, pause, seek } = sc;
  const percent = relative * 100;

  // mở sẵn kết nối tới các host của widget và tải trước api.js ngay từ HTML
  preconnect("https://w.soundcloud.com");
  preconnect("https://widget.sndcdn.com");
  preconnect("https://api-widget.soundcloud.com");
  preload(SC_API, { as: "script", fetchPriority: "high" });

  const redraw = useCallback(() => {
    if (canvas.current && wave.current) drawWave(canvas.current, wave.current, percent);
  }, [percent]);

  // widget sẵn sàng → lấy waveform của bài
  useEffect(() => {
    if (!ready) return;
    let alive = true;
    void fetchWave(sound?.waveform_url).then((w) => {
      if (!alive) return;
      wave.current = w;
      if (canvas.current) drawWave(canvas.current, w, 0);
    });
    return () => {
      alive = false;
    };
  }, [ready, sound]);

  // vẽ lại khi tiến trình đổi / popup mở (canvas chỉ có kích thước khi popup hiện) / đổi kích thước cửa sổ
  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(redraw);
    window.addEventListener("resize", redraw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", redraw);
    };
  }, [open, redraw]);

  // mở popup là phát luôn
  useEffect(() => {
    if (open) play();
  }, [open, play]);

  // phím tắt khi popup mở: Space = phát/dừng, Esc = đóng
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        if (want) pause();
        else play();
      }
      if (e.code === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, want, play, pause, onClose]);

  const onSeek = (e: MouseEvent<HTMLCanvasElement>) => {
    if (!ready || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    seek(p * duration);
  };

  const title = error ? "Không thể tải bài hát, vui lòng thử lại sau" : ready ? sound?.title || "Bài hát của chúng mình" : "Đang tải, đợi tí nhé...";
  const cls = ["music-wrapper", open && "show", playing && "is-playing", want && !playing && "is-loading"].filter(Boolean).join(" ");

  return (
    <div
      className={cls}
      // bấm ra vùng nền để đóng
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <iframe
        ref={frame}
        id="sc-player"
        width="100%"
        height="166"
        scrolling="no"
        frameBorder="no"
        allow="autoplay; encrypted-media"
        style={{ display: "none" }}
        src={soundCloudEmbed(url)}
        title="Nhạc"
      ></iframe>

      <p className="btn-back" id="btn-back" onClick={onClose}>
        quay lại
      </p>

      {/* tim trang trí phủ cả .music-wrapper, không bị .box-music (max 420px) giới hạn */}
      <DecorativeHearts />

      <div className="box-music">
        <div className="custom-player">
          <div className="music-head">
            <p className="music-eyebrow">Bài hát của chúng mình</p>
            <p className="music-script">Our Song</p>
          </div>

          <div className="music-avatar">
            <div className="music-disc">
              <img id="music-artwork" src={artwork} alt="" />
            </div>
          </div>

          <div className="music-info">
            <p id="music-title" className="music-title">
              {title}
            </p>

            <div className="music-controls">
              <div className="progress-bar-wrapper">
                <canvas ref={canvas} id="waveform-canvas" onClick={onSeek}></canvas>
                <div id="progress" className="progress"></div>
              </div>
              <div className="music-time">
                <span id="music-current">{fmtTime(position)}</span>
                <span id="music-duration">{fmtTime(duration)}</span>
              </div>
              <div className="controls-row">
                <MusicNote />
                <button type="button" className="play-pause-btn" id="play-pause-btn" aria-label="Phát / tạm dừng" onClick={() => (want ? pause() : play())}>
                  {want ? (
                    <svg id="pauseIcon" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                    </svg>
                  ) : (
                    <svg id="playIcon" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  )}
                </button>
                <MusicNote />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
