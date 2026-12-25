
/**
 * Popup "Our Song" — điều khiển SoundCloud Widget ẩn (#sc-player).
 *
 * Trạng thái phát chỉ do NGƯỜI DÙNG quyết định (`wantPlay`):
 * - SoundCloud hay tự bắn PLAY ngay sau READY dù auto_play=false. Trước đây code chỉ chặn trong 100ms đầu,
 *   máy chậm thì lọt qua → giao diện tưởng đang phát, cú bấm Play đầu tiên lại thành Pause.
 *   Giờ mọi PLAY không do người dùng yêu cầu đều bị pause lại và không đổi giao diện.
 * - Bấm Play khi widget chưa READY: ghi nhớ, READY xong sẽ tự phát.
 * - Mở popup (#toggle-sound) là phát luôn; chỉ nút Pause mới dừng nhạc (đóng popup nhạc vẫn chạy).
 *
 * Tải nhanh trên mạng chậm:
 * - File này được nạp trong luồng riêng cùng api.js (xem CoupleCardPage), không chờ jQuery/ảnh/window.load.
 * - Iframe tải ngay từ HTML (song song với trang). SoundCloud chỉ bắn READY 1 lần, nên nếu iframe đã sẵn sàng
 *   trước khi file này chạy thì READY bị lỡ (trước đây kẹt "Đang tải" mãi trên mạng chậm). Vì vậy ngoài READY,
 *   còn hỏi thẳng widget (getCurrentSound): iframe đã sẵn sàng thì nó trả lời ngay → coi như READY.
 */
(function () {
  var iframeMp3 = document.getElementById("sc-player");
  if (!iframeMp3 || !window.SC || !document.querySelector(".music-wrapper")) return;
  (function () {
    var widgetMp3 = SC.Widget(iframeMp3);
    var btnMp3 = document.getElementById("toggle-sound");
    var btnBackMp3 = document.getElementById("btn-back");
    var playPauseBtn = document.getElementById("play-pause-btn");
    var playIcon = document.getElementById("playIcon");
    var pauseIcon = document.getElementById("pauseIcon");
    var titleMp3 = document.getElementById("music-title");
    var canvas = document.getElementById("waveform-canvas");
    var ctx = canvas ? canvas.getContext("2d") : null;
    var wrapperMp3 = document.querySelector(".music-wrapper");
    var timeCurrent = document.getElementById("music-current");
    var timeDuration = document.getElementById("music-duration");

    var isReady = false; // widget đã READY
    var wantPlay = false; // người dùng muốn phát
    var isPlaying = false; // đang phát thật (theo sự kiện của widget)
    var durationMp3 = 0;
    var progressPercent = 0;
    var waveformData = null;

    /* =========================
       Giao diện
    ========================= */
    function fmtTime(ms) {
      var s = Math.max(0, Math.floor((ms || 0) / 1000));
      return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    }

    function setTime(ms) {
      if (timeCurrent) timeCurrent.textContent = fmtTime(ms);
    }

    function renderState() {
      var showPause = wantPlay; // phản hồi ngay khi bấm, kể cả lúc đang tải
      if (playIcon && pauseIcon) {
        playIcon.style.display = showPause ? "none" : "block";
        pauseIcon.style.display = showPause ? "block" : "none";
      }
      wrapperMp3.classList.toggle("is-playing", isPlaying);
      wrapperMp3.classList.toggle("is-loading", wantPlay && !isPlaying);
    }

    /* =========================
       Waveform
    ========================= */
    function drawWaveform(waveData, percent) {
      if (!canvas || !ctx || !waveData) return;

      var rect = canvas.getBoundingClientRect();
      // popup đang ẩn → canvas chưa có kích thước, vẽ lại khi mở
      if (!rect.width || !rect.height) return;

      var dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var width = rect.width;
      var height = rect.height;
      var gap = 2;
      var barWidth = width / waveData.length - gap;

      ctx.clearRect(0, 0, width, height);

      waveData.forEach(function (value, index) {
        var barHeight = Math.max(0.05, value) * height * 0.9;
        var x = index * (barWidth + gap);
        var y = (height - barHeight) / 2;
        var isPlayed = (index / waveData.length) * 100 <= (percent || 0);

        if (isPlayed) {
          var gradient = ctx.createLinearGradient(x, y, x, y + barHeight);
          gradient.addColorStop(0, "#F5A3A5");
          gradient.addColorStop(1, "#F75673");
          ctx.fillStyle = gradient;
        } else {
          ctx.fillStyle = "rgba(247, 86, 115, 0.16)";
        }

        var radius = Math.min(barWidth / 2, 2);
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + barWidth - radius, y);
        ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + radius);
        ctx.lineTo(x + barWidth, y + barHeight - radius);
        ctx.quadraticCurveTo(x + barWidth, y + barHeight, x + barWidth - radius, y + barHeight);
        ctx.lineTo(x + radius, y + barHeight);
        ctx.quadraticCurveTo(x, y + barHeight, x, y + barHeight - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
        ctx.fill();
      });
    }

    function redraw() {
      drawWaveform(waveformData, progressPercent);
    }

    function createFallbackWaveform() {
      waveformData = [];
      for (var i = 0; i < 64; i++) {
        var value =
          0.4 +
          Math.sin(i * 0.15) * 0.3 +
          Math.sin(i * 0.4) * 0.2 +
          Math.sin(i * 0.8) * 0.15 +
          (Math.random() - 0.5) * 0.3 +
          Math.sin(i * 0.05) * 0.2;
        waveformData.push(Math.max(0.1, Math.min(1, value)));
      }
      redraw();
    }

    function loadWaveform(sound) {
      if (!sound || !sound.waveform_url) {
        createFallbackWaveform();
        return;
      }

      fetch(sound.waveform_url)
        .then(function (response) {
          if (!response.ok) throw new Error("Network response was not ok");
          return response.json();
        })
        .then(function (data) {
          var samples = data.samples || data.height || [];
          if (!samples.length) throw new Error("No samples in waveform data");

          var targetBars = 64;
          var step = Math.max(1, Math.floor(samples.length / targetBars));
          var maxValue = Math.max.apply(Math, samples) || 1;

          waveformData = [];
          for (var i = 0; i < samples.length && waveformData.length < targetBars; i += step) {
            waveformData.push(samples[i] / maxValue);
          }
          redraw();
        })
        .catch(function () {
          createFallbackWaveform();
        });
    }

    /* =========================
       Điều khiển
    ========================= */
    function play() {
      wantPlay = true;
      renderState();
      if (isReady) widgetMp3.play();
    }

    function pause() {
      wantPlay = false;
      renderState();
      if (isReady) widgetMp3.pause();
    }

    function openPlayer() {
      wrapperMp3.classList.add("show");
      // mở popup là phát luôn (cú bấm #toggle-sound là thao tác của người dùng nên trình duyệt cho phép)
      if (!wantPlay) play();
      // canvas chỉ có kích thước khi popup hiện
      requestAnimationFrame(redraw);
    }

    // đóng popup KHÔNG dừng nhạc — chỉ nút Pause mới dừng
    function closePlayer() {
      wrapperMp3.classList.remove("show");
    }

    /* =========================
       Sự kiện widget
    ========================= */
    // gọi 1 lần duy nhất, dù đến từ READY hay từ lần hỏi thẳng widget
    function markReady(sound) {
      if (isReady) return;
      isReady = true;

      if (sound) titleMp3.textContent = sound.title || "Bài hát của chúng mình";
      loadWaveform(sound);

      widgetMp3.getDuration(function (d) {
        durationMp3 = d;
        if (timeDuration) timeDuration.textContent = fmtTime(d);
      });

      // người dùng đã bấm Play trong lúc đang tải
      if (wantPlay) widgetMp3.play();
      else widgetMp3.pause();
    }

    widgetMp3.bind(SC.Widget.Events.READY, function () {
      widgetMp3.getCurrentSound(markReady);
    });

    // iframe có thể đã READY trước khi file này chạy → hỏi thẳng
    widgetMp3.getCurrentSound(function (sound) {
      if (sound) markReady(sound);
    });

    widgetMp3.bind(SC.Widget.Events.PLAY, function () {
      // PLAY tự phát (không do người dùng) → dừng lại, không đổi giao diện
      if (!wantPlay) {
        widgetMp3.pause();
        return;
      }
      isPlaying = true;
      renderState();
    });

    widgetMp3.bind(SC.Widget.Events.PAUSE, function () {
      isPlaying = false;
      renderState();
    });

    widgetMp3.bind(SC.Widget.Events.FINISH, function () {
      wantPlay = false;
      isPlaying = false;
      progressPercent = 0;
      setTime(0);
      redraw();
      renderState();
      widgetMp3.seekTo(0);
    });

    widgetMp3.bind(SC.Widget.Events.PLAY_PROGRESS, function (e) {
      if (!wantPlay) return;
      progressPercent = e.relativePosition * 100;
      setTime(e.currentPosition);
      redraw();
    });

    widgetMp3.bind(SC.Widget.Events.ERROR, function (error) {
      console.error("SoundCloud error:", error);
      wantPlay = false;
      isPlaying = false;
      renderState();
      titleMp3.textContent = "Không thể tải bài hát, vui lòng thử lại sau";
    });

    /* =========================
       Sự kiện người dùng
    ========================= */
    btnMp3.addEventListener("click", function () {
      if (wrapperMp3.classList.contains("show")) closePlayer();
      else openPlayer();
    });

    btnBackMp3.addEventListener("click", closePlayer);

    playPauseBtn.addEventListener("click", function () {
      if (wantPlay) pause();
      else play();
    });

    if (canvas) {
      canvas.addEventListener("click", function (e) {
        if (!isReady || !durationMp3) return;
        var rect = canvas.getBoundingClientRect();
        var percent = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        widgetMp3.seekTo(percent * durationMp3);
        progressPercent = percent * 100;
        setTime(percent * durationMp3);
        redraw();
      });
    }

    // bấm ra vùng nền để đóng
    wrapperMp3.addEventListener("click", function (e) {
      if (e.target === wrapperMp3) closePlayer();
    });

    document.addEventListener("keydown", function (e) {
      if (!wrapperMp3.classList.contains("show")) return;
      if (e.code === "Space") {
        e.preventDefault();
        playPauseBtn.click();
      }
      if (e.code === "Escape") closePlayer();
    });

    window.addEventListener("resize", redraw);
  })();
})();
