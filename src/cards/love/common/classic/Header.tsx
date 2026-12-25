"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { usePanels } from "./panels";
import MusicPlayer from "./MusicPlayer";

const ICON_PLUS =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cline x1='12' y1='5' x2='12' y2='19'%3E%3C/line%3E%3Cline x1='5' y1='12' x2='19' y2='12'%3E%3C/line%3E%3C/svg%3E";

/**
 * Vị trí các nút con xoè ra quanh nút +, chia đều trên cung phần tư trái-dưới.
 * 2 nút: cung hẹp hơn, bán kính nhỏ hơn để 2 nút gần nhau.
 */
function fanPositions(count: number) {
  const [radius, start, end] = count === 2 ? [70, 190, 260] : [85, 180, 270];
  const step = count > 1 ? (end - start) / (count - 1) : 0;
  return Array.from({ length: count }, (_, i) => {
    const a = ((start + step * i) * Math.PI) / 180;
    return { x: Math.cos(a) * radius, y: -Math.sin(a) * radius };
  });
}

export default function Header({ title, musicUrl, artwork }: { title: string; musicUrl?: string; artwork?: string }) {
  const { panel, open } = usePanels();
  const [menu, setMenu] = useState(false);
  const [music, setMusic] = useState(false);

  // menu đang mở: bấm ra ngoài thì đóng
  useEffect(() => {
    if (!menu) return;
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element | null)?.closest?.(".hd-wrapper")) setMenu(false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [menu]);

  const buttons = [
    { cls: "hd-album", icon: "ic-album.svg", label: "album", onClick: () => open("album") },
    { cls: "hd-mail", icon: "ic-mail.svg", label: "mail", onClick: () => open("message") },
    ...(musicUrl ? [{ cls: "hd-sound", icon: "ic-volume.svg", label: "volume", onClick: () => setMusic((m) => !m) }] : []),
  ];
  const pos = fanPositions(buttons.length);

  return (
    <header id="header" className={panel === "memory" ? "hidden" : undefined}>
      <div className="container">
        <h1>{title}</h1>
        <div className={`hd-wrapper ${musicUrl ? "col3" : ""}`}>
          <button type="button" className={`hicon hd-toggle${menu ? " active" : ""}`} id="toggleBtn" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
            <img src={ICON_PLUS} alt="menu" />
          </button>
          {buttons.map((b, i) => {
            // nút xoè ra lần lượt cách nhau 50ms, thu vào cách nhau 30ms
            const style: CSSProperties = {
              transitionDelay: `${i * (menu ? 50 : 30)}ms`,
              transform: menu ? `translate(${pos[i].x}px, ${pos[i].y}px)` : undefined,
            };
            return (
              <button
                type="button"
                key={b.cls}
                id={b.cls === "hd-sound" ? "toggle-sound" : undefined}
                className={`hicon ${b.cls}${menu ? " show" : ""}`}
                style={style}
                tabIndex={menu ? 0 : -1}
                onClick={b.onClick}
              >
                <img src={`/cards/love/images/${b.icon}`} alt={b.label} />
              </button>
            );
          })}
        </div>
      </div>

      {musicUrl ? <MusicPlayer url={musicUrl} artwork={artwork} open={music} onClose={() => setMusic(false)} /> : null}
    </header>
  );
}
