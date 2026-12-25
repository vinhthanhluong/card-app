/** Các SVG dùng lại nhiều lần trong card */

const HEART_PATH =
  "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";

export function DecorativeHearts() {
  return (
    <div className="decorative-hearts">
      {[1, 2, 3, 4].map((n) => (
        <svg key={n} className={`heart-deco heart-${n}`} viewBox="0 0 24 24" fill="currentColor">
          <path d={HEART_PATH} />
        </svg>
      ))}
    </div>
  );
}

export function MusicNote() {
  return (
    <div className="music-note">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
      </svg>
    </div>
  );
}

/** 4 trái tim nhỏ dùng trong các nút "Xem kỉ niệm", "Đếm ngày yêu" */
export function Hearts() {
  return (
    <>
      <span className="heart">♥</span>
      <span className="heart">♥</span>
      <span className="heart">♥</span>
      <span className="heart">♥</span>
    </>
  );
}
