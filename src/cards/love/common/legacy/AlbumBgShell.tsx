import type { ReactNode } from "react";

/**
 * Tấm bìa phủ lên album (lib/component/album_bg_card.php) — kéo lên để ẩn (interact.js trong common.js).
 * `variant`: bg_alb1 (theme 2) | bg_alb2 (theme 1) — class dùng trong scss/component/_album.scss.
 */
export default function AlbumBgShell({ variant, hint, children }: { variant: string; hint: string; children: ReactNode }) {
  return (
    <div className={`album-bg efftype1 ${variant}`}>
      {children}
      <div className="album-bg-ctn">
        <span>{hint}</span>
      </div>
    </div>
  );
}
