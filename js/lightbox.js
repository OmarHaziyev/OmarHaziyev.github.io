/* ==========================================================
   lightbox.js — click a project image to view it full screen.
   Any <button data-lightbox> containing an <img> opens it.
   Close with the X button, a click on the backdrop, or Escape.
   ========================================================== */

function createLightbox() {
  const dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.innerHTML = `
    <button class="lightbox__close" type="button" aria-label="Close">✕</button>
    <img class="lightbox__img" alt="">
    <p class="lightbox__caption"></p>`;
  document.body.appendChild(dialog);

  dialog.querySelector(".lightbox__close").addEventListener("click", () => dialog.close());

  // clicking the dark backdrop (the dialog itself, not its content) closes it
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  return dialog;
}

function initLightbox() {
  const triggers = document.querySelectorAll("[data-lightbox]");
  if (!triggers.length) return;

  const dialog = createLightbox();
  const bigImg = dialog.querySelector(".lightbox__img");
  const caption = dialog.querySelector(".lightbox__caption");

  triggers.forEach((trigger) => {
    const img = trigger.querySelector("img");
    trigger.setAttribute("aria-label", `View larger: ${img.alt}`);

    trigger.addEventListener("click", () => {
      bigImg.src = img.src;
      bigImg.alt = img.alt;
      caption.textContent = img.alt;
      dialog.showModal();
    });
  });
}

initLightbox();
