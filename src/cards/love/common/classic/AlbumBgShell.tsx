"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { usePanels } from "./panels";

/** Kéo lên quá chừng này (px) thì bìa tự trượt đi hẳn */
const DROP_AT = 40;
const EASE = "cubic-bezier(0.25, 0.46, 0.45, 0.94)";

/**
 * Tấm bìa phủ lên album khi vừa mở — kéo lên để mở album (thay interact.js bằng pointer events).
 * Kéo chưa tới DROP_AT thì bật về chỗ cũ.
 * `variant`: bg_alb1 (theme 2) | bg_alb2 (theme 1) — class dùng trong scss/component/_album.scss.
 */
export default function AlbumBgShell({ variant, hint, children }: { variant: string; hint: string; children: ReactNode }) {
  const { cover, dropCover } = usePanels();
  const drag = useRef<{ id: number; from: number; y: number } | null>(null);
  const timer = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  const move = (el: HTMLElement, y: number, transition = "none") => {
    el.style.transition = transition;
    el.style.transform = `translateY(${y}px)`;
  };

  return (
    <div
      className={`album-bg efftype1 ${variant}${cover === "on" ? " active" : ""}${cover === "gone" ? " hidden" : ""}`}
      style={{ touchAction: "none" }}
      onDragStart={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        if (cover !== "on" || drag.current) return;
        drag.current = { id: e.pointerId, from: e.clientY, y: 0 };
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e.currentTarget, 0);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        // chỉ kéo lên, không kéo xuống thêm
        d.y = Math.min(0, e.clientY - d.from);
        move(e.currentTarget, d.y);
      }}
      onPointerUp={(e) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        drag.current = null;
        const el = e.currentTarget;
        const transition = `transform 0.5s ${EASE}`;
        if (d.y > -DROP_AT) {
          move(el, 0, transition);
          return;
        }
        el.style.transition = transition;
        el.style.transform = "translateY(-100%)";
        timer.current = window.setTimeout(() => {
          // gỡ bìa + bỏ ghim trang trong cùng 1 khung hình rồi mới trả vị trí bìa (đã ẩn) về 0
          flushSync(dropCover);
          move(el, 0);
        }, 400);
      }}
      onPointerCancel={(e) => {
        drag.current = null;
        move(e.currentTarget, 0, `transform 0.5s ${EASE}`);
      }}
    >
      {children}
      <div className="album-bg-ctn">
        <span>{hint}</span>
      </div>
    </div>
  );
}
