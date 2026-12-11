/* ==========================================================
   main.js — Night Shift at ADA: game state, main loop,
   power, the clock, and switching between screens.
   ========================================================== */

import { NIGHT, POWER, FILES } from "./config.js";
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

const screens = {
  stage:  document.getElementById("stage"),
  title:  document.getElementById("title-screen"),
  office: document.getElementById("office"),
  dark:   document.getElementById("dark"),
  loading: document.getElementById("loading"),
};

game.office  = createOffice(game);
game.threats = createThreats(game);
game.scares  = createScares(game);
game.hud     = createHud(game);
game.cams    = createCameras(game);

let powerOutTimers = [];
let last = performance.now();

/* ---------- the 3D world (loaded after the fonts its signs use) ---------- */

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

async function loadWorld() {
  if (!webglAvailable()) throw new Error("no-webgl");
  await Promise.all([
    document.fonts.load('800 80px "Big Shoulders Display"'),
    document.fonts.load('400 30px "Atkinson Hyperlegible"'),
    document.fonts.load('700 30px "Atkinson Hyperlegible"'),
  ]).catch(() => {});
  const { createWorld } = await import("./world/world.js");
  const world = createWorld(document.getElementById("world"), game);
  world.warmUp();
  return world;
}

try {
  game.world = await loadWorld();
  game.threats.reset();
  screens.loading.hidden = true;
  requestAnimationFrame(tick);
} catch (error) {
  console.error(error);
  screens.loading.hidden = true;
  document.getElementById("no-webgl").hidden = false;
  document.getElementById("start-btn").disabled = true;
}

/* ---------- starting / ending ---------- */

function startNight() {
  if (!game.world) return;
  initAudio();
  Object.assign(game, {
    running: true, paused: false, time: 0, hour: 0,
    clockText: NIGHT.hours[0], power: POWER.start, strikes: 0, powerOut: false,
  });
  game.filesFound.clear();

  clearPowerOut();
  game.threats.reset();
  game.office.reset();
  game.cams.reset();
  game.scares.hideAll();
  game.hud.reset();
  game.world.setTitleMode(false);
  game.world.setPower(true);

  screens.title.hidden = true;
  screens.office.hidden = false;
  // on a phone held sideways, scroll the header away so the game fills the screen
  if (matchMedia("(max-height: 500px)").matches) screens.stage.scrollIntoView({ block: "start" });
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
    game.world.setPower(true);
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
  game.world.setPower(false);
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

function tick(now) {
  // rAF timestamps can be a hair older than performance.now(), so never go negative
  const dt = Math.max(0, Math.min((now - last) / 1000, 0.1));
  last = now;

  if (game.running && !game.paused) {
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
      game.usage = computeUsage();
      if (!game.powerOut) {
        game.power -= game.usage * POWER.drainPerUsagePerSecond * dt;
        if (game.power <= 0) triggerPowerOut();
        game.threats.update(dt);
      }
    }
  }

  game.world.render(dt, now / 1000);
  game.office.positionPanels(game.world.anchors());
  game.cams.update(dt);
  game.hud.render();
  requestAnimationFrame(tick);
}

/* ---------- input ---------- */

document.getElementById("start-btn").addEventListener("click", startNight);
document.getElementById("again-btn").addEventListener("click", startNight);

function showFilesOnly() {
  screens.title.hidden = true;
  document.getElementById("no-webgl").hidden = true;
  game.scares.showEnd("skip");
}
document.getElementById("skip-btn").addEventListener("click", showFilesOnly);
document.getElementById("nowebgl-files").addEventListener("click", showFilesOnly);

const howBtn = document.getElementById("how-btn");
howBtn.addEventListener("click", () => {
  const how = document.getElementById("how");
  how.hidden = !how.hidden;
  howBtn.setAttribute("aria-expanded", String(!how.hidden));
});

// look around: holding the pointer near the left or right edge turns your head.
// Over a button the view holds still, so the buttons never slide away.
const EDGE = 0.55;
function panFromPointer(event) {
  if (!game.world || !game.running || game.camOpen) return;
  if (event.target.closest("button, .ns-gate")) {
    game.world.setPan(0);
    return;
  }
  const rect = screens.stage.getBoundingClientRect();
  const px = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  const strength = Math.max(0, (Math.abs(px) - EDGE) / (1 - EDGE));
  game.world.setPan(Math.sign(px) * Math.min(1, strength * 1.4));
}
function stopPan() {
  if (game.world) game.world.setPan(0);
}
// mouse: hovering is enough. Touch: press and hold near an edge.
screens.stage.addEventListener("pointermove", (event) => {
  if (event.pointerType === "mouse" || event.buttons) panFromPointer(event);
});
screens.stage.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "mouse") panFromPointer(event);
});
screens.stage.addEventListener("pointerup", (event) => {
  if (event.pointerType !== "mouse") stopPan();
});
screens.stage.addEventListener("pointercancel", stopPan);
screens.stage.addEventListener("pointerleave", stopPan);

document.addEventListener("keydown", (event) => {
  if (!game.running || game.paused) return;

  if (event.code === "Space") {
    event.preventDefault();
    game.cams.setOpen(!game.camOpen);
  }
  if (game.office.isGateOpen()) {
    if (event.key === "a" || event.key === "1") game.office.flip("a");
    if (event.key === "b" || event.key === "2") game.office.flip("b");
  }
  // hold the arrow keys to look around too
  if (event.key === "ArrowLeft") game.world.setPan(-1);
  if (event.key === "ArrowRight") game.world.setPan(1);
});

document.addEventListener("keyup", (event) => {
  if (game.world && (event.key === "ArrowLeft" || event.key === "ArrowRight")) game.world.setPan(0);
});

// preload the profile photo so the power-out scare is instant
new Image().src = FILES.power.photo;

// testing aid: night-shift.html#debug exposes the game state in the console
if (location.hash === "#debug") window.nightShift = game;
