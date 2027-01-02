"use client";

import { type CSSProperties, type MouseEvent, useState } from "react";
import { useMusic } from "@/cards/shared/music";
import type { Photo as PhotoData, Track } from "../data";
import { deco, Icon, Photo, TopBar } from "../ui";

/** Tua lùi / tới (thiệp chỉ có một bài nên hai nút hai bên dùng để tua) */
const SKIP = 10_000;

function fmt(ms: number) {
  const s = Math.max(0, Math.floor((ms || 0) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Thiệp chưa có link nhạc (id_music): giữ giao diện, nút phát chỉ đổi trạng thái (đĩa quay) */
function useDemoMusic(track: Track) {
  const [on, setOn] = useState(false);
  return {
    ready: false,
    want: on,
    playing: on,
    sound: { title: track.title },
    duration: 0,
    position: 0,
    relative: 0,
    error: false,
    play: () => setOn(true),
    pause: () => setOn(false),
    seek: () => {},
  };
}

/** Nghe nhạc: đĩa than (ảnh ở giữa) quay khi phát, dạng sóng = tiến trình, tua ±10 giây */
export default function Player({ cover, track }: { cover: PhotoData; track: Track }) {
  const music = useMusic();
  const demo = useDemoMusic(track);
  const isDemo = !music;
  const { ready, want, playing, sound, duration, position, relative, error, play, pause, seek } = music ?? demo;
  const toggle = () => (want ? pause() : play());
  // tên bài nhập ở ACF (love_theme4_track.title) được ưu tiên; trống thì lấy tên bài trên SoundCloud
  const title = isDemo ? track.title || "Chưa có bài hát" : error ? "Không tải được bài hát" : track.title || (ready ? sound?.title : "") || "Đang tải bài hát…";

  const onSeek = (e: MouseEvent<HTMLDivElement>) => {
    if (!ready || !duration) return;
    const r = e.currentTarget.getBoundingClientRect();
    seek(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * duration);
  };

  return (
    <section className="t4-screen t4-player is-fit">
      <Photo photo={cover} className="t4-player__bg" />
      <div className="t4-player__shade" aria-hidden />
      <div className="t4-paper" aria-hidden />
      <TopBar title="Nhạc phim" right="home" />

      <div className="t4-stage t4-player__stage">
        <div className="t4-stage__in">
          <button type="button" className="t4-player__disc t4-music" data-on={playing} onClick={toggle} aria-label={want ? "Dừng nhạc" : "Phát nhạc"}>
            <span className="t4-player__ring" aria-hidden />
            <span className="t4-player__vinyl">
              <img src={deco("vinyl")} alt="" aria-hidden draggable={false} />
              <Photo photo={cover} className="t4-player__label" />
              <span className="t4-player__hole" />
            </span>
          </button>
          <Icon name="star" className="t4-player__star is-a" />
          <Icon name="star" className="t4-player__star is-b" />
        </div>
      </div>

      <h2 className="t4-player__title">{title}</h2>
      <p className="t4-player__sub">{track.sub}</p>

      <div
        className="t4-player__wave t4-music"
        style={{ "--p": relative } as CSSProperties}
        onClick={onSeek}
        role="slider"
        aria-label="Tiến trình bài hát"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration / 1000)}
        aria-valuenow={Math.round(position / 1000)}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") seek(Math.min(duration, position + SKIP));
          if (e.key === "ArrowLeft") seek(Math.max(0, position - SKIP));
        }}
      >
        <img src={deco("wave")} alt="" aria-hidden draggable={false} />
        <img src={deco("wave")} alt="" aria-hidden draggable={false} className="is-done" />
      </div>
      <p className="t4-player__time">
        <span>{fmt(position)}</span>
        <span>{fmt(duration)}</span>
      </p>

      <div className="t4-player__controls t4-music">
        <button type="button" className="t4-player__skip" onClick={() => seek(Math.max(0, position - SKIP))} disabled={!ready && !isDemo} aria-label="Tua lại 10 giây">
          <Icon name="prev" />
        </button>
        <button type="button" className="t4-player__play" onClick={toggle} aria-label={want ? "Dừng nhạc" : "Phát nhạc"} data-loading={(!isDemo && want && !playing) || undefined}>
          {want ? <span className="t4-player__pause" aria-hidden /> : <Icon name="play" />}
        </button>
        <button type="button" className="t4-player__skip" onClick={() => seek(Math.min(duration, position + SKIP))} disabled={!ready && !isDemo} aria-label="Tua tới 10 giây">
          <Icon name="next" />
        </button>
      </div>

      <p className="t4-player__track">
        <Icon name="soundwave-gold" />
        Bài nhạc<i>•</i>
        {/* thiệp chỉ có một bài */}
        01 / 01
      </p>
    </section>
  );
}
