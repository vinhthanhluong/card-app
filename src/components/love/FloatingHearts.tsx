import { IconHeart } from "./icons";

const COLORS = ["#ff8fb1", "#efc7d0", "#d8b46a", "#c93f69", "#ffd6e0"];

/** Tim bay lên chậm trong nền. Thông số cố định theo index (không random) để server/client khớp nhau. */
export default function FloatingHearts({ count = 16 }: { count?: number }) {
  return (
    <div className="hearts" aria-hidden>
      {Array.from({ length: count }, (_, i) => {
        const style = {
          "--x": `${(i * 37 + 7) % 100}%`,
          "--s": `${12 + ((i * 7) % 20)}px`,
          "--d": `${11 + ((i * 5) % 9)}s`,
          "--delay": `${-((i * 1.7) % 14)}s`,
          "--c": COLORS[i % COLORS.length],
        } as React.CSSProperties;
        return (
          <i key={i} style={style}>
            <IconHeart />
          </i>
        );
      })}
    </div>
  );
}
