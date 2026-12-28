"use client";

import { createContext, use, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { afterPageLoad } from "@/cards/shared/idle";

/**
 * Trạng thái các panel của khung theme 1/2: chỉ mở 1 panel một lúc.
 * - album: mở kèm bìa (album-bg) phủ lên; trong lúc bìa còn, trang chính + album bị ghim (không cuộn được).
 *   Kéo bìa đi → bỏ ghim, cuộn về chỗ cũ, album cuộn theo trang (#main cao bằng album).
 * - message / counter: panel tự cuộn bên trong, #main được đẩy lên trên.
 * - memory: modal toàn màn hình, ẩn header.
 */
export type Panel = "album" | "message" | "counter" | "memory";
type Cover = "idle" | "on" | "gone";

type Ctx = {
  panel: Panel | null;
  open: (p: Panel) => void;
  close: () => void;
  /** trạng thái bìa album */
  cover: Cover;
  /** bìa đã kéo đi */
  dropCover: () => void;
  /** vị trí cuộn lúc ghim trang (null = không ghim) */
  pinnedAt: number | null;
};

const PanelCtx = createContext<Ctx | null>(null);

export function usePanels() {
  const ctx = use(PanelCtx);
  if (!ctx) throw new Error("usePanels() phải nằm trong <PanelProvider>");
  return ctx;
}

export function PanelProvider({ children }: { children: ReactNode }) {
  const [panel, setPanel] = useState<Panel | null>(null);
  const [cover, setCover] = useState<Cover>("idle");
  const [pinnedAt, setPinnedAt] = useState<number | null>(null);
  const restoreTo = useRef<number | null>(null);

  const open = useCallback((p: Panel) => {
    setPanel(p);
    if (p === "album") {
      setPinnedAt(window.scrollY);
      setCover("on");
    }
  }, []);

  const close = useCallback(() => {
    setPanel(null);
    setCover("idle");
    setPinnedAt(null);
  }, []);

  const dropCover = useCallback(() => {
    setPinnedAt((y) => {
      restoreTo.current = y;
      return null;
    });
    setCover("gone");
  }, []);

  // bỏ ghim xong (style đã gỡ) → cuộn về đúng chỗ lúc ghim
  useLayoutEffect(() => {
    if (pinnedAt === null && restoreTo.current !== null) {
      window.scrollTo(0, restoreTo.current);
      restoreTo.current = null;
    }
  }, [pinnedAt]);

  const value = useMemo(() => ({ panel, open, close, cover, dropCover, pinnedAt }), [panel, open, close, cover, dropCover, pinnedAt]);
  return <PanelCtx value={value}>{children}</PanelCtx>;
}

/**
 * <main id="main">: khi panel mở thì đẩy lên trên header của trang chính;
 * mở album thì cao bằng album để cả trang cuộn theo album.
 */
export function MainFrame({ children }: { children: ReactNode }) {
  const { panel } = usePanels();
  const ref = useRef<HTMLElement>(null);
  const [albumHeight, setAlbumHeight] = useState<number | null>(null);

  useLayoutEffect(() => {
    if (panel !== "album") return;
    const wrap = ref.current?.querySelector<HTMLElement>(".album .abm-wrap");
    if (!wrap) return;
    // ảnh tải xong làm album cao lên → cập nhật theo
    const ro = new ResizeObserver(() => setAlbumHeight(wrap.offsetHeight));
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [panel]);

  let style: CSSProperties | undefined;
  if (panel === "album") style = { zIndex: 100, height: albumHeight ?? undefined };
  else if (panel === "message" || panel === "counter") style = { zIndex: 100 };

  return (
    <main id="main" ref={ref} style={style}>
      {children}
    </main>
  );
}

/**
 * Các panel ẩn (album, bìa album, lời nhắn, memory) chưa dựng lúc đầu, để ảnh/font của chúng không tranh tải với trang chính.
 * Dựng khi ảnh trang chính tải xong + trình duyệt rảnh, hoặc ngay khi người xem mở một panel.
 */
export function LazyPanels({ children }: { children: ReactNode }) {
  const { panel } = usePanels();
  const [show, setShow] = useState(false);
  // mở panel trước khi kịp dựng: dựng ngay trong lần render này (cùng commit với panel mở)
  if (panel && !show) setShow(true);

  useEffect(() => {
    if (show) return;
    return afterPageLoad(() => setShow(true), { images: true });
  }, [show]);

  return show ? children : null;
}
