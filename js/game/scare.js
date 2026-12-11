/* ==========================================================
   scare.js — jumpscares, the file each one unlocks,
   and the end-of-night dossier.
   The 3D lunge itself happens in world.js; this file handles
   the flash, the sound, and the paper notice that follows.
   ========================================================== */

import { FILES, FILE_ORDER, NIGHT } from "./config.js";
import { sfx } from "./audio.js";

const SCARE_LENGTH = 1700; // ms before the file appears

export function createScares(game) {
  const el = {
    scare:    document.getElementById("scare"),
    photo:    document.getElementById("scare-photo"),
    line:     document.getElementById("scare-line"),
    file:     document.getElementById("file"),
    label:    document.getElementById("file-label"),
    title:    document.getElementById("file-title"),
    filePhoto: document.getElementById("file-photo"),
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

    el.line.textContent = file.scareLine;
    el.photo.hidden = !isPhoto;
    if (isPhoto) el.photo.src = file.photo;
    el.scare.classList.toggle("is-photo", isPhoto);
    el.scare.classList.toggle("is-pop", id === "bubble");

    // restart the CSS animations even if the same scare plays twice
    el.scare.hidden = true;
    void el.scare.offsetWidth;
    el.scare.hidden = false;

    if (!isPhoto) game.world.jumpscare(id);
    sfx.jumpscare();

    setTimeout(() => {
      el.scare.hidden = true;
      game.world.endScare();
      then();
    }, SCARE_LENGTH);
  }

  /* ---------- file notice ---------- */

  function showFile(id, { firstTime, buttonText, next }) {
    const file = FILES[id];
    el.label.textContent = `File ${file.number} of ${FILE_ORDER.length}${firstTime ? ", new" : ", already found"}`;
    el.title.textContent = file.title;

    el.filePhoto.hidden = !file.photo;
    if (file.photo) el.filePhoto.src = file.photo;

    el.lines.innerHTML = "";
    file.lines.forEach((text, i) => {
      const li = document.createElement("li");
      li.textContent = text;
      li.style.animationDelay = `${0.2 + i * 0.12}s`;
      el.lines.appendChild(li);
    });

    el.link.hidden = !file.link;
    if (file.link) {
      el.link.href = file.link.href;
      el.link.textContent = file.link.text;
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

  function escape(text) {
    const d = document.createElement("div");
    d.textContent = text;
    return d.innerHTML;
  }

  function dossierItem(id, unlocked) {
    const file = FILES[id];
    if (!unlocked) {
      return `<article class="ns-dossier__item is-locked"><p>File ${file.number}<br>not found yet</p></article>`;
    }
    const photo = file.photo ? `<img src="${file.photo}" alt="Omar Haziyev">` : "";
    const lines = file.lines.map((l) => `<li>${escape(l)}</li>`).join("");
    return `
      <article class="ns-dossier__item">
        ${photo}
        <p>File ${file.number}</p>
        <h3>${escape(file.title)}</h3>
        <ul>${lines}</ul>
      </article>`;
  }

  /* mode: "win" | "fired" | "skip" */
  function showEnd(mode) {
    const found = game.filesFound.size;
    const text = {
      win:   ["6:00 AM", "You survived the night", "Morning shift is here. Here's everything on file about me."],
      fired: ["Write-up number 3", "You're fired", `You found ${found} of ${FILE_ORDER.length} files. Play again to find the rest, or read them on the About page.`],
      skip:  ["No scares", "The files", "Everything the game would have told you. You can still play it."],
    }[mode];

    el.end.classList.toggle("is-fired", mode === "fired");
    el.endKicker.textContent = text[0];
    el.endTitle.textContent = text[1];
    el.endSub.textContent = text[2];
    el.dossier.innerHTML = FILE_ORDER
      .map((id) => dossierItem(id, mode !== "fired" || game.filesFound.has(id)))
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
