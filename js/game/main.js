/* ==========================================================
   main.js — Night Shift at ADA: game state, main loop,
   power, the clock, and switching between screens.
   ========================================================== */

import { NIGHT, POWER, FILES } from "./config.js";
import { ROBOT_SVG, GRADERS_SVG, BUBBLE_SVG, OFFICE_SVG, svgURL } from "./sprites.js";
import { initAudio, startHum, stopHum, sfx } from "./audio.js";
import { createOffice } from "./office.js";
import { createCameras } from "./cameras.js";
import { createThreats } from "./threats.js";
import { createScares } from "./scare.js";
import { createHud } from "./hud.js";

/* ---------- shared game state ---------- */

const game = {
  running: false,
  paused: false,
  time: 0,
  hour: 0,
  clockText: NIGHT.hours[0],
  power: POWER.start,
  usage: 1,
  strikes: 0,
  filesFound: new Set(),
  doors: { left: { closed: false, lit: false }, right: { closed: false, lit: false } },
  camOpen: false,
  camRoom: "lab",
  walkers: {},
  bubble: { level: 0, cooldown: 0 },
  powerOut: false,
};

const sprites = {
  robot: svgURL(ROBOT_SVG),
  graders: svgURL(GRADERS_SVG),
  bubble: svgURL(BUBBLE_SVG),
};

const screens = {
  title:  document.getElementById("title-screen"),
  office: document.getElementById("office"),
  dark:   document.getElementById("dark"),
};

document.getElementById("office-bg").innerHTML = OFFICE_SVG;
document.getElementById("title-lurker").src = sprites.robot;

game.office  = createOffice(game, sprites);
game.cams    = createCameras(game, sprites);
game.threats = createThreats(game);
game.scares  = createScares(game, sprites);
game.hud     = createHud(game);

let powerOutTimers = [];

/* ---------- starting / ending ---------- */

function startNight() {
  initAudio();
  game.running = true;
  game.paused = false;
  game.time = 0;
  game.hour = 0;
  game.clockText = NIGHT.hours[0];
  game.power = POWER.start;
  game.strikes = 0;
  game.filesFound.clear();
  game.powerOut = false;

  clearPowerOut();
  game.threats.reset();
  game.office.reset();
  game.cams.reset();
  game.scares.hideAll();
  game.hud.reset();

  screens.title.hidden = true;
  screens.office.hidden = false;
  startHum();
  last = performance.now();
}

function endNight(mode) {
  game.running = false;
  game.cams.setOpen(false);
  game.office.closeGate();
  stopHum();
  if (mode === "win") sfx.win();
  game.scares.showEnd(mode);
}

/* ---------- jumpscares ---------- */

game.scare = (id) => {
  if (game.paused || !game.running) return;
  game.paused = true;
  game.cams.setOpen(false);
  game.office.closeGate();

  const firstTime = !game.filesFound.has(id);
  game.filesFound.add(id);
  game.strikes += 1;
  game.hud.render();

  const fired = game.strikes >= NIGHT.maxStrikes;

  game.scares.play(id, () => {
    game.scares.showFile(id, {
      firstTime,
      buttonText: fired ? "Collect your things" : "Back to the shift",
      next: () => (fired ? endNight("fired") : resume(id)),
    });
  });
};

function resume(id) {
  game.threats.sendHome(id);
  if (id === "power") {
    clearPowerOut();
    game.power = POWER.afterPowerOutRefill;
    startHum();
  }
  game.office.render();
  game.paused = false;
  last = performance.now();
}

/* ---------- power ---------- */

function computeUsage() {
  let usage = 1;
  if (game.camOpen) usage += 1;
  for (const side of ["left", "right"]) {
    if (game.doors[side].closed) usage += 1;
    if (game.doors[side].lit) usage += 1;
  }
  return usage;
}

function triggerPowerOut() {
  game.powerOut = true;
  game.power = 0;
  game.cams.setOpen(false);
  game.office.powerOut();
  stopHum();
  sfx.powerDown();
  screens.dark.hidden = false;

  powerOutTimers.push(setTimeout(() => sfx.elevatorDing(), 3500));
  powerOutTimers.push(setTimeout(() => game.scare("power"), 7000));
}

function clearPowerOut() {
  powerOutTimers.forEach(clearTimeout);
  powerOutTimers = [];
  game.powerOut = false;
  screens.dark.hidden = true;
}

/* ---------- main loop ---------- */

let last = performance.now();

function tick(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;

  if (game.running && !game.paused) {
    // clock
    game.time += dt;
    const hour = Math.floor(game.time / NIGHT.secondsPerHour);
    if (hour !== game.hour) {
      game.hour = hour;
      game.clockText = NIGHT.hours[Math.min(hour, 6)];
      if (hour >= 6) {
        clearPowerOut();
        endNight("win");
      } else {
        sfx.hourChime();
      }
    }

    if (game.running) {
      // power
      game.usage = computeUsage();
      if (!game.powerOut) {
        game.power -= game.usage * POWER.drainPerUsagePerSecond * dt;
        if (game.power <= 0) triggerPowerOut();
      }

      // threats keep coming even in the dark
      if (!game.powerOut) game.threats.update(dt);
    }
  }

  game.cams.update(dt);
  game.hud.render();
  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);

/* ---------- input ---------- */

document.getElementById("start-btn").addEventListener("click", startNight);
document.getElementById("again-btn").addEventListener("click", startNight);

document.getElementById("skip-btn").addEventListener("click", () => {
  screens.title.hidden = true;
  game.scares.showEnd("skip");
});

const howBtn = document.getElementById("how-btn");
howBtn.addEventListener("click", () => {
  const how = document.getElementById("how");
  how.hidden = !how.hidden;
  howBtn.setAttribute("aria-expanded", String(!how.hidden));
});

document.addEventListener("keydown", (event) => {
  if (!game.running || game.paused) return;

  if (event.code === "Space") {
    event.preventDefault();
    game.cams.setOpen(!game.camOpen);
  }
  // keyboard shortcuts for the gate switches
  if (game.office.isGateOpen()) {
    if (event.key === "a" || event.key === "1") game.office.flip("a");
    if (event.key === "b" || event.key === "2") game.office.flip("b");
  }
});

// preload the profile photo so the power-out scare is instant
new Image().src = FILES.power.photo;
