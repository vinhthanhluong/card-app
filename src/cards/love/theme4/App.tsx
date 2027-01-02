"use client";

import { useEffect, useRef, useState } from "react";
import { lockBody } from "@/cards/shared/scrollLock";
import type { Theme4Data } from "./data";
import Album from "./screens/Album";
import Cover from "./screens/Cover";
import Letter from "./screens/Letter";
import Mailbox from "./screens/Mailbox";
import Main from "./screens/Main";
import Player from "./screens/Player";
import Story from "./screens/Story";
import { NavProvider, useNav, type Screen } from "./ui";

type At = (i: number) => Theme4Data["photos"][number];

/**
 * Một lớp màn hình phủ lên trang chính (cuộn riêng). Vào: hiện dần; đóng (`leaving`): mờ dần rồi mới gỡ.
 * Màn bị phủ thì ẩn khỏi trình đọc màn hình.
 */
function Layer({ screen, top, leaving, onGone, children }: { screen: Screen; top: boolean; leaving: boolean; onGone: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (top && !leaving) ref.current?.focus({ preventScroll: true });
  }, [top, leaving]);
  return (
    <div
      ref={ref}
      className="t4-layer"
      data-screen={screen}
      data-top={(top && !leaving) || undefined}
      data-leaving={leaving || undefined}
      inert={!top || leaving}
      tabIndex={-1}
      onAnimationEnd={(e) => {
        if (leaving && e.target === e.currentTarget) onGone();
      }}
    >
      {children}
    </div>
  );
}

/** Album: bìa (cuộn phim) phủ lên trên — kéo bìa lên (hoặc bấm nút) để lộ album bên dưới, như theme 1, 2 */
function AlbumScreen({ data, photoAt }: { data: Theme4Data; photoAt: At }) {
  const [cover, setCover] = useState(true);
  const wrap = useRef<HTMLDivElement>(null);

  return (
    <div ref={wrap} className="t4-albumwrap" data-cover={cover || undefined}>
      {/* album chỉ dùng ảnh album (ACF love_theme4_album): khung nào thiếu ảnh thì ẩn, không lấy ảnh khác bù */}
      <Album data={data} photoAt={(i) => data.album[i] ?? null} />
      {cover ? (
        <Cover
          data={data}
          photoAt={photoAt}
          onPull={(p, dragging) => {
            const el = wrap.current;
            if (!el) return;
            el.style.setProperty("--pull", String(p));
            el.toggleAttribute("data-dragging", dragging);
          }}
          onOpen={() => setCover(false)}
        />
      ) : null}
    </div>
  );
}

function Screens({ data }: { data: Theme4Data }) {
  const { stack, closing, closed } = useNav();
  const photoAt: At = (i) => (data.photos.length ? data.photos[i % data.photos.length] : null);

  // có màn phủ → khoá cuộn trang chính
  const open = stack.length > 0;
  useEffect(() => (open ? lockBody() : undefined), [open]);

  const render = (s: Screen) => {
    switch (s) {
      case "album":
        return <AlbumScreen data={data} photoAt={photoAt} />;
      case "story":
        return <Story data={data} photoAt={photoAt} />;
      case "mailbox":
        return <Mailbox data={data} photoAt={photoAt} />;
      case "letter":
        return data.letter ? <Letter letter={data.letter} kind="letter" hasReply={Boolean(data.reply)} bg={photoAt(3)} /> : null;
      case "reply":
        return data.reply ? <Letter letter={data.reply} kind="reply" hasReply bg={photoAt(3)} /> : null;
      case "player":
        return <Player cover={photoAt(0)} track={data.track} />;
    }
  };

  // màn đang mở + màn đang chạy hiệu ứng đóng, theo đúng thứ tự chồng (key giữ nguyên → không dựng lại)
  const layers = [...stack.map((screen, at) => ({ screen, at, leaving: false })), ...closing.map((c) => ({ ...c, leaving: true }))].sort((a, b) => a.at - b.at);

  return (
    <>
      <div inert={open} aria-hidden={open || undefined}>
        <Main data={data} photoAt={photoAt} />
      </div>
      {layers.map(({ screen, at, leaving }) => (
        <Layer key={`${screen}-${at}`} screen={screen} top={at === stack.length - 1} leaving={leaving} onGone={() => closed(at)}>
          {render(screen)}
        </Layer>
      ))}
    </>
  );
}

/** Theme 4 "Mùa sóng": trang chính + các màn phụ mở chồng lên (album, dấu mốc, thư, nhạc) */
export default function Theme4App({ data }: { data: Theme4Data }) {
  return (
    <NavProvider>
      <Screens data={data} />
    </NavProvider>
  );
}
