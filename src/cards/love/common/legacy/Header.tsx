import { preconnect, preload } from "react-dom";
import { imgUrl, list } from "@/cards/shared/acf";
import type { LoveCard } from "../../types";
import { DecorativeHearts, MusicNote } from "./icons";

const ICON_PLUS =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cline x1='12' y1='5' x2='12' y2='19'%3E%3C/line%3E%3Cline x1='5' y1='12' x2='19' y2='12'%3E%3C/line%3E%3C/svg%3E";

export default function Header({ card }: { card: LoveCard }) {
  const { acf } = card;
  const musicLink = acf.id_music;
  const wrapperClass = musicLink ? "col3" : "";

  return (
    <header id="header">
      <div className="container">
        <h1>{card.title}</h1>
        <div className={`hd-wrapper ${wrapperClass}`}>
          <button className="hicon hd-toggle" id="toggleBtn">
            <img src={ICON_PLUS} alt="menu" />
          </button>
          <div className="hicon hd-album">
            <img src="/cards/love/images/ic-album.svg" alt="album" />
          </div>
          <div className="hicon hd-mail">
            <img src="/cards/love/images/ic-mail.svg" alt="mail" />
          </div>
          {musicLink ? (
            <button id="toggle-sound" className="hicon hd-sound">
              <img id="sound-icon" src="/cards/love/images/ic-volume.svg" alt="volume" />
            </button>
          ) : null}
        </div>
      </div>

      {musicLink ? <MusicPlayer card={card} musicLink={musicLink} /> : null}
    </header>
  );
}

/* ============================== Music (SoundCloud) ============================== */
/* id/class dùng bởi /cards/love/js/page/mp3.js: sc-player, btn-back, music-artwork, music-title,
   waveform-canvas, play-pause-btn, playIcon, pauseIcon, music-current, music-duration */
function MusicPlayer({ card, musicLink }: { card: LoveCard; musicLink: string }) {
  const embedUrl = `https://w.soundcloud.com/player/?url=${encodeURIComponent(musicLink)}&auto_play=false`;

  // Script nhạc chỉ được chèn sau khi React hydrate (LegacyScripts). Báo trình duyệt tải trước từ lúc đọc HTML,
  // ưu tiên cao, để không phải giành băng thông với ảnh; mở sẵn kết nối tới các host của widget SoundCloud.
  preconnect("https://w.soundcloud.com");
  preconnect("https://widget.sndcdn.com");
  preconnect("https://api-widget.soundcloud.com");
  preload("https://w.soundcloud.com/player/api.js", { as: "script", fetchPriority: "high" });
  preload("/cards/love/js/page/mp3.js", { as: "script", fetchPriority: "high" });

  const firstImage = imgUrl(list(card.acf.gallery_images)[0]);

  return (
    <div className="music-wrapper">
      <iframe
        id="sc-player"
        width="100%"
        height="166"
        scrolling="no"
        frameBorder="no"
        allow="autoplay; encrypted-media"
        style={{ display: "none" }}
        src={embedUrl}
      ></iframe>

      <p className="btn-back" id="btn-back">
        quay lại
      </p>

      {/* tim trang trí phủ cả .music-wrapper, không bị .box-music (max 420px) giới hạn */}
      <DecorativeHearts />

      <div className="box-music">
        <div className="custom-player">
          <div className="music-head">
            <p className="music-eyebrow">Bài hát của chúng mình</p>
            <p className="music-script">Our Song</p>
          </div>

          <div className="music-avatar">
            <div className="music-disc">
              <img id="music-artwork" src={firstImage} alt="" />
            </div>
          </div>

          <div className="music-info">
            <p id="music-title" className="music-title">
              Đang tải, đợi tí nhé...
            </p>

            <div className="music-controls">
              <div className="progress-bar-wrapper">
                <canvas id="waveform-canvas"></canvas>
                <div id="progress" className="progress"></div>
              </div>
              <div className="music-time">
                <span id="music-current">0:00</span>
                <span id="music-duration">0:00</span>
              </div>
              <div className="controls-row">
                <MusicNote />
                <button className="play-pause-btn" id="play-pause-btn" aria-label="Phát / tạm dừng">
                  <svg id="playIcon" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  <svg id="pauseIcon" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" style={{ display: "none" }}>
                    <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                  </svg>
                </button>
                <MusicNote />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
