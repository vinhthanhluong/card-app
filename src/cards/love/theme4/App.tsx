"use client";

import { useEffect, useRef } from "react";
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

/** Một lớp màn hình phủ lên trang chính (cuộn riêng); màn bị phủ thì ẩn khỏi trình đọc màn hình */
function Layer({ screen, top, children }: { screen: Screen; top: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (top) ref.current?.focus({ preventScroll: true });
  }, [top]);
  return (
    <div ref={ref} className="t4-layer" data-screen={screen} data-top={top || undefined} inert={!top} tabIndex={-1}>
      {children}
    </div>
  );
}

function Screens({ data }: { data: Theme4Data }) {
  const { stack } = useNav();
  const photoAt = (i: number) => (data.photos.length ? data.photos[i % data.photos.length] : null);

  // có màn phủ → khoá cuộn trang chính
  const open = stack.length > 0;
  useEffect(() => (open ? lockBody() : undefined), [open]);

  const render = (s: Screen) => {
    switch (s) {
      case "cover":
        return <Cover data={data} photoAt={photoAt} />;
      case "album":
        return <Album data={data} photoAt={(i) => data.album[i] ?? photoAt(i)} />;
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

  return (
    <>
      <div inert={open} aria-hidden={open || undefined}>
        <Main data={data} photoAt={photoAt} />
      </div>
      {stack.map((s, i) => (
        <Layer key={`${s}-${i}`} screen={s} top={i === stack.length - 1}>
          {render(s)}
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
