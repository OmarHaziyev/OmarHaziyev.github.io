/* ==========================================================
   cameras.js — the security cameras: switching the 3D view
   to a room's camera, the map buttons, live static, and the
   server-room pressure controls.
   ========================================================== */

import { ROOMS, WALKERS, BUBBLE } from "./config.js";
import { sfx } from "./audio.js";

const STATIC_BASE = 0.09;

export function createCameras(game) {
  const el = {
    stage:    document.getElementById("stage"),
    monitor:  document.getElementById("monitor"),
    toggle:   document.getElementById("cam-toggle"),
    map:      document.getElementById("cam-map"),
    cam:      document.getElementById("feed-cam"),
    name:     document.getElementById("feed-name"),
    time:     document.getElementById("feed-time"),
    canvas:   document.getElementById("static"),
    server:   document.getElementById("server-ui"),
    pressure: document.getElementById("pressure"),
    bar:      document.getElementById("pressure-bar"),
    vent:     document.getElementById("vent-btn"),
  };

  const ctx = el.canvas.getContext("2d");
  const noise = ctx.createImageData(el.canvas.width, el.canvas.height);
  let staticLevel = 0;
  let lastKey = "";

  /* ---------- map buttons ---------- */

  const mapButtons = {};
  Object.entries(ROOMS).forEach(([id, room]) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ns-map__cam";
    btn.textContent = room.cam.replace("CAM ", "");
    btn.setAttribute("aria-label", `${room.cam}, ${room.name}`);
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

  /* static bursts when something walks into or out of the room you're watching */
  function watchForMovement() {
    const present = Object.keys(WALKERS)
      .filter((id) => WALKERS[id].path[game.walkers[id]?.step ?? 0] === game.camRoom);
    const key = `${game.camRoom}:${present.join(",")}`;
    if (lastKey.startsWith(`${game.camRoom}:`) && key !== lastKey) glitch(1);
    lastKey = key;
  }

  function renderServer() {
    const level = Math.min(100, Math.round(game.bubble.level));
    el.pressure.textContent = level;
    el.bar.style.width = `${level}%`;
    el.bar.parentElement.classList.toggle("is-danger", level >= BUBBLE.warnAt);
    el.vent.disabled = game.bubble.cooldown > 0;
    el.vent.textContent = game.bubble.cooldown > 0
      ? `Venting, ${Math.ceil(game.bubble.cooldown)}s`
      : "Release pressure";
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
    game.camRoom = roomId;
    const room = ROOMS[roomId];
    el.cam.textContent = room.cam;
    el.name.textContent = room.name;
    el.server.hidden = roomId !== "server";
    Object.entries(mapButtons).forEach(([id, btn]) => btn.classList.toggle("is-active", id === roomId));
    if (game.camOpen) game.world.setView(roomId);
    lastKey = "";
    glitch(1);
    sfx.camSwitch();
  }

  function setOpen(open) {
    if (open === game.camOpen) return;
    if (open && game.powerOut) return;

    game.camOpen = open;
    el.monitor.hidden = !open;
    el.stage.classList.toggle("is-cam", open);
    el.toggle.innerHTML = open ? "Close cameras <kbd>Space</kbd>" : "Open cameras <kbd>Space</kbd>";
    game.world.setView(open ? game.camRoom : "office");

    if (open) {
      sfx.camUp();
      glitch(1);
      show(game.camRoom);
    } else {
      sfx.camDown();
      staticLevel = 0;
      el.canvas.style.opacity = "0";
    }
    game.office.onCamerasToggled(open);
  }

  function update(dt) {
    mapButtons.server.classList.toggle("is-alert", game.bubble.level >= BUBBLE.warnAt);
    if (!game.camOpen) return;

    staticLevel = Math.max(STATIC_BASE, staticLevel - dt * 2.4);
    drawStatic();
    watchForMovement();
    if (game.camRoom === "server") renderServer();
    el.time.textContent = game.clockText.replace(" ", ":00 ");
  }

  function reset() {
    game.camRoom = "lab";
    lastKey = "";
    setOpen(false);
    el.monitor.hidden = true;
    el.stage.classList.remove("is-cam");
  }

  el.toggle.addEventListener("click", () => setOpen(!game.camOpen));
  el.vent.addEventListener("click", () => game.threats.vent());

  return { show, setOpen, update, glitch, reset };
}
