/* ==========================================================
   hud.js — the on-screen readouts: clock, power, usage bars,
   write-ups and files found.
   ========================================================== */

import { NIGHT } from "./config.js";
import { setMuted, isMuted } from "./audio.js";

export function createHud(game) {
  const el = {
    clock:   document.getElementById("clock"),
    power:   document.getElementById("power"),
    usage:   document.getElementById("usage"),
    strikes: document.getElementById("strikes"),
    files:   document.getElementById("files-found"),
    mute:    document.getElementById("mute-btn"),
  };

  // only touch the DOM when a value actually changes
  const last = {};
  function set(key, value, apply) {
    if (last[key] === value) return;
    last[key] = value;
    apply(value);
  }

  function render() {
    set("clock", game.clockText, (v) => { el.clock.textContent = v; });
    set("power", Math.max(0, Math.ceil(game.power)), (v) => { el.power.textContent = v; });

    set("usage", game.usage, (v) => {
      el.usage.innerHTML = Array.from({ length: v }, (_, i) => {
        const cls = i >= 3 ? "is-high" : i === 2 ? "is-mid" : "";
        return `<i class="${cls}"></i>`;
      }).join("");
    });

    set("strikes", game.strikes, (v) => {
      el.strikes.innerHTML = Array.from({ length: NIGHT.maxStrikes }, (_, i) =>
        `<i class="${i < v ? "is-used" : ""}"></i>`).join("");
    });

    set("files", game.filesFound.size, (v) => { el.files.textContent = v; });
  }

  function reset() {
    Object.keys(last).forEach((k) => delete last[k]);
    render();
  }

  el.mute.addEventListener("click", () => {
    const muted = !isMuted();
    setMuted(muted);
    el.mute.textContent = muted ? "♪ Sound off" : "♪ Sound on";
    el.mute.setAttribute("aria-pressed", String(muted));
  });

  return { render, reset };
}
