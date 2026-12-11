/* ==========================================================
   cameras.js — the security monitor: room feeds, map buttons,
   live static, and which threats show up on which camera.
   ========================================================== */

import { ROOMS, WALKERS, BUBBLE } from "./config.js";
import { roomSVG, CAM_POSITIONS } from "./sprites.js";
import { sfx } from "./audio.js";

const STATIC_BASE = 0.1;

export function createCameras(game, sprites) {
  const el = {
    monitor:   document.getElementById("monitor"),
    toggle:    document.getElementById("cam-toggle"),
    map:       document.getElementById("cam-map"),
    room:      document.getElementById("feed-room"),
    cam:       document.getElementById("feed-cam"),
    name:      document.getElementById("feed-name"),
    time:      document.getElementById("feed-time"),
    canvas:    document.getElementById("static"),
    server:    document.getElementById("server-ui"),
    pressure:  document.getElementById("pressure"),
    bar:       document.getElementById("pressure-bar"),
    vent:      document.getElementById("vent-btn"),
    bubble:    document.getElementById("feed-bubble"),
    threats: {
      robot:   document.getElementById("feed-robot"),
      graders: document.getElementById("feed-graders"),
    },
  };

  el.threats.robot.src = sprites.robot;
  el.threats.graders.src = sprites.graders;
  el.bubble.src = sprites.bubble;

  const ctx = el.canvas.getContext("2d");
  const noise = ctx.createImageData(el.canvas.width, el.canvas.height);
  let staticLevel = STATIC_BASE;
  let lastThreatKey = "";

  /* ---------- map buttons ---------- */

  const mapButtons = {};
  Object.entries(ROOMS).forEach(([id, room]) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ns-map__cam";
    btn.textContent = room.cam;
    btn.title = room.name;
    btn.style.left = `${room.x}%`;
    btn.style.top = `${room.y}%`;
    btn.addEventListener("click", () => show(id));
    el.map.appendChild(btn);
    mapButtons[id] = btn;
  });

  /* ---------- helpers ---------- */

  function glitch(amount = 0.9) {
    staticLevel = Math.max(staticLevel, amount);
  }

  /* which walker (if any) is standing in this room right now */
  function walkersIn(roomId) {
    return Object.keys(WALKERS).filter((id) => {
      const cfg = WALKERS[id];
      return cfg.path[game.walkers[id].step] === roomId;
    });
  }

  function renderThreats() {
    const present = walkersIn(game.camRoom);
    const key = `${game.camRoom}:${present.join(",")}`;
    if (key === lastThreatKey) return;

    // a threat appeared or left while you were watching → burst of static
    if (lastThreatKey.startsWith(`${game.camRoom}:`)) glitch(1);
    lastThreatKey = key;

    Object.entries(el.threats).forEach(([id, img]) => {
      const pos = present.includes(id) && CAM_POSITIONS[id][game.camRoom];
      img.hidden = !pos;
      if (pos) {
        img.style.left = `${pos.left}%`;
        img.style.bottom = `${pos.bottom}%`;
        img.style.height = `${pos.height}%`;
      }
    });
  }

  function renderServer() {
    const level = Math.min(100, Math.round(game.bubble.level));
    el.pressure.textContent = level;
    el.bar.style.width = `${level}%`;
    el.bar.parentElement.classList.toggle("is-danger", level >= BUBBLE.warnAt);
    el.vent.disabled = game.bubble.cooldown > 0;
    el.vent.textContent = game.bubble.cooldown > 0
      ? `VENTING… ${Math.ceil(game.bubble.cooldown)}`
      : "RELEASE PRESSURE";

    // the bubble swells from 18% to 62% of the feed width
    el.bubble.style.width = `${18 + level * 0.44}%`;
  }

  function drawStatic() {
    const data = noise.data;
    for (let i = 0; i < data.length; i += 4) {
      const v = Math.random() * 255;
      data[i] = data[i + 1] = data[i + 2] = v;
      data[i + 3] = 255;
    }
    ctx.putImageData(noise, 0, 0);
    el.canvas.style.opacity = staticLevel.toFixed(2);
  }

  /* ---------- public ---------- */

  function show(roomId) {
    if (roomId === game.camRoom && el.room.childElementCount) return;
    game.camRoom = roomId;
    const room = ROOMS[roomId];

    el.room.innerHTML = roomSVG(roomId);
    el.cam.textContent = room.cam;
    el.name.textContent = room.name;
    el.server.hidden = roomId !== "server";
    el.bubble.hidden = roomId !== "server";

    Object.entries(mapButtons).forEach(([id, btn]) => btn.classList.toggle("is-active", id === roomId));

    lastThreatKey = "";
    renderThreats();
    glitch(1);
    sfx.camSwitch();
  }

  function setOpen(open) {
    if (open === game.camOpen) return;
    if (open && game.powerOut) return;

    game.camOpen = open;
    el.monitor.hidden = !open;
    el.toggle.innerHTML = open ? "▼ LOWER <kbd>SPACE</kbd>" : "▲ CAMERAS <kbd>SPACE</kbd>";

    if (open) {
      sfx.camUp();
      glitch(1);
      if (!el.room.childElementCount) show(game.camRoom);
      lastThreatKey = "";
      renderThreats();
    } else {
      sfx.camDown();
    }
    game.office.onCamerasToggled(open);
  }

  function update(dt) {
    // map button turns red when the server is close to popping
    mapButtons.server.classList.toggle("is-alert", game.bubble.level >= BUBBLE.warnAt);

    if (!game.camOpen) return;

    staticLevel = Math.max(STATIC_BASE, staticLevel - dt * 2.4);
    drawStatic();
    renderThreats();
    if (game.camRoom === "server") renderServer();
    el.time.textContent = game.clockText;
  }

  function reset() {
    game.camRoom = "lab";
    el.room.innerHTML = "";
    lastThreatKey = "";
    setOpen(false);
    el.monitor.hidden = true;
  }

  el.toggle.addEventListener("click", () => setOpen(!game.camOpen));
  el.vent.addEventListener("click", () => game.threats.vent());

  return { show, setOpen, update, glitch, reset, walkersIn };
}
