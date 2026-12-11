const navToggle = document.querySelector(".nav-toggle");
const navigationLinks = document.querySelector(".navigation-links");

if (navToggle && navigationLinks) {
  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
    navigationLinks.classList.toggle("is-open", !isOpen);
  });

  navigationLinks.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open navigation menu");
      navigationLinks.classList.remove("is-open");
    }
  });
}

const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

document.querySelectorAll(".video-image").forEach((image) => {
  image.addEventListener("error", () => {
    if (!image.dataset.fallbackUsed && image.dataset.fallback && image.src !== image.dataset.fallback) {
      image.dataset.fallbackUsed = "true";
      image.src = image.dataset.fallback;
      return;
    }

    image.hidden = true;
    image.closest(".video-thumbnail")?.classList.add("thumbnail-missing");
  });
});

const museumEntrance = document.querySelector("#museum-entrance");
const museumExperience = document.querySelector("#museum-experience");

if (museumEntrance && museumExperience) {
  const exhibits = [
    {
      title: "Education Gallery",
      label: "Education",
      art: "education",
      emblem: "⌂",
      caption: "LEARNING, LAYER BY LAYER",
      introduction: "My academic journey connects an earlier education at FRİTL with my current Computer Science studies at ADA University.",
      details: ["Studied at FRİTL.", "Currently studying Computer Science at ADA University."]
    },
    {
      title: "Mathematics Gallery",
      label: "Mathematical Achievement",
      art: "mathematics",
      emblem: "∑",
      caption: "PATIENCE MEETS PROOF",
      introduction: "I am a winner of the Republican Subject Olympiads (Respublika Fənn Olimpiadaları — RFO). Mathematics remains a central part of my academic identity.",
      details: ["I enjoy complex mathematical problems and exploring difficult concepts.", "Olympiad preparation has strengthened analytical reasoning, creativity, logic, persistence, independent problem-solving, attention to detail, and intellectual curiosity."]
    },
    {
      title: "Teaching Gallery",
      label: "Teaching Experience",
      art: "teaching",
      emblem: "∴",
      caption: "UNDERSTANDING, SHARED",
      introduction: "Teaching mathematics is an important part of how I work with ideas and support other learners.",
      details: ["I currently work as an online Mathematics Olympiad tutor, teaching mathematical concepts and preparing students for competitions.", "I previously taught at Array Course.", "Teaching has developed my leadership, communication, mentoring, responsibility, patience, and adaptability."]
    },
    {
      title: "Strengths Gallery",
      label: "Skills & Strengths",
      art: "strengths",
      emblem: "◇",
      caption: "BUILT THROUGH PRACTICE",
      introduction: "My approach brings together analytical thinking, strategic planning, clear communication, and a commitment to steady growth.",
      details: ["Analytical thinking and logical reasoning, shaped by mathematics and Computer Science.", "Strategic planning, inspired by chess and careful consideration of possibilities.", "Communication and leadership, developed through teaching and mentoring.", "Discipline and continuous learning across study, work, and personal interests."]
    },
    {
      title: "Interests Gallery",
      label: "Personal Interests",
      art: "interests",
      emblem: "♟",
      caption: "CURIOSITY IN MOTION",
      introduction: "Outside formal study, I make time for interests that challenge my thinking and connect learning with people.",
      details: ["Advanced mathematics and complex problem solving.", "Chess, which encourages strategic thinking, patience, and planning.", "Football, which reflects teamwork, coordination, discipline, and shared goals."]
    }
  ];

  const enterButton = document.querySelector("#enter-museum");
  const exitButton = document.querySelector("#exit-museum");
  const museumStage = document.querySelector("#museum-stage");
  const visitor = document.querySelector(".museum-visitor");
  const roomCount = document.querySelector("#museum-room-count");
  const currentTitle = document.querySelector("#museum-current-title");
  const progressTrack = document.querySelector("#museum-progress-track");
  const plaqueNumber = document.querySelector("#museum-plaque-number");
  const plaqueTitle = document.querySelector("#museum-plaque-title");
  const artCanvas = document.querySelector("#museum-canvas");
  const artEmblem = document.querySelector("#museum-art-emblem");
  const artCaption = document.querySelector("#museum-art-caption");
  const inspectButton = document.querySelector("#inspect-exhibit");
  const previousButton = document.querySelector("#previous-exhibit");
  const advanceButton = document.querySelector("#advance-exhibit");
  const exhibitDialog = document.querySelector("#exhibit-dialog");
  const exhibitDialogLabel = document.querySelector("#exhibit-dialog-label");
  const exhibitDialogTitle = document.querySelector("#exhibit-dialog-title");
  const exhibitDialogContent = document.querySelector("#exhibit-dialog-content");
  const gateDialog = document.querySelector("#gate-dialog");
  const gateDialogTitle = document.querySelector("#gate-dialog-title");
  const museumPayButton = document.querySelector("#museum-pay");
  let currentExhibit = 0;
  let touchStart = null;

  exhibits.forEach((exhibit, index) => {
    const marker = document.createElement("span");
    marker.className = "museum-progress-marker";
    marker.setAttribute("aria-hidden", "true");
    marker.dataset.exhibit = String(index);
    progressTrack.append(marker);
  });

  const renderExhibit = () => {
    const exhibit = exhibits[currentExhibit];
    roomCount.textContent = `GALLERY ${String(currentExhibit + 1).padStart(2, "0")} / ${String(exhibits.length).padStart(2, "0")}`;
    currentTitle.textContent = exhibit.label;
    plaqueNumber.textContent = String(currentExhibit + 1).padStart(2, "0");
    plaqueTitle.textContent = exhibit.title;
    artCanvas.dataset.art = exhibit.art;
    artEmblem.textContent = exhibit.emblem;
    artCaption.textContent = exhibit.caption;
    visitor.style.left = `${15 + (currentExhibit / (exhibits.length - 1)) * 55}%`;
    previousButton.disabled = currentExhibit === 0;
    advanceButton.textContent = currentExhibit === exhibits.length - 1
      ? "Complete museum tour"
      : "Continue to next gallery ↓";
    progressTrack.querySelectorAll(".museum-progress-marker").forEach((marker, index) => {
      marker.classList.toggle("is-current", index === currentExhibit);
      marker.classList.toggle("is-complete", index < currentExhibit);
    });
    visitor.classList.remove("is-walking");
    void visitor.offsetWidth;
    visitor.classList.add("is-walking");
  };

  const movePrevious = () => {
    if (currentExhibit === 0) return;
    currentExhibit -= 1;
    renderExhibit();
  };

  const openGate = () => {
    if (gateDialog.open) return;
    gateDialogTitle.textContent = currentExhibit === exhibits.length - 1
      ? "You've explored every gallery."
      : "The next gallery awaits.";
    museumPayButton.textContent = currentExhibit === exhibits.length - 1
      ? "COMPLETE MUSEUM TOUR"
      : "PAY $1,000,000 TO CONTINUE";
    gateDialog.showModal();
  };

  const advanceGallery = () => {
    if (currentExhibit === exhibits.length - 1) {
      gateDialog.close();
      museumExperience.hidden = true;
      museumEntrance.hidden = false;
      enterButton.focus();
      return;
    }
    gateDialog.close();
    currentExhibit += 1;
    renderExhibit();
    museumStage.focus();
  };

  enterButton.addEventListener("click", () => {
    currentExhibit = 0;
    renderExhibit();
    museumEntrance.hidden = true;
    museumExperience.hidden = false;
    museumStage.focus();
  });

  exitButton.addEventListener("click", () => {
    museumExperience.hidden = true;
    museumEntrance.hidden = false;
    enterButton.focus();
  });

  inspectButton.addEventListener("click", () => {
    const exhibit = exhibits[currentExhibit];
    exhibitDialogLabel.textContent = `GALLERY ${String(currentExhibit + 1).padStart(2, "0")} · ${exhibit.label.toUpperCase()}`;
    exhibitDialogTitle.textContent = exhibit.title;
    exhibitDialogContent.replaceChildren();

    const introduction = document.createElement("p");
    introduction.textContent = exhibit.introduction;
    exhibitDialogContent.append(introduction);

    const details = document.createElement("ul");
    exhibit.details.forEach((detail) => {
      const item = document.createElement("li");
      item.textContent = detail;
      details.append(item);
    });
    exhibitDialogContent.append(details);
    exhibitDialog.showModal();
  });

  previousButton.addEventListener("click", movePrevious);
  advanceButton.addEventListener("click", openGate);
  museumPayButton.addEventListener("click", advanceGallery);

  museumStage.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      openGate();
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      movePrevious();
    }
  });

  museumStage.addEventListener("wheel", (event) => {
    event.preventDefault();
    if (event.deltaY > 0) openGate();
    else if (event.deltaY < 0) movePrevious();
  }, { passive: false });

  museumStage.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch") touchStart = { x: event.clientX, y: event.clientY };
  });

  museumStage.addEventListener("pointerup", (event) => {
    if (!touchStart || event.pointerType !== "touch") return;
    const deltaX = event.clientX - touchStart.x;
    const deltaY = event.clientY - touchStart.y;
    if (deltaX < -45 || deltaY < -45) openGate();
    else if (deltaX > 45 || deltaY > 45) movePrevious();
    touchStart = null;
  });
}
