
/* =========================================
   PERSONAL.ID — MAIN JAVASCRIPT
   QR CODE GENERATOR REMOVED
   ========================================= */

const PERSONAL_INFO = {
  name: "HeyItsJun",
  bio: "MASARAP ANG KAPE PAG MAY SUSI NG E-TRIKE",
  location: "Malabon",
  email: "enricolumanog1970@gmail.com"
};

const SONG = {
  title: "Always",
  artist: "Daniel Caesar"
};

const byId = (id) => document.getElementById(id);

/* TOAST */

function showToast(message) {
  const toast = byId("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(window.toastTimeout);

  window.toastTimeout = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

/* SAFE INITIALIZATION */

function safeRun(name, callback) {
  try {
    callback();
  } catch (error) {
    console.error("Error in " + name + ":", error);
  }
}

/* PROFILE INFORMATION */

safeRun("profile information", () => {
  if (byId("profileName")) {
    byId("profileName").textContent = PERSONAL_INFO.name;
  }

  if (byId("profileBio")) {
    byId("profileBio").textContent = PERSONAL_INFO.bio;
  }

  if (byId("profileLocation")) {
    byId("profileLocation").textContent = PERSONAL_INFO.location;
  }

  if (byId("emailAddress")) {
    byId("emailAddress").textContent = PERSONAL_INFO.email;
  }

  if (byId("emailButton")) {
    byId("emailButton").href = "mailto:" + PERSONAL_INFO.email;
  }

  if (byId("songTitle")) {
    byId("songTitle").textContent = SONG.title;
  }

  if (byId("songArtist")) {
    byId("songArtist").textContent = SONG.artist;
  }

  if (byId("currentYear")) {
    byId("currentYear").textContent = new Date().getFullYear();
  }
});

/* MUSIC PLAYER */

safeRun("music player", () => {
  const audio = byId("audioPlayer");
  const playButton = byId("playButton");
  const progress = byId("progressBar");
  const currentTime = byId("currentTime");
  const duration = byId("duration");
  const volume = byId("volumeControl");
  const muteButton = byId("muteButton");
  const loopButton = byId("loopButton");
  const backButton = byId("previousButton");
  const forwardButton = byId("nextButton");
  const musicCard = byId("musicCard");
  const equalizer = byId("equalizer");

  if (!audio) return;

  const playIcon = playButton?.querySelector("i");

  function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const remaining = Math.floor(seconds % 60);

    return minutes + ":" + String(remaining).padStart(2, "0");
  }

  function updatePlayState() {
    const playing = !audio.paused && !audio.ended;

    if (playIcon) {
      playIcon.className = playing
        ? "fa-solid fa-pause"
        : "fa-solid fa-play";
    }

    if (playButton) {
      playButton.setAttribute(
        "aria-label",
        playing ? "Pause music" : "Play music"
      );

      playButton.title = playing ? "Pause" : "Play";
    }

    musicCard?.classList.toggle("playing", playing);
    equalizer?.classList.toggle("playing", playing);
  }

  function updateRangeFill(element, percentage) {
    if (!element) return;

    const safePercentage = Math.max(
      0,
      Math.min(100, percentage)
    );

    element.style.setProperty(
      "--fill",
      safePercentage + "%"
    );
  }

  function updateVolume() {
    if (volume) {
      const level = audio.muted ? 0 : audio.volume;

      volume.value = level;
      updateRangeFill(volume, level * 100);
    }

    if (muteButton) {
      const muted = audio.muted || audio.volume === 0;

      muteButton.innerHTML = muted
        ? '<i class="fa-solid fa-volume-xmark"></i>'
        : '<i class="fa-solid fa-volume-high"></i>';

      muteButton.setAttribute(
        "aria-label",
        muted ? "Unmute music" : "Mute music"
      );
    }
  }

  if (playButton) {
    playButton.addEventListener("click", async (event) => {
      event.preventDefault();

      try {
        if (audio.paused) {
          await audio.play();
        } else {
          audio.pause();
        }
      } catch (error) {
        console.error("Playback error:", error);
        showToast("Unable to play music");
      }

      updatePlayState();
    });
  }

  ["play", "playing", "pause", "ended"].forEach(eventName => {
    audio.addEventListener(eventName, updatePlayState);
  });

  audio.addEventListener("loadedmetadata", () => {
    if (duration) {
      duration.textContent = formatTime(audio.duration);
    }
  });

  audio.addEventListener("timeupdate", () => {
    if (currentTime) {
      currentTime.textContent = formatTime(audio.currentTime);
    }

    if (progress && Number.isFinite(audio.duration) && audio.duration > 0) {
      const percentage = (audio.currentTime / audio.duration) * 100;

      progress.value = percentage;
      updateRangeFill(progress, percentage);
    }
  });

  if (progress) {
    progress.addEventListener("input", () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime =
          (Number(progress.value) / 100) * audio.duration;
      }
    });
  }

  if (volume) {
    volume.addEventListener("input", () => {
      audio.volume = Number(volume.value);
      audio.muted = false;
      updateVolume();
    });
  }

  if (muteButton) {
    muteButton.addEventListener("click", () => {
      audio.muted = !audio.muted;
      updateVolume();
    });
  }

  audio.addEventListener("volumechange", updateVolume);

  if (loopButton) {
    loopButton.addEventListener("click", () => {
      audio.loop = !audio.loop;
      loopButton.classList.toggle("active", audio.loop);

      showToast(
        audio.loop ? "Repeat enabled" : "Repeat disabled"
      );
    });
  }

  if (backButton) {
    backButton.addEventListener("click", () => {
      audio.currentTime = Math.max(0, audio.currentTime - 10);
    });
  }

  if (forwardButton) {
    forwardButton.addEventListener("click", () => {
      if (!Number.isFinite(audio.duration)) return;

      audio.currentTime = Math.min(
        audio.duration,
        audio.currentTime + 10
      );
    });
  }

  updatePlayState();
  updateVolume();
});

/* COPY EMAIL */

safeRun("copy email", () => {
  const button = byId("copyEmailButton");
  if (!button) return;

  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(PERSONAL_INFO.email);

      button.classList.add("copied");
      showToast("Email copied!");

      setTimeout(() => {
        button.classList.remove("copied");
      }, 1800);
    } catch (error) {
      console.error("Copy error:", error);
      showToast("Unable to copy email");
    }
  });
});

/* SAVE CONTACT */

safeRun("save contact", () => {
  const button = byId("saveContactButton");
  if (!button) return;

  button.addEventListener("click", () => {
    const vCard = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "FN:" + PERSONAL_INFO.name,
      "EMAIL:" + PERSONAL_INFO.email,
      "ADR:;;;" + PERSONAL_INFO.location,
      "NOTE:" + PERSONAL_INFO.bio,
      "END:VCARD"
    ].join("\r\n");

    const blob = new Blob([vCard], {
      type: "text/vcard;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "HeyItsJun-Contact.vcf";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    showToast("Contact saved!");
  });
});

/* SHARE PROFILE */

safeRun("share profile", () => {
  const button = byId("shareButton");
  if (!button) return;

  button.addEventListener("click", async () => {
    const shareData = {
      title: "Personal.ID — " + PERSONAL_INFO.name,
      text: "Check out my Personal ID profile!",
      url: window.location.href
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        showToast("Profile link copied!");
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Share error:", error);
        showToast("Unable to share page");
      }
    }
  });
});

/* BACK TO TOP */

safeRun("back to top", () => {
  const button = byId("backToTop");
  if (!button) return;

  window.addEventListener("scroll", () => {
    button.classList.toggle("show", window.scrollY > 400);
  });

  button.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });
});

/* TYPING EFFECT */

safeRun("typing effect", () => {
  const element = byId("typingText");
  if (!element) return;

  const phrases = [
    "One identity. All connections.",
    "Your digital identity.",
    "Everything in one place."
  ];

  let phraseIndex = 0;
  let characterIndex = 0;
  let deleting = false;

  function typeEffect() {
    const phrase = phrases[phraseIndex];

    characterIndex += deleting ? -1 : 1;
    element.textContent = phrase.substring(0, characterIndex);

    let delay = deleting ? 45 : 85;

    if (!deleting && characterIndex === phrase.length) {
      deleting = true;
      delay = 1600;
    } else if (deleting && characterIndex === 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 400;
    }

    setTimeout(typeEffect, delay);
  }

  typeEffect();
});

/* SCROLL REVEAL */

safeRun("scroll reveal", () => {
  const elements = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    elements.forEach(element => {
      element.classList.add("active", "visible");
    });
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("active", "visible");
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12
  });

  elements.forEach(element => observer.observe(element));
});

/* BUTTON RIPPLE — EXCLUDE MUSIC CONTROLS */

safeRun("ripple effect", () => {
  document.querySelectorAll(
    "button:not(.music-controls button)"
  ).forEach(button => {
    button.addEventListener("click", event => {
      const ripple = document.createElement("span");
      ripple.className = "ripple";

      const rect = button.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);

      ripple.style.width = size + "px";
      ripple.style.height = size + "px";

      ripple.style.left =
        (event.clientX - rect.left - size / 2) + "px";

      ripple.style.top =
        (event.clientY - rect.top - size / 2) + "px";

      button.appendChild(ripple);

      setTimeout(() => ripple.remove(), 600);
    });
  });
});

/* FLOATING PARTICLES */

safeRun("floating particles", () => {
  const canvas = byId("particles");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let particles = [];
  let animationFrame;

  function createParticles() {
    particles = [];

    const count = Math.min(
      45,
      Math.floor(window.innerWidth / 18)
    );

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 0.5,
        speed: Math.random() * 0.35 + 0.1,
        opacity: Math.random() * 0.5 + 0.1
      });
    }
  }

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    createParticles();
  }

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach(particle => {
      particle.y -= particle.speed;

      if (particle.y < 0) {
        particle.y = canvas.height;
        particle.x = Math.random() * canvas.width;
      }

      ctx.beginPath();
      ctx.arc(
        particle.x,
        particle.y,
        particle.size,
        0,
        Math.PI * 2
      );

      ctx.fillStyle =
        "rgba(100, 160, 255, " + particle.opacity + ")";

      ctx.fill();
    });

    animationFrame = requestAnimationFrame(animateParticles);
  }

  resizeCanvas();
  animateParticles();

  window.addEventListener("resize", resizeCanvas);

  window.addEventListener("beforeunload", () => {
    cancelAnimationFrame(animationFrame);
  });
});

console.log("Personal.ID initialized successfully.");
