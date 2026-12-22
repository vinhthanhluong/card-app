"use client";

import { useEffect, useRef, useState } from "react";
import type { WpImage } from "@/lib/acf";
import Img from "./Img";
import { IconPause, IconPlay } from "./icons";

export type Voice = { src: string; title?: string; sub?: string; avatar?: WpImage };

const fmt = (s: number) => {
  if (!Number.isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

function VoiceNote({ voice, active, onPlay }: { voice: Voice; active: boolean; onPlay: () => void }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Chỉ một tin phát cùng lúc
  useEffect(() => {
    if (!active) audio.current?.pause();
  }, [active]);

  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    if (el.paused) {
      onPlay();
      void el.play();
    } else {
      el.pause();
    }
  };

  const seek = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = audio.current;
    if (!el || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    el.currentTime = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)) * duration;
  };

  const progress = duration ? (time / duration) * 100 : 0;

  return (
    <li className="item">
      <div className="avatar">{voice.avatar ? <Img image={voice.avatar} /> : null}</div>
      <div className="bubble">
        {voice.title ? <p className="ttl">{voice.title}</p> : null}
        {voice.sub ? <p className="sub">{voice.sub}</p> : null}
        <div className="player">
          <button type="button" className="play" onClick={toggle} aria-label={playing ? "Tạm dừng" : "Nghe tin nhắn"}>
            {playing ? <IconPause /> : <IconPlay />}
          </button>
          <div
            className="bar"
            role="slider"
            tabIndex={0}
            aria-label="Vị trí đang nghe"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(time)}
            aria-valuetext={fmt(time)}
            onPointerDown={seek}
            onKeyDown={(e) => {
              const el = audio.current;
              if (!el) return;
              if (e.key === "ArrowRight") el.currentTime = Math.min(duration, el.currentTime + 5);
              if (e.key === "ArrowLeft") el.currentTime = Math.max(0, el.currentTime - 5);
            }}
          >
            <span className="fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="time">{fmt(playing || time ? time : duration)}</span>
        </div>
        <audio
          ref={audio}
          src={voice.src}
          preload="metadata"
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => {
            setPlaying(false);
            setTime(0);
          }}
        />
      </div>
    </li>
  );
}

/** Tin nhắn giọng nói (group_audio1 / group_audio2), dạng khung chat */
export default function Voices({ voices }: { voices: Voice[] }) {
  const [active, setActive] = useState<number | null>(null);

  return (
    <section className="voices">
      <div className="wrap">
        <div className="head">
          <h2 className="ttl">Nghe giọng nhau</h2>
        </div>
        <ul className="list">
          {voices.map((v, i) => (
            <VoiceNote key={i} voice={v} active={active === i} onPlay={() => setActive(i)} />
          ))}
        </ul>
      </div>
    </section>
  );
}
