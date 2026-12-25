import type { ReactNode } from "react";

/**
 * Khung album dùng chung theme 1/2 (bản chuyển từ WP, lib/component/album_card.php):
 * đường SVG chạy theo cuộn (svg.js) + nút đóng (common.js).
 */
/** Màu đường SVG của album */
export const ALBUM_LINE_COLOR = "#fea7af";

export function TrackSvg({ color }: { color: string }) {
  return (
    <div className="svg-container">
      <svg id="trackSVG" width="326" height="2985" viewBox="0 0 326 2985" fill="none" preserveAspectRatio="xMidYMin meet">
        <path
          id="progressPath"
          stroke={color}
          strokeWidth="2"
          className="progress"
          d="M102.987 0.429438C102.987 0.429438 277.433 103.351 315.987 214.929C386.59 419.267 11.8486 459.752 9.48657 675.929C7.13381 891.257 365.797 936.301 303.487 1142.43C269.374 1255.28 225.486 1379.43 104.487 1369.43C43.7415 1364.41 5.35494 1283.47 34.4866 1229.93C52.9863 1195.93 100.486 1134.93 185.486 1197.93C191.412 1202.32 230.32 1240.76 254.986 1282.43C273.289 1313.35 253.195 1396.38 247.987 1431.93C229.159 1560.44 49.8416 1557.96 34.4866 1686.93C15.1827 1849.06 242.38 1864.54 283.987 2022.43C346.92 2261.25 82.4863 2858.93 72.4866 2618.43C70.9399 2581.23 -6.31505 2616.94 0.986576 2580.43C10.4866 2532.93 126.038 2505.67 168.487 2526.43C209.796 2546.63 222.303 2576.87 241.987 2618.43C313.977 2770.43 14.9866 2984.43 14.9866 2984.43"
        />
      </svg>
    </div>
  );
}

export default function AlbumShell({ name, color = ALBUM_LINE_COLOR, children }: { name: string; color?: string; children: ReactNode }) {
  return (
    <div className={`album ${name}`}>
      <div className="abm-wrap">
        <TrackSvg color={color} />
        <div className="abm-close">quay lại</div>
        <div className="abm-wimg">{children}</div>
      </div>
    </div>
  );
}

