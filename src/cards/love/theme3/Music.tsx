"use client";

import { useMusic } from "@/cards/shared/music";
import { IconNote } from "./icons";

/**
 * Nút đĩa than bật/tắt nhạc nền (quay khi đang phát). Phần chạy nhạc: <MusicProvider> (shared/music.tsx)
 * bọc ngoài LockGate trong index.tsx; nút này nằm trong LockGate vì cần css theme.
 */
export default function MusicToggle() {
  const m = useMusic();
  if (!m) return null;
  const on = m.playing;

  return (
    <div className="music" data-on={on}>
      <button
        type="button"
        className="toggle"
        aria-pressed={on}
        aria-label={on ? "Tắt nhạc" : "Bật nhạc"}
        title={on ? "Tắt nhạc" : "Bật nhạc"}
        onClick={() => (on ? m.pause() : m.play())}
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
    </div>
  );
}
