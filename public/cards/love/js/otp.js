/**
 * OTP mở khóa trái tim (chuyển từ inline script trong otp_card.php)
 * Mã OTP lấy từ data-otp của #otp-overlay.
 */
(function () {
  if (!document.getElementById("otp-overlay")) return;

    const inputs = document.querySelectorAll(".otp-inputs input");
    const buttons = document.querySelectorAll(".otp-keypad .num");
    const delBtn = document.querySelector(".otp-keypad .del");
    const overlay = document.getElementById("otp-overlay");
    const otpBlur = document.querySelector(".otp-blur");
    const otpCard = document.querySelector(".otp-card");
    const heart = document.getElementById('heart');
    const heartLock = document.getElementById('heartLock');
    const fireworksContainer = document.getElementById('fireworks');
    const otpCorrect = String(overlay.dataset.otp || "");
    let currentIndex = 0;
    let scrollPos = 0;

    function lockBody() {
      scrollPos = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollPos}px`;
      document.body.style.left = '0';
      document.body.style.right = '0';
      document.body.style.overflow = 'hidden';
      document.body.style.width = '100%';
    }

    function unlockBody() {
      document.body.style.removeProperty('position');
      document.body.style.removeProperty('top');
      document.body.style.removeProperty('left');
      document.body.style.removeProperty('right');
      document.body.style.removeProperty('overflow');
      document.body.style.removeProperty('width');
      window.scrollTo(0, scrollPos);
    }

    lockBody();
    overlay.classList.add("show");
    gsap.set(otpBlur, { backdropFilter: "blur(0px)", opacity: 0 });
    gsap.to(otpBlur, { backdropFilter: "blur(50px)", opacity: 1, duration: 1.2, ease: "power2.out" });

    function updateLabels() {
      inputs.forEach(i => {
        const w = i.parentElement;
        if (i.value) w.classList.add('show-label');
        else w.classList.remove('show-label');
      });
    }

    function resetInputs() {
      inputs.forEach(i => i.value = "");
      currentIndex = 0;
      updateLabels();
    }

    function createFirework(x, y) {
      const colors = ['#ff004cff', '#ff004cff', '#ff004cff', '#ff004cff'];
      const particles = 40;

      for (let i = 0; i < particles; i++) {
        const firework = document.createElement('div');
        firework.className = 'firework';
        firework.style.left = x + 'px';
        firework.style.top = y + 'px';
        firework.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];

        const angle = (Math.PI * 2 * i) / particles;
        const velocity = 80 + Math.random() * 60;
        const tx = Math.cos(angle) * velocity;
        const ty = Math.sin(angle) * velocity;

        firework.style.setProperty('--tx', tx + 'px');
        firework.style.setProperty('--ty', ty + 'px');

        fireworksContainer.appendChild(firework);

        setTimeout(() => firework.remove(), 1000);
      }
    }

    function launchFireworks() {
      fireworksContainer.classList.add('active');

      // Lấy vị trí của trái tim
      const heartRect = heart.getBoundingClientRect();
      const heartCenterX = heartRect.left + heartRect.width / 2;
      const heartCenterY = heartRect.top + heartRect.height / 2;

      // Bắn pháo hoa xung quanh trái tim (trái, phải, dưới)
      const positions = [
        { x: heartCenterX - 120, y: heartCenterY }, // Trái
        { x: heartCenterX + 120, y: heartCenterY }, // Phải
        { x: heartCenterX - 80, y: heartCenterY + 100 }, // Dưới trái
        { x: heartCenterX + 80, y: heartCenterY + 100 }, // Dưới phải
        { x: heartCenterX, y: heartCenterY + 120 }, // Dưới giữa
        { x: heartCenterX - 150, y: heartCenterY + 60 }, // Trái dưới
        { x: heartCenterX + 150, y: heartCenterY + 60 }, // Phải dưới
      ];

      // Bắn pháo hoa tại các vị trí xung quanh
      positions.forEach((pos, i) => {
        setTimeout(() => {
          const offsetX = (Math.random() - 0.5) * 30;
          const offsetY = (Math.random() - 0.5) * 30;
          createFirework(pos.x + offsetX, pos.y + offsetY);
        }, i * 150);
      });

      setTimeout(() => {
        fireworksContainer.classList.remove('active');
      }, 2500);
    }

    function handleInput(v) {
      if (currentIndex < 4) {
        inputs[currentIndex].value = v;
        currentIndex++;
        updateLabels();
      }
      if (currentIndex === 4) {
        setTimeout(() => {
          let entered = "";
          inputs.forEach(i => entered += i.value);
          if (entered === otpCorrect) {
            // báo cho phần khác (vd nhạc theme 3) biết thiệp đã mở khóa
            window.__cardUnlocked = true;
            document.dispatchEvent(new CustomEvent("card:unlocked"));
            unlockHeart(() => {
              unlockOverlay();
            });
          } else {
            otpCard.classList.add("shake");
            document.getElementById("myText").textContent = "Sai mật mã, hãy thử lại!";
            resetInputs();
            setTimeout(() => otpCard.classList.remove("shake"), 300);
          }
        }, 300);
      }
    }

    function unlockOverlay() {
      const tl = gsap.timeline({ onComplete: unlockBody });
      tl.to(overlay, {
        opacity: 0,
        duration: .8,
        ease: "power2.inOut",
        onComplete: () => {
          overlay.style.visibility = "hidden";
          overlay.classList.remove("show");
        }
      });
      tl.to(otpBlur, {
        delay: 1,
        backdropFilter: "blur(0px)",
        opacity: 0,
        duration: 1,
        ease: "power2.out",
        onComplete: () => {
          otpBlur.style.display = "none";
        }
      }, ">");
    }

    function unlockHeart(callback) {
      // Bắn pháo hoa
      launchFireworks();

      // Mở khóa và rơi
      heartLock.classList.add('unlocked');

      // Trái tim phóng to
      setTimeout(() => {
        heart.classList.add('freed');

        // Đợi animation thực sự kết thúc
        const onDone = () => {
          heart.removeEventListener("animationend", onDone);
          heart.removeEventListener("transitionend", onDone);
          if (typeof callback === "function") callback();
        };

        heart.addEventListener("animationend", onDone);
        heart.addEventListener("transitionend", onDone);
      }, 500);
    }

    buttons.forEach(b => b.addEventListener("click", () => handleInput(b.textContent)));
    delBtn.addEventListener("click", () => {
      if (currentIndex > 0) {
        currentIndex--;
        inputs[currentIndex].value = "";
        updateLabels();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (!overlay.classList.contains("show")) return;
      if (e.key >= '0' && e.key <= '9') {
        handleInput(e.key);
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        if (currentIndex > 0) {
          currentIndex--;
          inputs[currentIndex].value = "";
          updateLabels();
        }
      }
    });
})();
