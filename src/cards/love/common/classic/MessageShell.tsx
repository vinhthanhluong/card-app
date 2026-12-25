"use client";

import type { ReactNode } from "react";
import { usePanels } from "./panels";

/**
 * Khung panel lời nhắn dùng chung theme 1/2 (mở từ nút thư trên header): tự cuộn bên trong, nút "quay lại" để đóng.
 * `className`: class thêm của theme (vd t1).
 */
export default function MessageShell({ className = "", children }: { className?: string; children: ReactNode }) {
  const { panel, close } = usePanels();
  return (
    <div className={`imessage efftype1 ${className}${panel === "message" ? " active" : ""}`}>
      <div className="imess-wrap efftype1-wrap">
        <div className="imess-close" role="button" tabIndex={0} onClick={close}>
          quay lại
        </div>
        {children}
      </div>
    </div>
  );
}
