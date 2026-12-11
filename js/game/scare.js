/* ==========================================================
   scare.js — jumpscares, the file card each one unlocks,
   and the end-of-night dossier.
   ========================================================== */

import { FILES, FILE_ORDER, NIGHT } from "./config.js";
import { sfx } from "./audio.js";

const SCARE_LENGTH = 1700; // ms of screaming before the file appears

export function createScares(game, sprites) {
  const el = {
    scare:    document.getElementById("scare"),
    scareImg: document.getElementById("scare-img"),
    scareLine: document.getElementById("scare-line"),
    file:     document.getElementById("file"),
    label:    document.getElementById("file-label"),
    title:    document.getElementById("file-title"),
    photo:    document.getElementById("file-photo"),
    lines:    document.getElementById("file-lines"),
    link:     document.getElementById("file-link"),
    cont:     document.getElementById("file-continue"),
    end:      document.getElementById("end"),
    endKicker: document.getElementById("end-kicker"),
    endTitle: document.getElementById("end-title"),
    endSub:   document.getElementById("end-sub"),
    dossier:  document.getElementById("dossier"),
  };

  let onContinue = null;

  /* ---------- jumpscare ---------- */

  function play(id, then) {
    const file = FILES[id];
    const isPhoto = id === "power";

    el.scareImg.src = isPhoto ? file.photo : sprites[id];
    el.scareLine.textContent = file.scareLine;
    el.scare.classList.toggle("is-photo", isPhoto);

    // restart the CSS animations even if the same scare plays twice
    el.scare.hidden = true;
    void el.scare.offsetWidth;
    el.scare.hidden = false;

    sfx.jumpscare();
    setTimeout(() => {
      el.scare.hidden = true;
      then();
    }, SCARE_LENGTH);
  }

  /* ---------- file card ---------- */

  function fillList(list, lines, delayStep = 0.12) {
    list.innerHTML = "";
    lines.forEach((html, i) => {
      const li = document.createElement("li");
      li.innerHTML = html;
      li.style.animationDelay = `${0.25 + i * delayStep}s`;
      list.appendChild(li);
    });
  }

  function showFile(id, { firstTime, buttonText, next }) {
    const file = FILES[id];
    el.label.textContent = `${file.label} · ${firstTime ? "UNLOCKED" : "ALREADY ON FILE"}`;
    el.title.textContent = file.title;

    el.photo.hidden = !file.photo;
    if (file.photo) el.photo.src = file.photo;

    fillList(el.lines, file.lines);

    el.link.hidden = !file.link;
    if (file.link) {
      el.link.href = file.link.href;
      el.link.textContent = `${file.link.text} →`;
    }

    el.cont.textContent = buttonText;
    onContinue = next;
    el.file.hidden = false;
    el.cont.focus();
  }

  el.cont.addEventListener("click", () => {
    el.file.hidden = true;
    if (onContinue) onContinue();
  });

  /* ---------- end screen ---------- */

  function dossierItem(id, unlocked) {
    const file = FILES[id];
    if (!unlocked) {
      return `<article class="ns-dossier__item is-locked"><p>${file.label}<br>LOCKED</p></article>`;
    }
    const photo = file.photo ? `<img src="${file.photo}" alt="Omar Haziyev">` : "";
    const lines = file.lines.map((l) => `<li>${l}</li>`).join("");
    return `
      <article class="ns-dossier__item">
        ${photo}
        <span class="ns-file__label">${file.label}</span>
        <h3>${file.title}</h3>
        <ul>${lines}</ul>
      </article>`;
  }

  /* mode: "win" | "fired" | "skip" */
  function showEnd(mode) {
    const unlockAll = mode !== "fired";
    const found = game.filesFound.size;

    const text = {
      win:   ["6:00 AM", "Shift survived", "You made it to morning. Here's everything on file about Omar."],
      fired: ["TERMINATED", "You're fired", `${NIGHT.maxStrikes} write-ups. You found ${found} of ${FILE_ORDER.length} files. Try again, or read the rest on the About page.`],
      skip:  ["CLASSIFIED", "The files", "No scares, just the facts. (You can still play the game.)"],
    }[mode];

    el.end.classList.toggle("is-fired", mode === "fired");
    el.endKicker.textContent = text[0];
    el.endTitle.textContent = text[1];
    el.endSub.textContent = text[2];
    el.dossier.innerHTML = FILE_ORDER
      .map((id) => dossierItem(id, unlockAll || game.filesFound.has(id)))
      .join("");
    el.end.hidden = false;
    el.end.scrollTop = 0;
  }

  function hideAll() {
    el.scare.hidden = true;
    el.file.hidden = true;
    el.end.hidden = true;
  }

  return { play, showFile, showEnd, hideAll };
}
