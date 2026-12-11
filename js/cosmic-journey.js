(() => {
  const root = document.querySelector("#cosmic-journey");
  if (!root) return;

  const aboutContent = document.querySelector("#about-details");
  const canvas = root.querySelector("#cosmic-canvas");
  const context = canvas?.getContext("2d", { alpha: false });
  const errorMessage = root.querySelector("#cosmic-error");
  const startButton = root.querySelector("#cosmic-start");
  const pauseButton = root.querySelector("#cosmic-pause");
  const soundButton = root.querySelector("#cosmic-sound");
  const restartButton = root.querySelector("#cosmic-restart");
  const overlay = root.querySelector("#cosmic-overlay");
  const startScreen = root.querySelector("#cosmic-start-screen");
  const pauseScreen = root.querySelector("#cosmic-pause-screen");
  const completeScreen = root.querySelector("#cosmic-complete-screen");
  const resumeButton = root.querySelector("#cosmic-resume");
  const startLabel = root.querySelector("#cosmic-start-label");
  const scoreOutput = root.querySelector("#cosmic-score");
  const progressOutput = root.querySelector("#cosmic-progress-count");
  const progressBar = root.querySelector("#cosmic-progress");
  const stateOutput = root.querySelector("#cosmic-state");
  const logSummary = root.querySelector("#cosmic-log-summary");
  const logEmpty = root.querySelector("#cosmic-log-empty");
  const discoveries = root.querySelector("#cosmic-discoveries");
  const announcement = root.querySelector("#cosmic-announcement");
  const transmission = root.querySelector("#cosmic-transmission");
  const transmissionCategory = root.querySelector("#cosmic-transmission-category");
  const transmissionTitle = root.querySelector("#cosmic-transmission-title");
  const transmissionBody = root.querySelector("#cosmic-transmission-body");

  const fail = (message) => {
    errorMessage.hidden = false;
    errorMessage.textContent = message;
    startButton.disabled = true;
    stateOutput.textContent = "SYSTEM ERROR";
  };

  if (!aboutContent || !canvas || !context) {
    fail("The flight system could not initialize. Your About information below remains available.");
    return;
  }

  const readCopy = (card) => {
    const copy = card.querySelector(".journey-copy");
    if (!copy) return "";
    return [...copy.children]
      .map((element) => element.innerText.trim())
      .filter(Boolean)
      .join("\n\n");
  };

  const items = [...aboutContent.querySelectorAll("[data-journey-item]")].map((card) => ({
    title: card.querySelector("h3, h4")?.textContent.trim() || "",
    category: card.dataset.category || "About",
    icon: card.dataset.icon || "✦",
    body: readCopy(card)
  }));

  if (items.some((item) => !item.title || !item.body)) {
    fail("Some About details could not be loaded into the flight log. All of your information remains readable below.");
    return;
  }

  let height = 680;
  let ratio = 1;
  let state = "ready";
  let score = 0;
  let unlockedCount = 0;
  let elapsed = 0;
  let spawnTimer = 0;
  let nextSpawnInterval = 1.16;
  let shootTimer = 0;
  let frameId = 0;
  let lastFrame = 0;
  let victoryEndsAt = 0;
  let transmissionTimeout = 0;
  let audioContext = null;
  let soundEnabled = false;
  let stars = [];
  let meteors = [];
  let lasers = [];
  let particles = [];
  const keys = new Set();
  const input = {
    left: false,
    right: false,
    fire: false,
    pointerFire: false,
    pointerX: null
  };
  const ship = { x: 0 };
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;

  progressBar.max = items.length;
  progressBar.value = 0;
  progressOutput.textContent = `0 / ${items.length}`;
  logSummary.textContent = `0 of ${items.length} discovered`;

  if (!AudioContextConstructor) {
    soundButton.disabled = true;
    soundButton.textContent = "Sound unavailable";
  }

  const resizeCanvas = () => {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    height = bounds.height;
    canvas.width = Math.round(bounds.width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    ship.x = Math.min(Math.max(ship.x || bounds.width / 2, 28), bounds.width - 28);
    const count = Math.max(reduceMotion ? 24 : 48, Math.floor((bounds.width * height) / 6100));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * bounds.width,
      y: Math.random() * height,
      size: .4 + Math.random() * 1.4,
      speed: 8 + Math.random() * 27,
      phase: Math.random() * Math.PI * 2
    }));
    drawScene(performance.now());
  };

  const playTone = (frequency, duration, type = "sine") => {
    if (!soundEnabled || !audioContext) return;
    const now = audioContext.currentTime;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(60, frequency * .48), now + duration);
    gain.gain.setValueAtTime(.0001, now);
    gain.gain.exponentialRampToValueAtTime(.045, now + .012);
    gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + .02);
  };

  const prepareAudio = () => {
    if (!AudioContextConstructor) return;
    if (!audioContext) audioContext = new AudioContextConstructor();
    if (audioContext.state === "suspended") void audioContext.resume();
  };

  const updateScore = () => {
    scoreOutput.textContent = String(score).padStart(6, "0");
    progressOutput.textContent = `${unlockedCount} / ${items.length}`;
    progressBar.value = unlockedCount;
    logSummary.textContent = `${unlockedCount} of ${items.length} discovered`;
  };

  const setScreen = () => {
    overlay.hidden = state === "running";
    startScreen.hidden = state !== "ready";
    pauseScreen.hidden = state !== "paused";
    completeScreen.hidden = state !== "completed";
    pauseButton.disabled = state !== "running" && state !== "paused";
    restartButton.disabled = state === "completed";
    pauseButton.textContent = state === "paused" ? "Resume" : "Pause";
    stateOutput.textContent = ({
      ready: "SYSTEM READY",
      running: "MISSION ACTIVE",
      paused: "MISSION PAUSED",
      completed: "MISSION COMPLETE"
    })[state];
    startLabel.textContent = unlockedCount ? "Continue mission" : "Start game";
  };

  const addDiscovery = (item, index) => {
    const entry = document.createElement("li");
    entry.className = "cosmic-discovery";

    const header = document.createElement("div");
    header.className = "cosmic-discovery-header";
    const icon = document.createElement("span");
    icon.className = "cosmic-discovery-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = item.icon;
    const category = document.createElement("span");
    category.className = "cosmic-discovery-category";
    category.textContent = `TRANSMISSION ${String(index + 1).padStart(2, "0")} · ${item.category}`;
    header.append(icon, category);

    const title = document.createElement("h4");
    title.textContent = item.title;
    const body = document.createElement("p");
    body.textContent = item.body;
    entry.append(header, title, body);
    discoveries.append(entry);
    logEmpty.hidden = true;

    transmissionCategory.textContent = `TRANSMISSION ${String(index + 1).padStart(2, "0")} · ${item.category}`;
    transmissionTitle.textContent = item.title;
    transmissionBody.textContent = item.body;
    transmission.hidden = false;
    transmission.classList.remove("is-revealing");
    void transmission.offsetWidth;
    transmission.classList.add("is-revealing");
    window.clearTimeout(transmissionTimeout);
    transmissionTimeout = window.setTimeout(() => {
      transmission.hidden = true;
      transmission.classList.remove("is-revealing");
    }, 10000);

    announcement.textContent = `Transmission ${index + 1} of ${items.length} discovered: ${item.title}.`;
    unlockedCount += 1;
    updateScore();
  };

  const setRunning = () => {
    state = "running";
    setScreen();
    prepareAudio();
    canvas.focus({ preventScroll: true });
    lastFrame = performance.now();
    frameId = window.requestAnimationFrame(frame);
  };

  const completeMission = () => {
    state = "completed";
    meteors = [];
    lasers = [];
    particles = [];
    victoryEndsAt = performance.now() + 2600;
    createExplosion(ship.x, height - 58, "#62efff", reduceMotion ? 20 : 44);
    playTone(680, .55, "triangle");
    setScreen();
    announcement.textContent = "Mission complete. Every About detail has been recovered.";
    window.clearTimeout(transmissionTimeout);
    transmission.hidden = true;
  };

  const restartMission = () => {
    window.cancelAnimationFrame(frameId);
    score = 0;
    elapsed = 0;
    spawnTimer = .45;
    nextSpawnInterval = 1.16;
    shootTimer = 0;
    meteors = [];
    lasers = [];
    particles = [];
    input.left = false;
    input.right = false;
    input.fire = false;
    input.pointerFire = false;
    input.pointerX = null;
    window.clearTimeout(transmissionTimeout);
    transmission.hidden = true;
    updateScore();
    state = "ready";
    setScreen();
    drawScene(performance.now());
  };

  const togglePause = () => {
    if (state === "running") {
      window.cancelAnimationFrame(frameId);
      state = "paused";
      setScreen();
    } else if (state === "paused") {
      setRunning();
    }
  };

  const fireLaser = () => {
    const shipY = height - 59;
    lasers.push({ x: ship.x, y: shipY - 30, length: 25, speed: 690 });
    playTone(560, .075, "triangle");
  };

  const spawnMeteor = (difficulty, avoidSource = "") => {
    const radius = 10 + Math.random() * 14;
    const points = Array.from({ length: 9 }, (_, index) => ({
      angle: (Math.PI * 2 * index) / 9,
      radius: radius * (.72 + Math.random() * .42)
    }));
    const width = canvas.clientWidth;
    let source;
    const sourceRoll = Math.random();
    if (sourceRoll < .5) {
      const lane = Math.random();
      source = lane < .34 ? "top-left" : lane < .68 ? "top-center" : "top-right";
    } else if (sourceRoll < .72) {
      source = "left";
    } else if (sourceRoll < .94) {
      source = "right";
    } else {
      source = Math.random() < .5 ? "corner-left" : "corner-right";
    }

    if (source === avoidSource) {
      source = source === "left" ? "right"
        : source === "right" ? "left"
          : source === "corner-left" ? "corner-right"
            : source === "corner-right" ? "corner-left"
              : source === "top-left" ? "top-right"
                : "top-left";
    }

    let x;
    let y;
    if (source === "top-left") {
      x = width * (.05 + Math.random() * .2);
      y = -radius - 12;
    } else if (source === "top-center") {
      x = width * (.4 + Math.random() * .2);
      y = -radius - 12;
    } else if (source === "top-right") {
      x = width * (.75 + Math.random() * .2);
      y = -radius - 12;
    } else if (source === "left" || source === "right") {
      x = source === "left" ? -radius - 12 : width + radius + 12;
      y = height * (.14 + Math.random() * .34);
    } else {
      x = source === "corner-left" ? -radius - 12 : width + radius + 12;
      y = -radius - 12;
    }

    const horizontalPass = (source === "left" || source === "right") && Math.random() < .2;
    let targetX = source === "top-center" && Math.random() < .36
      ? x + (Math.random() - .5) * width * .08
      : width * (.14 + Math.random() * .72);
    let targetY;
    if (horizontalPass) {
      targetX = source === "left"
        ? width * (.66 + Math.random() * .23)
        : width * (.11 + Math.random() * .23);
      targetY = Math.max(height * .12, Math.min(height * .58, y + (Math.random() - .5) * height * .1));
    } else {
      const targetLimit = Math.min(height * .82, height - 112);
      const targetStart = Math.min(targetLimit, Math.max(height * .52, y + height * .25));
      targetY = targetStart + Math.random() * Math.max(0, targetLimit - targetStart);
    }

    const angle = Math.atan2(targetY - y, targetX - x) + (Math.random() - .5) * .14;
    const speed = (90 + Math.random() * 56) * difficulty;
    const colors = ["#55dfff", "#a58bff", "#ff687e", "#69a8ff"];
    const meteor = {
      x,
      y,
      radius,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - .5) * 1.8,
      trailLength: radius * (3.2 + Math.random() * 1.8),
      points,
      color: colors[Math.floor(Math.random() * colors.length)],
      source
    };
    meteors.push(meteor);
    return meteor;
  };

  const createExplosion = (x, y, color, count = 26) => {
    for (let index = 0; index < count; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 35 + Math.random() * 190;
      const life = .3 + Math.random() * .55;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life,
        maxLife: life,
        size: 1 + Math.random() * 3.2,
        color
      });
    }
  };

  const revealNextItem = () => {
    const item = items[unlockedCount];
    if (!item) return;
    addDiscovery(item, unlockedCount);
    if (unlockedCount === items.length) completeMission();
  };

  const update = (delta) => {
    elapsed += delta;
    const bounds = canvas.getBoundingClientRect();
    const direction = Number(input.right || keys.has("arrowright") || keys.has("d"))
      - Number(input.left || keys.has("arrowleft") || keys.has("a"));

    if (input.pointerX !== null) {
      ship.x += (input.pointerX - ship.x) * Math.min(1, delta * 11);
    } else if (direction) {
      ship.x += direction * (330 + Math.min(100, unlockedCount * 3)) * delta;
    }
    ship.x = Math.max(24, Math.min(bounds.width - 24, ship.x));

    const difficulty = 1 + Math.min(.55, unlockedCount * .015 + elapsed * .004);
    const baseSpawnInterval = Math.max(.9, 1.3 - Math.min(.4, unlockedCount * .009 + elapsed * .002));
    spawnTimer += delta;
    while (spawnTimer >= nextSpawnInterval && meteors.length < 8) {
      spawnTimer -= nextSpawnInterval;
      const firstMeteor = spawnMeteor(difficulty);
      const groupChance = Math.min(.16, .025 + unlockedCount * .003 + elapsed * .001);
      if (meteors.length < 8 && Math.random() < groupChance) {
        spawnMeteor(difficulty, firstMeteor.source);
      }
      nextSpawnInterval = baseSpawnInterval * (.9 + Math.random() * .2);
    }

    const firing = input.fire || input.pointerFire || keys.has(" ") || keys.has("space");
    shootTimer -= delta;
    if (firing && shootTimer <= 0) {
      fireLaser();
      shootTimer = .24;
    }

    for (const meteor of meteors) {
      meteor.x += meteor.vx * delta;
      meteor.y += meteor.vy * delta;
      meteor.rotation += meteor.spin * delta;
    }
    meteors = meteors.filter((meteor) => (
      meteor.x > -meteor.radius * 4 - 12
      && meteor.x < bounds.width + meteor.radius * 4 + 12
      && meteor.y > -meteor.radius * 4 - 12
      && meteor.y < height + meteor.radius * 3
    ));

    for (const laser of lasers) {
      laser.y -= laser.speed * delta;
    }
    lasers = lasers.filter((laser) => laser.y + laser.length > -5);

    for (let meteorIndex = meteors.length - 1; meteorIndex >= 0; meteorIndex -= 1) {
      const meteor = meteors[meteorIndex];
      for (let laserIndex = lasers.length - 1; laserIndex >= 0; laserIndex -= 1) {
        const laser = lasers[laserIndex];
        const crossedX = Math.abs(meteor.x - laser.x) <= meteor.radius + 4;
        const crossedY = laser.y <= meteor.y + meteor.radius
          && laser.y + laser.length >= meteor.y - meteor.radius;
        if (!crossedX || !crossedY) continue;

        meteors.splice(meteorIndex, 1);
        lasers.splice(laserIndex, 1);
        createExplosion(meteor.x, meteor.y, meteor.color);
        score += 100;
        playTone(260 + Math.random() * 100, .22, "sawtooth");
        revealNextItem();
        if (state !== "running") return;
        break;
      }
    }

    updateParticles(delta);
    updateScore();
  };

  const updateParticles = (delta) => {
    for (const particle of particles) {
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.vx *= .985;
      particle.vy *= .985;
      particle.life -= delta;
    }
    particles = particles.filter((particle) => particle.life > 0);
  };

  const drawBackground = (time) => {
    const bounds = canvas.getBoundingClientRect();
    const background = context.createLinearGradient(0, 0, 0, height);
    background.addColorStop(0, "#050815");
    background.addColorStop(.58, "#090b1a");
    background.addColorStop(1, "#100d20");
    context.fillStyle = background;
    context.fillRect(0, 0, bounds.width, height);

    const nebula = context.createRadialGradient(bounds.width * .72, height * .32, 2, bounds.width * .72, height * .32, bounds.width * .65);
    nebula.addColorStop(0, "rgba(80, 95, 205, .13)");
    nebula.addColorStop(.48, "rgba(83, 48, 150, .075)");
    nebula.addColorStop(1, "rgba(5, 7, 17, 0)");
    context.fillStyle = nebula;
    context.fillRect(0, 0, bounds.width, height);

    for (const star of stars) {
      if (state === "running" || state === "completed") {
        star.y = (star.y + star.speed / 3 * (1 + unlockedCount * .02)) % height;
      }
      const alpha = reduceMotion ? .72 : .42 + Math.sin(time * .0014 + star.phase) * .28;
      context.globalAlpha = alpha;
      context.fillStyle = star.size > 1.25 ? "#b7eaff" : "#f1f3ff";
      context.fillRect(star.x, star.y, star.size, star.size);
    }
    context.globalAlpha = 1;
  };

  const drawMeteor = (meteor) => {
    const velocity = Math.hypot(meteor.vx, meteor.vy) || 1;
    const tailX = meteor.x - (meteor.vx / velocity) * meteor.trailLength;
    const tailY = meteor.y - (meteor.vy / velocity) * meteor.trailLength;
    const trail = context.createLinearGradient(tailX, tailY, meteor.x, meteor.y);
    trail.addColorStop(0, "rgba(0, 0, 0, 0)");
    trail.addColorStop(1, `${meteor.color}70`);
    context.save();
    context.strokeStyle = trail;
    context.lineWidth = meteor.radius * .85;
    context.lineCap = "round";
    context.shadowBlur = meteor.radius * .8;
    context.shadowColor = meteor.color;
    context.beginPath();
    context.moveTo(tailX, tailY);
    context.lineTo(meteor.x, meteor.y);
    context.stroke();
    context.restore();

    context.save();
    context.translate(meteor.x, meteor.y);
    context.rotate(meteor.rotation);
    context.shadowBlur = 18;
    context.shadowColor = meteor.color;
    const rock = context.createRadialGradient(-meteor.radius * .3, -meteor.radius * .35, 1, 0, 0, meteor.radius * 1.2);
    rock.addColorStop(0, "#e1e6f4");
    rock.addColorStop(.25, meteor.color);
    rock.addColorStop(1, "#25263a");
    context.fillStyle = rock;
    context.beginPath();
    meteor.points.forEach((point, index) => {
      const x = Math.cos(point.angle) * point.radius;
      const y = Math.sin(point.angle) * point.radius;
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.closePath();
    context.fill();
    context.shadowBlur = 0;
    context.strokeStyle = "rgba(235, 244, 255, .4)";
    context.lineWidth = 1;
    context.stroke();
    context.restore();
  };

  const drawShip = (time) => {
    const x = ship.x;
    const y = height - 58;
    const thrust = state === "running" ? 9 + Math.sin(time * .024) * 4 : 4;

    context.save();
    context.translate(x, y);
    context.shadowBlur = 24;
    context.shadowColor = "#62efff";

    if (state === "completed") {
      const progress = 1 - Math.max(0, victoryEndsAt - time) / 2600;
      context.globalAlpha = Math.max(.12, 1 - progress);
      context.strokeStyle = "#b19aff";
      context.lineWidth = 2;
      context.beginPath();
      context.ellipse(0, 0, 32 + progress * 150, 12 + progress * 58, 0, 0, Math.PI * 2);
      context.stroke();
      context.globalAlpha = 1;
    }

    const flame = context.createLinearGradient(0, 11, 0, 36 + (state === "completed" ? 22 : thrust));
    flame.addColorStop(0, "rgba(98,239,255,.92)");
    flame.addColorStop(.4, "rgba(81,154,255,.65)");
    flame.addColorStop(1, "rgba(177,154,255,0)");
    context.fillStyle = flame;
    context.beginPath();
    context.moveTo(-9, 10);
    context.lineTo(0, 38 + thrust);
    context.lineTo(9, 10);
    context.closePath();
    context.fill();

    context.shadowBlur = 13;
    context.fillStyle = "#b8f7ff";
    context.beginPath();
    context.moveTo(-33, 5);
    context.lineTo(-18, -8);
    context.lineTo(-9, -23);
    context.lineTo(0, -31);
    context.lineTo(9, -23);
    context.lineTo(18, -8);
    context.lineTo(33, 5);
    context.lineTo(18, 12);
    context.lineTo(0, 15);
    context.lineTo(-18, 12);
    context.closePath();
    const hull = context.createLinearGradient(-24, -14, 24, 15);
    hull.addColorStop(0, "#c8faff");
    hull.addColorStop(.48, "#4388c9");
    hull.addColorStop(1, "#9d8aff");
    context.fillStyle = hull;
    context.fill();
    context.shadowBlur = 0;
    context.strokeStyle = "rgba(234, 252, 255, .85)";
    context.lineWidth = 1;
    context.stroke();

    context.fillStyle = "#091321";
    context.beginPath();
    context.ellipse(0, -8, 8, 10, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#a9f5ff";
    context.beginPath();
    context.ellipse(-1, -11, 4, 5, -.2, 0, Math.PI * 2);
    context.fill();
    context.restore();
  };

  const drawScene = (time) => {
    drawBackground(time);
    meteors.forEach(drawMeteor);
    lasers.forEach((laser) => {
      context.save();
      context.shadowBlur = 17;
      context.shadowColor = "#62efff";
      const beam = context.createLinearGradient(laser.x, laser.y, laser.x, laser.y + laser.length);
      beam.addColorStop(0, "#f5ffff");
      beam.addColorStop(.35, "#62efff");
      beam.addColorStop(1, "rgba(74,142,255,.12)");
      context.strokeStyle = beam;
      context.lineWidth = 4;
      context.beginPath();
      context.moveTo(laser.x, laser.y);
      context.lineTo(laser.x, laser.y + laser.length);
      context.stroke();
      context.restore();
    });

    particles.forEach((particle) => {
      context.globalAlpha = Math.max(0, particle.life / particle.maxLife);
      context.fillStyle = particle.color;
      context.shadowBlur = 12;
      context.shadowColor = particle.color;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      context.fill();
    });
    context.globalAlpha = 1;
    context.shadowBlur = 0;
    drawShip(time);
  };

  function frame(time) {
    const delta = Math.min(.034, Math.max(0, (time - lastFrame) / 1000));
    lastFrame = time;
    if (state === "running") update(delta);
    else if (state === "completed") updateParticles(delta);
    else return;
    drawScene(time);
    if (state === "running" || (state === "completed" && time < victoryEndsAt)) {
      frameId = window.requestAnimationFrame(frame);
    }
  }

  const setPointerPosition = (event) => {
    const bounds = canvas.getBoundingClientRect();
    input.pointerX = event.clientX - bounds.left;
  };

  canvas.addEventListener("pointermove", (event) => {
    if (state === "running") setPointerPosition(event);
  });

  canvas.addEventListener("pointerdown", (event) => {
    if (state !== "running") return;
    event.preventDefault();
    canvas.focus({ preventScroll: true });
    setPointerPosition(event);
    if (event.pointerType === "touch") {
      input.pointerFire = true;
      if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
    }
  });

  canvas.addEventListener("click", (event) => {
    if (state !== "running" || event.detail === 0) return;
    setPointerPosition(event);
    fireLaser();
  });

  const stopPointerFire = () => {
    input.pointerFire = false;
  };
  canvas.addEventListener("pointerup", stopPointerFire);
  canvas.addEventListener("pointercancel", stopPointerFire);
  canvas.addEventListener("lostpointercapture", stopPointerFire);

  root.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (["arrowleft", "arrowright", " ", "space"].includes(key)) event.preventDefault();
    if (["arrowleft", "arrowright", "a", "d", " ", "space"].includes(key)) {
      keys.add(key);
      input.pointerX = null;
    }
    if (key === "escape" && state === "running") togglePause();
  });

  root.addEventListener("keyup", (event) => {
    keys.delete(event.key.toLowerCase());
  });

  root.addEventListener("blur", () => {
    keys.clear();
    input.left = false;
    input.right = false;
    input.fire = false;
    input.pointerFire = false;
  }, true);

  root.querySelectorAll("[data-cosmic-input]").forEach((button) => {
    const action = button.dataset.cosmicInput;
    const setInput = (active) => {
      input[action] = active;
      if (active) input.pointerX = null;
    };
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      setInput(true);
      if (button.setPointerCapture) button.setPointerCapture(event.pointerId);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((eventName) => {
      button.addEventListener(eventName, () => setInput(false));
    });
  });

  startButton.addEventListener("click", setRunning);
  resumeButton.addEventListener("click", setRunning);
  pauseButton.addEventListener("click", togglePause);
  restartButton.addEventListener("click", restartMission);
  soundButton.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundButton.setAttribute("aria-pressed", String(soundEnabled));
    soundButton.textContent = `Sound: ${soundEnabled ? "On" : "Off"}`;
    if (soundEnabled) {
      prepareAudio();
      playTone(440, .12, "sine");
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state === "running") togglePause();
  });

  let resizeObserver;
  if ("ResizeObserver" in window) {
    resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(root.querySelector("#cosmic-stage"));
  } else {
    window.addEventListener("resize", resizeCanvas);
  }

  window.addEventListener("pagehide", () => {
    window.cancelAnimationFrame(frameId);
    window.clearTimeout(transmissionTimeout);
    resizeObserver?.disconnect();
    if (!resizeObserver) window.removeEventListener("resize", resizeCanvas);
    if (audioContext) void audioContext.close();
  }, { once: true });

  updateScore();
  setScreen();
  resizeCanvas();
})();
