import type { CoupleCard } from "@/lib/wp";
import { imgUrl, list } from "@/lib/wp";
import { DecorativeHearts, MusicNote } from "./icons";

const ICON_PLUS =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cline x1='12' y1='5' x2='12' y2='19'%3E%3C/line%3E%3Cline x1='5' y1='12' x2='19' y2='12'%3E%3C/line%3E%3C/svg%3E";
const ICON_MIC =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z'%3E%3C/path%3E%3Cpath d='M19 10v2a7 7 0 0 1-14 0v-2'%3E%3C/path%3E%3Cline x1='12' y1='19' x2='12' y2='23'%3E%3C/line%3E%3Cline x1='8' y1='23' x2='16' y2='23'%3E%3C/line%3E%3C/svg%3E";

export default function CardHeader({ card }: { card: CoupleCard }) {
  const { acf } = card;
  const recordLink = acf.id_record;
  const musicLink = acf.id_music;

  let wrapperClass = "";
  if (recordLink && musicLink) wrapperClass = "col4";
  else if (recordLink || musicLink) wrapperClass = "col3";

  return (
    <header id="header">
      <div className="container">
        <h1>{card.title}</h1>
        <div className={`hd-wrapper ${wrapperClass}`}>
          <button className="hicon hd-toggle" id="toggleBtn">
            <img src={ICON_PLUS} alt="menu" />
          </button>
          <div className="hicon hd-album">
            <img src="/card-cp/images/ic-album.svg" alt="album" />
          </div>
          <div className="hicon hd-mail">
            <img src="/card-cp/images/ic-mail.svg" alt="mail" />
          </div>
          {musicLink ? (
            <button id="toggle-sound" className="hicon hd-sound">
              <img id="sound-icon" src="/card-cp/images/ic-volume.svg" alt="volume" />
            </button>
          ) : null}
          {recordLink ? (
            <div className="hicon hd-record" id="toggle-record">
              <img src={ICON_MIC} alt="record" />
            </div>
          ) : null}
        </div>
      </div>

      {recordLink ? <RecordPopup card={card} /> : null}
      {musicLink ? <MusicPlayer card={card} musicLink={musicLink} /> : null}
    </header>
  );
}

/* ============================== Record ============================== */
function RecordPopup({ card }: { card: CoupleCard }) {
  const { acf } = card;
  const audio1 = acf.group_audio1?.audio_upload_1 || null;
  const audio2 = acf.group_audio2?.audio_upload_2 || null;

  return (
    <div id="record-wrapper" className="record-wrapper">
      <div className="record-scroll">
        <p className="btn-back" id="btn-back2">
          quay lại
        </p>
        <div className="popup-record">
          <DecorativeHearts />
          {audio1 ? (
            <AudioCard
              num={1}
              src={audio1}
              avatar={imgUrl(acf.male?.avatar)}
              title={acf.group_audio1?.title_audio1}
              subtitle={acf.group_audio1?.sub_audio1}
            />
          ) : null}
          {audio2 ? (
            <>
              {/* Love Transfer Divider */}
              <div className="love-transfer">
                <div className="face face-left">
                  <div className="smile"></div>
                </div>
                <div className="transfer-line">
                  <div className="flying-heart"></div>
                  <div className="sparkle sparkle-1"></div>
                  <div className="sparkle sparkle-2"></div>
                  <div className="sparkle sparkle-3"></div>
                </div>
                <div className="face face-right">
                  <div className="smile"></div>
                </div>
              </div>
              <AudioCard
                num={2}
                src={audio2}
                avatar={imgUrl(acf.female?.avatar)}
                title={acf.group_audio2?.title_audio2}
                subtitle={acf.group_audio2?.sub_audio2}
              />
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function AudioCard(props: { num: 1 | 2; src: string; avatar: string; title?: string; subtitle?: string }) {
  const id = `audio${props.num}`;
  return (
    <div className="record-card">
      <div className="record-header">
        <div className="record-avatar">
          <img src={props.avatar} alt="avatar" />
        </div>
        <div className="record-title">{props.title}</div>
        <div className="record-subtitle">{props.subtitle}</div>
      </div>
      <div className="custom-audio-player">
        <audio id={id} src={props.src}></audio>
        <div className="audio-controls">
          {/* sự kiện click được gắn trong /card-cp/js/page/record.js qua data-audio-* */}
          <button className="play-pause-btn" data-audio-play={id}>
            <svg className="play-icon" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
            <svg className="pause-icon" style={{ display: "none" }} viewBox="0 0 24 24">
              <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
            </svg>
          </button>
          <div className="audio-progress-container">
            <div className="progress-bar" data-audio-seek={id}>
              <div className="progress-fill" id={`progress${props.num}`}></div>
            </div>
            <div className="audio-times">
              <span id={`current-time${props.num}`}>0:00</span>
              <span id={`duration${props.num}`}>0:00</span>
            </div>
          </div>
          <div className="volume-control">
            <button className="volume-btn" data-audio-mute={id}>
              <svg className="volume-icon" viewBox="0 0 24 24">
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
              </svg>
              <svg className="mute-icon" style={{ display: "none" }} viewBox="0 0 24 24">
                <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================== Music (SoundCloud) ============================== */
function MusicPlayer({ card, musicLink }: { card: CoupleCard; musicLink: string }) {
  const embedUrl = `https://w.soundcloud.com/player/?url=${encodeURIComponent(musicLink)}&auto_play=false`;
  const firstImage = imgUrl(list(card.acf.gallery_images)[0]);

  return (
    <div className="music-wrapper">
      <iframe
        id="sc-player"
        width="100%"
        height="166"
        scrolling="no"
        frameBorder="no"
        allow="autoplay"
        style={{ display: "none" }}
        src={embedUrl}
      ></iframe>

      <p className="btn-back" id="btn-back">
        quay lại
      </p>

      <div className="box-music">
        <DecorativeHearts />
        <div className="custom-player">
          <div className="music-avatar">
            <img id="music-artwork" src={firstImage} alt="thumb" />
          </div>
          <div className="music-info">
            <p id="music-title" className="music-title">
              Đang tải, đợi tí nhé...
            </p>
            <p id="music-artist" className="music-artist">
              ...
            </p>
            <div className="music-controls">
              <div className="progress-bar-wrapper">
                <canvas id="waveform-canvas"></canvas>
                <div id="progress" className="progress"></div>
              </div>
              <div className="controls-row">
                <MusicNote />
                <button className="play-pause-btn" id="play-pause-btn">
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
