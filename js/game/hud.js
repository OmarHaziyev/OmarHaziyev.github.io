/* ==========================================================
   hud.js — the readouts: the LED clock (same display as the
   elevator), power, usage, write-ups and files found.
   ========================================================== */

import { NIGHT } from "./config.js";
import { setMuted, isMuted } from "./audio.js";

export function createHud(game) {
  const el = {
    clockLed: document.getElementById("clock-led"),
    ampm:     document.getElementById("clock-ampm"),
    power:    document.getElementById("power"),
    powerBar: document.getElementById("power-bar"),
    usage:    document.getElementById("usage"),
    strikes:  document.getElementById("strikes"),
    files:    document.getElementById("files-found"),
    mute:     document.getElementById("mute-btn"),
  };

  // only touch the DOM when a value actually changes
  const last = {};
  function set(key, value, apply) {
    if (last[key] === value) return;
    last[key] = value;
    apply(value);
  }

  function render() {
    set("clock", game.clockText, (v) => {
      const [hour, ampm] = v.split(" ");
      if (window.LED) window.LED.render(el.clockLed, hour.padStart(2, " "));
      el.ampm.textContent = ampm;
    });

    set("power", Math.max(0, Math.ceil(game.power)), (v) => {
      el.power.textContent = v;
      el.powerBar.style.width = `${v}%`;
      el.powerBar.parentElement.classList.toggle("is-low", v <= 20);
    });

    set("usage", game.usage, (v) => {
      el.usage.innerHTML = Array.from({ length: v }, (_, i) =>
        `<i class="${i >= 3 ? "is-high" : ""}"></i>`).join("");
      el.usage.setAttribute("aria-label", `${v} of 5`);
    });

    set("strikes", game.strikes, (v) => {
      el.strikes.innerHTML = Array.from({ length: NIGHT.maxStrikes }, (_, i) =>
        `<i class="${i < v ? "is-used" : ""}"></i>`).join("");
      el.strikes.setAttribute("aria-label", `${v} of ${NIGHT.maxStrikes}`);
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
    el.mute.textContent = muted ? "Sound off" : "Sound on";
    el.mute.setAttribute("aria-pressed", String(muted));
  });

  return { render, reset };
}
