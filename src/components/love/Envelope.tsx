"use client";

import { useEffect, useRef, useState } from "react";
import { IconHeart } from "./icons";

type State = "closed" | "opening" | "read";

/** Phong thư niêm phong: chạm con dấu → nắp mở, thư trượt lên, rồi hiện lá thư đầy đủ */
export default function Envelope({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>("closed");
  const paper = useRef<HTMLDivElement>(null);

  const open = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setState("read");
      return;
    }
    setState("opening");
    window.setTimeout(() => setState("read"), 1600);
  };

  useEffect(() => {
    if (state === "read") paper.current?.focus({ preventScroll: true });
  }, [state]);

  return (
    <div className="post" data-state={state}>
      {state !== "read" ? (
        <>
          <div className="env">
            <div className="back" />
            <div className="peek" />
            <div className="front" />
            <div className="flap" />
            <button type="button" className="seal" onClick={open} aria-label="Mở thư" disabled={state === "opening"}>
              <IconHeart />
            </button>
          </div>
          <p className="hint">Chạm vào con dấu để mở thư</p>
        </>
      ) : null}
      <div className="paper" ref={paper} tabIndex={-1} hidden={state !== "read"}>
        {children}
      </div>
    </div>
  );
}
