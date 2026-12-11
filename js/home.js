/* ==========================================================
   home.js — live clock on the "security camera" profile photo
   ========================================================== */

function updateCamClock() {
  const el = document.getElementById("cam-time");
  if (!el) return;

  el.textContent = new Date().toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

updateCamClock();
setInterval(updateCamClock, 1000);
